import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runtimeSourceDirective } from '../src/tailwind-source'
import { describe, expect, it } from 'vitest'

const currentDir = dirname(fileURLToPath(import.meta.url))
const runtimeDir = resolve(currentDir, '../src/runtime')
const moduleSource = readFileSync(resolve(currentDir, '../src/module.ts'), 'utf-8')

function vueFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
    entry.isDirectory()
      ? vueFiles(resolve(dir, entry.name))
      : entry.name.endsWith('.vue') ? [resolve(dir, entry.name)] : [],
  )
}

const runtimeSource = vueFiles(runtimeDir).map(file => readFileSync(file, 'utf-8')).join('\n')

// Utilities whose absence breaks sizing/layout (not cosmetic ones). Tailwind v4 does not
// scan node_modules, so in a consumer app they only exist if the module registers its
// runtime dir as a `@source` (see src/module.ts). Verified in a playground build:
// `min-h-32` was missing from the CSS without it.
const LAYOUT_CRITICAL = ['min-h-32', 'min-w-32', 'flex-1', 'w-fit', 'min-w-48']

describe('runtime Tailwind sources', () => {
  it.each(LAYOUT_CRITICAL)('runtime components still use %s', (cls) => {
    expect(runtimeSource).toMatch(new RegExp(`[\\s'"]${cls}[\\s'"]`))
  })

  it('the module registers the runtime dir as a Tailwind @source on Nuxt UI\'s ui.css', () => {
    expect(moduleSource).toContain('app:templates')
    expect(moduleSource).toContain('\'ui.css\'')
    expect(moduleSource).toContain('runtimeSourceDirective(runtimeDir)')
    expect(moduleSource).toContain('resolver.resolve(\'./runtime\')')
  })

  it('the @source glob covers .ts/.js/.mjs files, not only .vue', () => {
    expect(runtimeSourceDirective('/a/runtime')).toBe('@source "/a/runtime/**/*.{vue,js,mjs,ts}";')
  })

  it('normalises Windows backslashes to forward slashes', () => {
    expect(runtimeSourceDirective('C:\\proj\\dist\\runtime')).toBe('@source "C:/proj/dist/runtime/**/*.{vue,js,mjs,ts}";')
  })

  it('can be turned off with the tailwindSource option', () => {
    expect(moduleSource).toContain('tailwindSource: true')
    expect(moduleSource).toMatch(/if \(options\.tailwindSource\)/)
  })
})

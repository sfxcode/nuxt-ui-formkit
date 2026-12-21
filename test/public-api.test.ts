import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { internalComposableExports, publicImports } from '../src/public-api'
import * as definitions from '../src/runtime/formkit/definitions'
import * as formkit from '../src/runtime/formkit'
import * as plugins from '../src/runtime/formkit/plugins'
import * as utils from '../src/runtime/utils'

// The semver contract (docs/api/public-api.md): the names below are public, so adding, removing or renaming one
// is a conscious change to this file, never a side effect of moving code. Everything else is internal.
const sorted = (value: object) => Object.keys(value).sort()
const here = dirname(fileURLToPath(import.meta.url))

describe('package subpath exports', () => {
  it('@sfxcode/nuxt-ui-formkit/utils', () => {
    expect(sorted(utils)).toEqual([
      'createXhrUploader',
      'diffFormValue',
      'emptyGroupsToNull',
      'extendFormkitLocale',
      'fileRuleMessages',
      'fileRules',
      'formatFileSize',
      'isSameFormValue',
      'mergeFormValue',
      'nullGroupsToObjects',
      'parseFileSize',
      'schemaGroupPaths',
    ])
  })

  it('@sfxcode/nuxt-ui-formkit/plugins', () => {
    expect(sorted(plugins)).toEqual(['addNuxtAsteriskPlugin', 'createAutoAnimatePlugin', 'createAutosavePlugin', 'createMultiStepPlugin'])
  })

  it('@sfxcode/nuxt-ui-formkit/definitions: the registries plus one `<type>Definition` per registered type', () => {
    const names = sorted(definitions)
    expect(names.filter(name => !name.endsWith('Definition'))).toEqual(['formInputs', 'formOutputs', 'nuxtUIInputs', 'nuxtUIOutputs'])
    const registered = [...Object.keys(definitions.nuxtUIInputs), ...Object.keys(definitions.nuxtUIOutputs)]
    expect(names.filter(name => name.endsWith('Definition'))).toEqual(registered.map(type => `${type}Definition`).sort())
  })

  it('@sfxcode/nuxt-ui-formkit/formkit: the config helper, the definitions and the plugins - nothing else', () => {
    expect(sorted(formkit)).toEqual([...new Set([...sorted(definitions), ...sorted(plugins), 'createNuxtUiFormkitConfig'])].sort())
  })
})

describe('auto-imported composables', () => {
  const composablesDirectory = resolve(here, '../src/runtime/composables')
  const exportsOf = (file: string) =>
    [...readFileSync(join(composablesDirectory, `${file}.ts`), 'utf-8').matchAll(/^export (?:async )?(?:function|const|interface|type) (\w+)/gm)].map(match => match[1] as string)

  it('classifies every export of every composable file as public or internal', () => {
    for (const name of readdirSync(composablesDirectory).filter(entry => entry.endsWith('.ts'))) {
      const file = name.replace(/\.ts$/, '')
      const publicOnes = publicImports.filter(entry => entry.file === file).flatMap(entry => [...entry.names, ...(entry.types ?? [])])
      const known = new Set([...publicOnes, ...(internalComposableExports[file] ?? [])])
      expect(exportsOf(file).filter(exported => !known.has(exported)), `${file}.ts has exports that are neither public nor internal - add them to src/public-api.ts`).toEqual([])
    }
  })

  it('lists no public or internal name that no longer exists', () => {
    for (const { file, names, types = [] } of publicImports)
      expect(exportsOf(file), `${file}.ts`).toEqual(expect.arrayContaining([...names, ...types]))
    for (const [file, names] of Object.entries(internalComposableExports))
      expect(exportsOf(file), `${file}.ts`).toEqual(expect.arrayContaining(names))
  })

  it('never lists a name as both public and internal', () => {
    const publicNames = new Set(publicImports.flatMap(entry => [...entry.names, ...(entry.types ?? [])]))
    for (const name of Object.values(internalComposableExports).flat())
      expect(publicNames.has(name), name).toBe(false)
  })
})

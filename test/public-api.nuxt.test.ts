import { describe, expect, it } from 'vitest'
import { internalComposableExports, publicImports } from '../src/public-api'

// What a consumer's app really gets auto-imported (Nuxt's `#imports`), as opposed to what the list says.
describe('auto-imports in a Nuxt app', () => {
  it('provides every public composable', async () => {
    const autoImports = await import('#imports')
    for (const name of publicImports.flatMap(entry => entry.names))
      expect(autoImports, name).toHaveProperty(name)
  })

  it('does not provide the internal ones', async () => {
    const autoImports = await import('#imports')
    for (const name of Object.values(internalComposableExports).flat())
      expect(autoImports, name).not.toHaveProperty(name)
  })
})

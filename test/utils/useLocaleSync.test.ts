import type { MockInstance } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, createApp, effectScope, nextTick, ref } from 'vue'
import { configSymbol } from '@formkit/vue'
import { resetDiagnostics, setDiagnostics } from '../../src/runtime/utils/diagnostics'
import { availableLocalesKey, localeSyncKey, useLocaleSync } from '../../src/runtime/utils/localeSync'

const nuxtUiKey = Symbol.for('nuxt-ui.locale-context')

function setup(options: { sync?: boolean, config?: Record<string, unknown> }) {
  const code = ref('en')
  const config: Record<string, unknown> = { [availableLocalesKey]: ['en', 'de', 'fr'], ...options.config }
  // No DOM in the unit project: run the composable inside an app's injection context instead of mounting.
  const app = createApp({})
  app.provide(localeSyncKey, options.sync ?? true)
  app.provide(configSymbol, config as never)
  app.provide(nuxtUiKey, computed(() => ({ code: code.value })))
  effectScope().run(() => app.runWithContext(() => useLocaleSync()))
  return { code, config }
}

let warn: MockInstance<(...args: unknown[]) => void>
beforeEach(() => {
  resetDiagnostics()
  setDiagnostics(true)
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  warn.mockRestore()
  resetDiagnostics()
})
const warnings = () => warn.mock.calls.map(call => String(call[0])).filter(m => m.startsWith('[nuxt-ui-formkit]'))

describe('useLocaleSync', () => {
  it('follows the Nuxt UI locale, including a regional code', async () => {
    const { code, config } = setup({})
    code.value = 'de'
    await nextTick()
    expect(config.locale).toBe('de')
    code.value = 'fr-CA'
    await nextTick()
    expect(config.locale).toBe('fr')
  })

  it('does nothing with localeSync off', async () => {
    const { code, config } = setup({ sync: false })
    code.value = 'de'
    await nextTick()
    expect(config.locale).toBeUndefined()
  })

  it('keeps an explicit locale from the consumer config and says so', async () => {
    const { code, config } = setup({ config: { locale: 'en' } })
    code.value = 'de'
    await nextTick()
    expect(config.locale).toBe('en')
    expect(warnings().some(m => m.includes('fixed to "en"'))).toBe(true)
  })

  it('keeps the current locale and warns when FormKit has no match', async () => {
    const { code, config } = setup({})
    code.value = 'ja'
    await nextTick()
    expect(config.locale).toBe('en')
    expect(warnings().some(m => m.includes('no matching locale'))).toBe(true)
  })
})

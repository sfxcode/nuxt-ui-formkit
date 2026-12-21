import { describe, expect, it } from 'vitest'
import { availableLocalesKey, resolveFormkitLocale } from '../../src/runtime/utils/localeSync'
import { mergeFormkitConfig } from '../../src/runtime/formkit/mergeConfig'

describe('resolveFormkitLocale', () => {
  const available = ['en', 'de', 'fr', 'zhCN', 'pt_br']

  it('takes an exact key', () => {
    expect(resolveFormkitLocale('de', available)).toBe('de')
  })

  it('falls back to the base language for a regional code', () => {
    expect(resolveFormkitLocale('de-AT', available)).toBe('de')
    expect(resolveFormkitLocale('fr_CA', available)).toBe('fr')
  })

  it('matches Nuxt UI codes against FormKit keys ignoring case and separators', () => {
    expect(resolveFormkitLocale('zh-CN', available)).toBe('zhCN')
    expect(resolveFormkitLocale('pt-BR', available)).toBe('pt_br')
  })

  it('prefers the regional key over the base language', () => {
    expect(resolveFormkitLocale('zh-CN', ['zh', 'zhCN'])).toBe('zhCN')
  })

  it('returns undefined when nothing matches, so the caller keeps the current locale', () => {
    expect(resolveFormkitLocale('ja', available)).toBeUndefined()
    expect(resolveFormkitLocale(undefined, available)).toBeUndefined()
    expect(resolveFormkitLocale('', available)).toBeUndefined()
  })
})

describe('mergeFormkitConfig lists the registered locales', () => {
  it('always includes en, then the consumer locales and message-only locales', () => {
    const merged = mergeFormkitConfig({}, { locales: { de: {} as never }, messages: { fr: {} } })
    expect((merged.config as Record<string, unknown>)[availableLocalesKey]).toEqual(['en', 'de', 'fr'])
  })

  it('keeps the consumer config keys', () => {
    const merged = mergeFormkitConfig({}, { config: { validationVisibility: 'live' } })
    expect(merged.config).toMatchObject({ validationVisibility: 'live' })
  })
})

import { describe, expect, it } from 'vitest'
import { createNuxtUiFormkitConfig } from '../../src/runtime/formkit/createNuxtUiFormkitConfig'

describe('createNuxtUiFormkitConfig file rules', () => {
  it('registers the file rules and their en, de and fr messages', () => {
    const config = createNuxtUiFormkitConfig()
    expect(Object.keys(config.rules!)).toEqual(['maxFileSize', 'minFileSize', 'maxFiles'])
    expect(Object.keys(config.messages!)).toEqual(['en', 'de', 'fr'])
  })

  it('merges your own rules and messages instead of replacing ours', () => {
    const mine = () => true
    const config = createNuxtUiFormkitConfig({
      rules: { mine },
      messages: { en: { validation: { mine: 'Nope.', maxFiles: 'Custom.' } }, fr: { validation: { mine: 'Non.' } } },
    })
    expect(Object.keys(config.rules!)).toEqual(['maxFileSize', 'minFileSize', 'maxFiles', 'mine'])
    const en = config.messages!.en!.validation as Record<string, unknown>
    expect(en.mine).toBe('Nope.')
    expect(en.maxFiles).toBe('Custom.')
    expect(typeof en.maxFileSize).toBe('function')
    expect(Object.keys(config.messages!)).toEqual(['en', 'de', 'fr'])
  })
})

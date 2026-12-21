import { describe, expect, it } from 'vitest'
import { createNuxtUiFormkitConfig } from '../../src/runtime/formkit/createNuxtUiFormkitConfig'
import { mergeFormkitConfig } from '../../src/runtime/formkit/mergeConfig'
import { addNuxtAsteriskPlugin } from '../../src/runtime/formkit/plugins'
import { diagnosticsPlugin } from '../../src/runtime/formkit/plugins/diagnostics'

const ours = () => createNuxtUiFormkitConfig()
const definition = { type: 'input' } as never
const other = { type: 'input', schema: [] } as never

describe('mergeFormkitConfig', () => {
  it('keeps this module\'s inputs and adds the consumer\'s own', () => {
    const merged = mergeFormkitConfig(ours(), { inputs: { myInput: definition } })
    expect(merged.inputs).toHaveProperty('myInput', definition)
    expect(merged.inputs).toHaveProperty('nuxtUIInput')
    expect(merged.inputs).toHaveProperty('formInput')
  })

  it('lets the consumer\'s input replace one of ours by name', () => {
    const merged = mergeFormkitConfig(ours(), { inputs: { nuxtUIInput: definition } })
    expect(merged.inputs!.nuxtUIInput).toBe(definition)
  })

  it('appends the consumer\'s plugins after ours, never replacing them', () => {
    const mine = () => {}
    const merged = mergeFormkitConfig(ours(), { plugins: [mine] })
    expect(merged.plugins).toContain(addNuxtAsteriskPlugin)
    expect(merged.plugins!.at(-1)).toBe(mine)
    expect(merged.plugins!.indexOf(addNuxtAsteriskPlugin)).toBeLessThan(merged.plugins!.indexOf(mine))
  })

  it('runs a plugin both sides list once (a config that still spreads the helper)', () => {
    const merged = mergeFormkitConfig(ours(), { ...createNuxtUiFormkitConfig() })
    expect(merged.plugins!.filter(plugin => plugin === addNuxtAsteriskPlugin)).toHaveLength(1)
    expect(merged.plugins!.filter(plugin => plugin === diagnosticsPlugin).length).toBeLessThanOrEqual(1)
  })

  it('merges rules, with the consumer winning', () => {
    const mine = () => true
    const merged = mergeFormkitConfig(ours(), { rules: { maxFiles: mine, custom: mine } })
    expect(merged.rules!.maxFiles).toBe(mine)
    expect(merged.rules).toHaveProperty('custom')
    expect(merged.rules).toHaveProperty('maxFileSize')
  })

  it('merges messages per locale and section', () => {
    const merged = mergeFormkitConfig(ours(), { messages: { en: { validation: { required: 'Needed' } }, fr: { validation: { required: 'Requis' } } } })
    const messages = merged.messages as Record<string, Record<string, Record<string, unknown>>>
    expect(messages.en!.validation!.required).toBe('Needed')
    expect(messages.en!.validation).toHaveProperty('maxFiles')
    expect(messages.fr!.validation!.required).toBe('Requis')
    expect(messages.de!.validation).toHaveProperty('maxFiles')
  })

  it('takes every other key from the consumer untouched', () => {
    const iconLoader = () => undefined
    const merged = mergeFormkitConfig(ours(), { locale: 'de', iconLoader, locales: {} })
    expect(merged).toMatchObject({ locale: 'de', iconLoader, locales: {} })
  })

  it('works without a consumer config', () => {
    const merged = mergeFormkitConfig(ours())
    expect(merged.inputs).toHaveProperty('nuxtUIInput')
    expect(merged.plugins).toContain(addNuxtAsteriskPlugin)
  })
})

describe('createNuxtUiFormkitConfig({ inputs })', () => {
  it('adds own inputs and lets one replace ours by name', () => {
    const config = createNuxtUiFormkitConfig({ inputs: { myInput: definition, nuxtUISelect: other } })
    expect(config.inputs).toHaveProperty('myInput', definition)
    expect(config.inputs!.nuxtUISelect).toBe(other)
    expect(config.inputs).toHaveProperty('nuxtUIInput')
  })
})

describe('mergeFormkitConfig multi-step', () => {
  // Same name as the plugin `createMultiStepPlugin()` returns; each call is a distinct instance.
  const multiStep = (_tag: string) => function multiStepPlugin() {} as never

  it('keeps one multi-step plugin, the consumer\'s, when both sides register one', () => {
    const ours = multiStep('ours')
    const theirs = multiStep('theirs')
    const plugins = mergeFormkitConfig({ plugins: [ours] }, { plugins: [theirs] }).plugins!
    expect(plugins.filter(plugin => (plugin as { name?: string }).name === 'multiStepPlugin')).toEqual([theirs])
  })

  it('leaves other plugins with the same source alone', () => {
    const make = () => (() => {}) as never
    const a = make()
    const b = make()
    expect(mergeFormkitConfig({ plugins: [a] }, { plugins: [b] }).plugins).toEqual(expect.arrayContaining([a, b]))
  })
})

describe('mergeFormkitConfig module options', () => {
  it('merges the module\'s locales with the consumer\'s and lists them for the sync', () => {
    const merged = mergeFormkitConfig({ locales: { de: {} as never } }, { locales: { fr: {} as never } })
    expect(Object.keys(merged.locales!)).toEqual(['de', 'fr'])
    expect((merged.config as Record<string, unknown>).nuxtUiFormkitLocales).toEqual(['en', 'de', 'fr'])
  })

  it('keeps the module\'s iconLoader unless the consumer sets one', () => {
    const noLoader = () => undefined
    expect(mergeFormkitConfig({ iconLoader: noLoader }, {}).iconLoader).toBe(noLoader)
    const own = () => 'x'
    expect(mergeFormkitConfig({ iconLoader: noLoader }, { iconLoader: own }).iconLoader).toBe(own)
  })

  it('keeps one auto-animate plugin, the consumer\'s', () => {
    const make = () => function autoAnimatePlugin() {} as never
    const theirs = make()
    const plugins = mergeFormkitConfig({ plugins: [make()] }, { plugins: [theirs] }).plugins!
    expect(plugins.filter(plugin => (plugin as { name?: string }).name === 'autoAnimatePlugin')).toEqual([theirs])
  })
})

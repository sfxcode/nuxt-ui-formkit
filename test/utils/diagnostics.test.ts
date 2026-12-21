import type { MockInstance } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp } from 'vue'
import { createNode } from '@formkit/core'
import { createNuxtUiFormkitConfig } from '../../src/runtime/formkit/createNuxtUiFormkitConfig'
import { resetDiagnostics, schemaComponentNames, setDiagnostics, warnMissingAsteriskPlugin, warnOnce, warnUnregisteredComponents } from '../../src/runtime/utils/diagnostics'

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

describe('warnOnce', () => {
  it('prints a key once, with the module prefix', () => {
    warnOnce('a', 'first')
    warnOnce('a', 'first')
    warnOnce('b', 'second')
    expect(warn).toHaveBeenCalledTimes(2)
    expect(warn).toHaveBeenCalledWith('[nuxt-ui-formkit] first')
  })

  it('prints nothing when diagnostics are switched off', () => {
    setDiagnostics(false)
    warnOnce('a', 'first')
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('schemaComponentNames', () => {
  it('finds static $cmp names in nested children and conditionals, skipping dynamic ones', () => {
    const names = schemaComponentNames([
      { $cmp: 'UButton' },
      { $el: 'div', children: [{ $cmp: 'UBadge' }, { $cmp: '$dynamic' }] },
      { if: '$x', then: { $cmp: 'UCard' }, else: [{ $cmp: 'UChip' }] },
      { $formkit: 'text' },
    ])
    expect([...names].sort()).toEqual(['UBadge', 'UButton', 'UCard', 'UChip'])
  })
})

describe('warnUnregisteredComponents', () => {
  it('warns for a $cmp that is not registered globally, once, and stays quiet for registered ones', () => {
    const app = createApp({})
    app.component('UButton', { template: '<button />' })
    const schema = [{ $cmp: 'UButton' }, { $cmp: 'UBadge' }]
    warnUnregisteredComponents(schema, app)
    warnUnregisteredComponents(schema, app)
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]![0])).toContain('"UBadge"')
  })

  it('resolves kebab-case names like Vue does', () => {
    const app = createApp({})
    app.component('UBadge', { template: '<span />' })
    warnUnregisteredComponents([{ $cmp: 'u-badge' }], app)
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('warnMissingAsteriskPlugin', () => {
  const nodeUnder = (plugins: Array<() => void>) => createNode({ type: 'input', props: { family: 'NuxtUIInput' }, plugins })

  it('warns when plugins were overridden after spreading the helper', () => {
    const config = { ...createNuxtUiFormkitConfig(), plugins: [() => {}] }
    warnMissingAsteriskPlugin(nodeUnder(config.plugins as Array<() => void>))
    expect(warn).toHaveBeenCalledTimes(1)
    expect(String(warn.mock.calls[0]![0])).toContain('asterisk plugin')
  })

  it('is quiet with the helper used as intended, for children of such a form, and for other families', () => {
    const plugins = createNuxtUiFormkitConfig({ plugins: [() => {}] }).plugins as Array<() => void>
    warnMissingAsteriskPlugin(nodeUnder(plugins))
    const form = createNode({ type: 'group', plugins })
    warnMissingAsteriskPlugin(createNode({ type: 'input', props: { family: 'NuxtUIInput' }, parent: form }))
    warnMissingAsteriskPlugin(createNode({ type: 'input', props: { family: 'NuxtUIOutput' } }))
    expect(warn).not.toHaveBeenCalled()
  })
})

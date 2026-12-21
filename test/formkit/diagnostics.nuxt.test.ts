import type { MockInstance } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { useRuntimeConfig } from '#imports'
import { nuxtUICalendarDefinition, nuxtUICheckboxDefinition, nuxtUIInputDefinition } from '../../src/runtime/formkit/definitions/input'
import { addNuxtAsteriskPlugin } from '../../src/runtime/formkit/plugins'
import { diagnosticsPlugin } from '../../src/runtime/formkit/plugins/diagnostics'
import FUDataEdit from '../../src/runtime/components/FUDataEdit.vue'
import { resetDiagnostics, setDiagnostics } from '../../src/runtime/utils/diagnostics'
import { mountFormKit } from '../support/mountFormKit'

// Real mounts: the node-level unit tests fake `props.attrs`, so these prove the checks see what
// FormKit really hands a mounted input.
let warn: MockInstance<(...args: unknown[]) => void>
const messages = () => warn.mock.calls.map(call => String(call[0])).filter(m => m.startsWith('[nuxt-ui-formkit]'))

beforeEach(() => {
  resetDiagnostics()
  setDiagnostics(true)
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterEach(() => {
  warn.mockRestore()
  resetDiagnostics()
})

const inputs = { nuxtUIInput: nuxtUIInputDefinition, nuxtUICheckbox: nuxtUICheckboxDefinition, nuxtUICalendar: nuxtUICalendarDefinition }

describe('diagnostics on mounted inputs', () => {
  it('suggests the right prop for a mistyped one', async () => {
    await mountFormKit({ type: 'nuxtUIInput', inputs, props: { plugins: [diagnosticsPlugin], placeholdr: 'x' } })
    expect(messages().some(m => m.includes('did you mean "placeholder"'))).toBe(true)
  })

  it('warns about required on a checkbox', async () => {
    await mountFormKit({ type: 'nuxtUICheckbox', inputs, props: { plugins: [diagnosticsPlugin], validation: 'required', name: 'terms' } })
    expect(messages().some(m => m.includes('accepted'))).toBe(true)
  })

  it('warns about a native Date given to a calendar without valueType', async () => {
    await mountFormKit({ type: 'nuxtUICalendar', inputs, value: new Date(2024, 0, 2), props: { plugins: [diagnosticsPlugin], name: 'day' } })
    expect(messages().some(m => m.includes('valueType'))).toBe(true)
  })

  it('stays quiet for a correct input', async () => {
    await mountFormKit({ type: 'nuxtUIInput', inputs, props: { plugins: [addNuxtAsteriskPlugin, diagnosticsPlugin], placeholder: 'x' } })
    expect(messages()).toEqual([])
  })
})

describe('diagnostics for schemas', () => {
  it('warns when FUDataEdit renders a $cmp that is not registered globally', async () => {
    await mountSuspended(FUDataEdit, { props: { data: {}, schema: [{ $cmp: 'UNotRegisteredAnywhere' }] } })
    expect(messages().some(m => m.includes('"UNotRegisteredAnywhere"'))).toBe(true)
  })

  it('does not warn for the components the module registers', async () => {
    await mountSuspended(FUDataEdit, { props: { data: {}, schema: [{ $cmp: 'UButton', props: { label: 'x' } }] } })
    expect(messages().filter(m => m.includes('$cmp'))).toEqual([])
  })

  it('does not report the asterisk plugin as missing under the normal config', async () => {
    await mountSuspended(FUDataEdit, { props: { data: {}, schema: [] } })
    expect(messages().some(m => m.includes('asterisk plugin'))).toBe(false)
  })
})

it('hands the module option to the runtime through the public runtime config', () => {
  expect(useRuntimeConfig().public.nuxtUiFormkit).toMatchObject({ diagnostics: true })
})

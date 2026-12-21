import { createNode } from '@formkit/core'
import type { FormKitTypeDefinition } from '@formkit/core'
import type { MockInstance } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nuxtUICalendarDefinition, nuxtUICheckboxDefinition, nuxtUIInputDefinition, nuxtUISwitchDefinition } from '../../src/runtime/formkit/definitions/input'
import { diagnosticsPlugin, validationRuleNames } from '../../src/runtime/formkit/plugins/diagnostics'
import { resetDiagnostics, setDiagnostics } from '../../src/runtime/utils/diagnostics'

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

function make(definition: FormKitTypeDefinition, type: string, props: Record<string, unknown> = {}, name = 'field') {
  return createNode({ type: 'input', name, props: { type, family: 'NuxtUIInput', definition, ...props }, plugins: [diagnosticsPlugin] })
}
const messages = () => warn.mock.calls.map(call => String(call[0]))

describe('validationRuleNames', () => {
  it('reads string and array validation', () => {
    expect(validationRuleNames('required|length:5|?email')).toEqual(['required', 'length', 'email'])
    expect(validationRuleNames([['required'], ['length', 5], 'accepted'])).toEqual(['required', 'length', 'accepted'])
    expect(validationRuleNames(undefined)).toEqual([])
  })
})

describe('diagnosticsPlugin: mistyped props', () => {
  it('suggests the declared prop for a near miss', () => {
    make(nuxtUIInputDefinition, 'nuxtUIInput', { attrs: { placeholdr: 'x' } })
    expect(messages()).toHaveLength(1)
    expect(messages()[0]).toContain('did you mean "placeholder"')
  })

  it('stays quiet for declared props, pass-through attributes and unrelated names', () => {
    make(nuxtUIInputDefinition, 'nuxtUIInput', { attrs: { 'placeholder': 'x', 'class': 'a', 'data-test': '1', 'aria-label': 'x', 'onFocus': () => {}, 'wholeDifferentThing': 1 } })
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('diagnosticsPlugin: native attributes are not typos', () => {
  it('does not suggest a prop for minlength, cols, step or rows', () => {
    make(nuxtUIInputDefinition, 'nuxtUIInput', { attrs: { minlength: 3, cols: 20, step: 2, rows: 4 } })
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('diagnosticsPlugin: required on a boolean input', () => {
  it('warns for required on a checkbox and a switch, not for accepted', () => {
    make(nuxtUICheckboxDefinition, 'nuxtUICheckbox', { validation: 'required' }, 'terms')
    make(nuxtUISwitchDefinition, 'nuxtUISwitch', { validation: [['required']] }, 'flag')
    make(nuxtUICheckboxDefinition, 'nuxtUICheckbox', { validation: 'accepted' }, 'ok')
    expect(messages()).toHaveLength(2)
    expect(messages().every(m => m.includes('accepted'))).toBe(true)
  })

  it('does not warn for required on other inputs', () => {
    make(nuxtUIInputDefinition, 'nuxtUIInput', { validation: 'required' })
    expect(warn).not.toHaveBeenCalled()
  })
})

describe('diagnosticsPlugin: date value without valueType', () => {
  it('warns for a Date or string, not for an empty value or when valueType is set', () => {
    make(nuxtUICalendarDefinition, 'nuxtUICalendar', {}, 'a').input(new Date(), false)
    make(nuxtUICalendarDefinition, 'nuxtUICalendar', {}, 'b').input('2024-01-02', false)
    make(nuxtUICalendarDefinition, 'nuxtUICalendar', {}, 'c').input('', false)
    make(nuxtUICalendarDefinition, 'nuxtUICalendar', { valueType: 'iso' }, 'd').input('2024-01-02', false)
    expect(messages()).toHaveLength(2)
    expect(messages()[0]).toContain('valueType')
  })
})

it('is silent when diagnostics are off', () => {
  setDiagnostics(false)
  make(nuxtUICheckboxDefinition, 'nuxtUICheckbox', { validation: 'required' })
  expect(warn).not.toHaveBeenCalled()
})

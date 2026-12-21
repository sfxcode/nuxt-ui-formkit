import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  nuxtUICheckboxGroupDefinition,
  nuxtUIRadioGroupDefinition,
  nuxtUISliderDefinition,
  nuxtUIToggleGroupDefinition,
  nuxtUITreeDefinition,
} from '../../../src/runtime/formkit/definitions/input'
import { formatViolations, runAxe } from '../../support/axe'
import { settleAndWait } from '../../support/settle'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)

const inputs = {
  nuxtUICheckboxGroup: nuxtUICheckboxGroupDefinition,
  nuxtUIRadioGroup: nuxtUIRadioGroupDefinition,
  nuxtUISlider: nuxtUISliderDefinition,
  nuxtUIToggleGroup: nuxtUIToggleGroupDefinition,
  nuxtUITree: nuxtUITreeDefinition,
}
const global = { plugins: [[plugin, defaultConfig({ inputs })]] as never }

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

const options = [
  { label: 'A', value: 'a' },
  { label: 'B', value: 'b' },
]

const cases: Array<[string, Record<string, unknown>]> = [
  ['nuxtUIRadioGroup', { options }],
  ['nuxtUICheckboxGroup', { options }],
  ['nuxtUIToggleGroup', { options }],
  ['nuxtUISlider', { modelValue: 5 }],
  ['nuxtUITree', { options: [{ label: 'Root', value: 'root' }] }],
]

/** The element carrying the FormKit input id must be named by the FormKit label. */
describe('group inputs expose an accessible name', () => {
  it.each(cases)('%s', async (type, extra) => {
    const wrapper = await mountSuspended(FormKit, {
      props: { type, label: 'My Label', name: 'field', id: 'a11y-field', ...extra },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settleAndWait()

    const root = document.getElementById('a11y-field')!
    expect(root).not.toBeNull()
    // A single-thumb slider forwards aria-* to its (focusable) thumb, which
    // is the element that actually needs the name.
    const named = type === 'nuxtUISlider' ? root.querySelector('[role="slider"]')! : root
    const labelledBy = named.getAttribute('aria-labelledby')
    const labelText = labelledBy
      ? labelledBy.split(' ').map(id => document.getElementById(id)?.textContent?.trim()).join(' ')
      : named.getAttribute('aria-label')
    expect(labelText).toBe('My Label')

    const violations = await runAxe(wrapper)
    expect(violations, formatViolations(violations)).toEqual([])
  })
})

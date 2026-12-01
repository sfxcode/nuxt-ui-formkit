import { getNode, reset } from '@formkit/core'
import { CalendarDate } from '@internationalized/date'
import { defaultConfig, FormKit, FormKitSchema, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import type { DOMWrapper } from '@vue/test-utils'
import { h } from 'vue'
import FUDataEdit from '../../../src/runtime/components/FUDataEdit.vue'
import { nuxtUIInputDateDefinition, nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { settle } from '../../support/settle'

// Plan 22: a CalendarDate in a form's *initial* value must reach the date input as an
// instance. A plain object (the prototype lost) renders empty segments - silently.
const inputs = { nuxtUIInputDate: nuxtUIInputDateDefinition, nuxtUIInput: nuxtUIInputDefinition, nuxtUIRepeater: nuxtUIRepeaterDefinition }
const global = { plugins: [[plugin, defaultConfig({ inputs })]] as never }

const dateField = (name: string) => ({ $formkit: 'nuxtUIInputDate', name, label: name, valueType: 'calendar' })
const schema = [
  dateField('due'),
  { $formkit: 'group', name: 'meta', children: [dateField('created')] },
  { $formkit: 'nuxtUIRepeater', name: 'rows', hideMoveButtons: true, children: [{ $formkit: 'nuxtUIInput', name: 'label' }, dateField('when')] },
]
function initial() {
  return {
    due: new CalendarDate(2026, 12, 1),
    meta: { created: new CalendarDate(2026, 11, 2) },
    rows: [{ label: 'first', when: new CalendarDate(2026, 10, 3) }],
  }
}

// Only the fields these tests read.
type FormValue = { due: unknown, meta: { created: unknown }, rows: { when: unknown }[] }

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

// The segments of each date field, in DOM order (due, created, when).
function dateSegments(wrapper: NonNullable<typeof active>) {
  return wrapper.findAll('[data-type="nuxtUIInputDate"]').map((field: DOMWrapper<Element>) =>
    field.findAll('[data-segment]').filter(segment => segment.attributes('data-segment') !== 'literal').map(segment => segment.text()).join('-'))
}

function expectInstances(value: FormValue) {
  expect(value.due, 'top-level field').toBeInstanceOf(CalendarDate)
  expect(value.meta.created, 'group field').toBeInstanceOf(CalendarDate)
  expect(value.rows[0]?.when, 'repeater row field').toBeInstanceOf(CalendarDate)
}

describe('CalendarDate in the initial value', () => {
  it('FormKit form (v-model) + FormKitSchema: every field keeps its instance and shows the date', async () => {
    active = await mountSuspended(FormKit, {
      props: { type: 'form', id: 'dates-plain', modelValue: initial() },
      slots: { default: () => [h(FormKitSchema, { schema })] },
      attachTo: document.body,
      global,
    })
    await settle()
    expectInstances(getNode('dates-plain')!.value as FormValue)
    expect(dateSegments(active)).toEqual(['12-1-2026', '11-2-2026', '10-3-2026'])
  })

  it('FUDataEdit: every field keeps its instance and shows the date', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'dates-edit', schema, modelValue: initial() },
      attachTo: document.body,
      global,
    })
    await settle()
    expectInstances(getNode('dates-edit')!.value as FormValue)
    expect(dateSegments(active)).toEqual(['12-1-2026', '11-2-2026', '10-3-2026'])
  })

  // `<FormKit :value>` runs the value through `cloneAny` (`@formkit/vue`, FormKit
  // component setup), which drops class prototypes; the date inputs' input hook
  // rebuilds the instance.
  it('a form started through the `value` prop (not v-model) gets the instance back', async () => {
    active = await mountSuspended(FormKit, {
      props: { type: 'form', id: 'dates-value-prop', value: { due: new CalendarDate(2026, 12, 1) } },
      slots: { default: () => [h(FormKitSchema, { schema: [dateField('due')] })] },
      attachTo: document.body,
      global,
    })
    await settle()
    expect((getNode('dates-value-prop')!.value as FormValue).due).toBeInstanceOf(CalendarDate)
    expect(dateSegments(active)).toEqual(['12-1-2026'])
  })

  // Repeater rows are left out of the reset check: `reset()` loses a repeater row's values
  // altogether (strings too) - a separate bug, see brain/backlog.md.
  it('FUDataEdit: not dirty on open, and a reset keeps the instances of top-level and group fields', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'dates-reset', schema, modelValue: initial() },
      attachTo: document.body,
      global,
    })
    await settle()
    const form = getNode('dates-reset')!
    expect(form.context!.state.dirty).toBe(false)
    await active.find('[data-type="nuxtUIInput"] input').setValue('changed')
    await settle()
    reset('dates-reset')
    await settle()
    const value = form.value as FormValue
    expect(value.due).toBeInstanceOf(CalendarDate)
    expect(value.meta.created).toBeInstanceOf(CalendarDate)
    expect(dateSegments(active).slice(0, 2)).toEqual(['12-1-2026', '11-2-2026'])
  })
})

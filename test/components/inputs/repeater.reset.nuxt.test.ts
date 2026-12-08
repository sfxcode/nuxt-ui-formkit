import { getNode, reset } from '@formkit/core'
import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import FUDataEdit from '../../../src/runtime/components/FUDataEdit.vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { resetForm } from '../../../src/runtime/utils/resetForm'
import { settle } from '../../support/settle'

// Backlog ("Found in plan 22"): after `reset(formId)` a repeater row read
// `{ label: undefined }` instead of its initial `{ label: 'first' }`.
const inputs = { nuxtUIInput: nuxtUIInputDefinition, nuxtUIRepeater: nuxtUIRepeaterDefinition }
const global = { plugins: [[plugin, defaultConfig({ inputs })]] as never }
const schema = [
  { $formkit: 'nuxtUIInput', name: 'title' },
  { $formkit: 'group', name: 'meta', children: [{ $formkit: 'nuxtUIInput', name: 'note' }] },
  { $formkit: 'nuxtUIRepeater', name: 'rows', hideMoveButtons: true, children: [{ $formkit: 'nuxtUIInput', name: 'label' }] },
]
const initial = () => ({ title: 'T', meta: { note: 'N' }, rows: [{ label: 'first' }, { label: 'second' }] })

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

const edited = { title: 'changed', meta: { note: 'changed' }, rows: [{ label: 'edited' }] }
const withExtraRows = { title: 'changed', meta: { note: 'changed' }, rows: [{ label: 'a' }, { label: 'b' }, { label: 'c' }, { label: 'd' }] }

describe('reset() with a repeater', () => {
  it('FUDataEdit Reset button restores top-level, group and repeater-row fields', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'reset-repeater-edit', schema, modelValue: initial(), showReset: true },
      attachTo: document.body,
      global,
    })
    await settle()
    const form = getNode('reset-repeater-edit')!
    form.input(edited, false)
    await settle()
    expect(form.value).toEqual(edited)
    await active.find('button[type="reset"]').trigger('click')
    await settle()
    expect(form.value).toEqual(initial())
  })

  it('resetForm() removes rows added after mount and restores the edited ones', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'reset-repeater-extra', schema, modelValue: initial() },
      attachTo: document.body,
      global,
    })
    await settle()
    const form = getNode('reset-repeater-extra')!
    form.input(withExtraRows, false)
    await settle()
    expect(form.value).toEqual(withExtraRows)
    resetForm('reset-repeater-extra')
    await settle()
    expect(form.value).toEqual(initial())
  })

  it('resetForm() restores the initial value, and an explicit resetTo wins', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'reset-repeater-util', schema, modelValue: initial() },
      attachTo: document.body,
      global,
    })
    await settle()
    const form = getNode('reset-repeater-util')!
    form.input(edited, false)
    await settle()
    resetForm('reset-repeater-util')
    await settle()
    expect(form.value).toEqual(initial())

    const other = { title: 'X', meta: { note: 'Y' }, rows: [{ label: 'a' }, { label: 'b' }] }
    resetForm('reset-repeater-util', other)
    await settle()
    expect(form.value).toEqual(other)
  })

  it('plain FormKit reset() still loses row fields (why resetForm exists)', async () => {
    active = await mountSuspended(FUDataEdit, {
      props: { id: 'reset-repeater-plain', schema, modelValue: initial() },
      attachTo: document.body,
      global,
    })
    await settle()
    const form = getNode('reset-repeater-plain')!
    form.input(edited, false)
    await settle()
    reset('reset-repeater-plain')
    await settle()
    expect((form.value as typeof edited).rows[0]?.label).toBeUndefined()
  })
})

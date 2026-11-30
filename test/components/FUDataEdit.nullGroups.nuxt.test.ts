import { getNode } from '@formkit/core'
import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FUDataEdit from '../../src/runtime/components/FUDataEdit.vue'
import { nuxtUIInputDefinition } from '../../src/runtime/formkit/definitions/input'
import { settle } from '../support/settle'

// Plan 21, phases 3 and 5: the model boundary of FUDataEdit.
const schema = [
  { $formkit: 'nuxtUIInput', name: 'customer', label: 'Customer' },
  { $el: 'p', attrs: { id: 'echo' }, children: '$customer' },
  { $formkit: 'group', name: 'address', children: [{ $formkit: 'nuxtUIInput', name: 'city', label: 'City' }] },
]

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

async function mountEdit(modelValue: Record<string, unknown>, extra: Record<string, unknown> = {}) {
  const updates: Record<string, unknown>[] = []
  const wrapper = await mountSuspended(FUDataEdit, {
    props: { 'id': 'null-groups-form', schema, modelValue, 'onUpdate:modelValue': (v: Record<string, unknown> | undefined) => updates.push(v ?? {}), ...extra },
    attachTo: document.body,
    global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInput: nuxtUIInputDefinition } })]] },
  })
  active = wrapper
  await settle()
  return { wrapper, updates }
}

describe('FUDataEdit model boundary', () => {
  it('a null group opens as an empty group and the form stays clean', async () => {
    const { wrapper, updates } = await mountEdit({ customer: 'Ann', address: null })
    expect(wrapper.findAll('input').length).toBe(2)
    expect(getNode('null-groups-form')!.context!.state.dirty).toBe(false)
    for (const value of updates)
      expect(value.address ?? null).toBeNull()
  })

  it('schema expressions still read the form value', async () => {
    const { wrapper } = await mountEdit({ customer: 'Ann', address: null })
    expect(wrapper.find('#echo').text()).toBe('Ann')
    await wrapper.find('input').setValue('Anna')
    await vi.waitFor(() => expect(wrapper.find('#echo').text()).toBe('Anna'))
  })

  it('phase 5: a real slots field round-trips, FormKit\'s own never shows up', async () => {
    const { wrapper, updates } = await mountEdit({ customer: 'Ann', address: null, slots: 4 })
    await wrapper.find('input').setValue('Anna')
    await vi.waitFor(() => expect(updates.at(-1)?.customer).toBe('Anna'))
    expect(updates.at(-1)!.slots).toBe(4)
  })
})

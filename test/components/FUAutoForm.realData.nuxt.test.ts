import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import type { DOMWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref } from 'vue'
import FUAutoForm from '../../src/runtime/components/FUAutoForm.vue'
import { nuxtUIInputDefinition, nuxtUIInputNumberDefinition, nuxtUISwitchDefinition } from '../../src/runtime/formkit/definitions/input'

// Irregular samples as nuxt-ui-mongocamp met them (plan 21): the edited
// document has `shippingAddress: null` where another sample holds an object,
// and `notes` is null in every sample of the page.
const inputs = {
  nuxtUIInput: nuxtUIInputDefinition,
  nuxtUIInputNumber: nuxtUIInputNumberDefinition,
  nuxtUISwitch: nuxtUISwitchDefinition,
}

function carts() {
  return [
    { customer: 'Ann', shippingAddress: null, notes: null },
    { customer: 'Bob', shippingAddress: { line1: 'Main St 1', city: 'Berlin' }, notes: null },
  ]
}

type Wrapper = Awaited<ReturnType<typeof mountSuspended>>
let active: Wrapper | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

async function mountAutoForm(props: Record<string, unknown>) {
  const errors: unknown[] = []
  const saved: Record<string, unknown>[] = []
  const wrapper = await mountSuspended(FUAutoForm, {
    // `dataSaved` comes from the inner FUDataEdit (FUAutoForm forwards listeners), so listen instead of `emitted()`.
    props: { onDataSaved: (value: Record<string, unknown>) => saved.push(value), ...props },
    attachTo: document.body,
    global: {
      plugins: [[plugin, defaultConfig({ inputs })]],
      config: { errorHandler: error => errors.push(error) },
    },
  })
  active = wrapper
  await flushPromises()
  return { wrapper, errors, saved }
}

function inputByLabel(wrapper: Wrapper, label: string) {
  const outer = wrapper.findAll('.formkit-outer').find((outer: DOMWrapper<Element>) => outer.find('label').exists() && outer.find('label').text().replace('*', '').trim() === label)
  return outer?.find('input')
}

async function submit(wrapper: Wrapper, saved: Record<string, unknown>[]) {
  const before = saved.length
  await wrapper.find('form').trigger('submit')
  await vi.waitFor(() => expect(saved.length).toBeGreaterThan(before))
  return saved.at(-1)!
}

describe('FUAutoForm with irregular samples (plan 21)', () => {
  it('case 1: opens when the edited value has null where the schema has a group', async () => {
    const [ann] = carts()
    const { wrapper, errors } = await mountAutoForm({ 'data': carts(), 'modelValue': ann, 'onUpdate:modelValue': () => {} })

    expect(errors.map(String)).toEqual([])
    expect(inputByLabel(wrapper, 'City')?.exists()).toBe(true)
  })

  it('case 1: saving an untouched null group gives null back', async () => {
    const [ann] = carts()
    const { wrapper, saved } = await mountAutoForm({ 'data': carts(), 'modelValue': ann, 'onUpdate:modelValue': () => {} })

    expect((await submit(wrapper, saved)).shippingAddress).toBeNull()
  })

  it('case 1: filling a null group saves an object', async () => {
    const [ann] = carts()
    const { wrapper, saved } = await mountAutoForm({ 'data': carts(), 'modelValue': ann, 'onUpdate:modelValue': () => {} })

    await inputByLabel(wrapper, 'City')!.setValue('Hamburg')
    await vi.waitFor(async () => {
      expect((await submit(wrapper, saved)).shippingAddress).toEqual(expect.objectContaining({ city: 'Hamburg' }))
    })
  })

  it('case 3: a field null in every sample but set in the edited value gets an input', async () => {
    const [, bob] = carts()
    const { wrapper } = await mountAutoForm({ 'data': carts(), 'modelValue': { ...bob, notes: 'leave at door' }, 'onUpdate:modelValue': () => {} })

    expect(inputByLabel(wrapper, 'Notes')?.element.value).toBe('leave at door')
  })

  it('case 4: the v-model never carries FormKit\'s internal slots entry', async () => {
    const [, bob] = carts()
    const updates: Record<string, unknown>[] = []
    const { wrapper } = await mountAutoForm({ 'data': carts(), 'modelValue': bob, 'onUpdate:modelValue': (value: Record<string, unknown>) => updates.push(value) })

    await inputByLabel(wrapper, 'Customer')!.setValue('Bobby')
    await vi.waitFor(() => expect(updates.length).toBeGreaterThan(0))
    for (const value of updates)
      expect(Object.keys(value)).not.toContain('slots')
  })
})

describe('FUAutoForm re-inference (plan 21, phase 4)', () => {
  it('typing does not rebuild the schema (the input keeps focus)', async () => {
    const [, bob] = carts()
    const { wrapper } = await mountAutoForm({ 'data': carts(), 'modelValue': bob, 'onUpdate:modelValue': () => {} })
    const input = inputByLabel(wrapper, 'Customer')!
    const element = input.element
    element.focus()
    await input.setValue('Bobby')
    await vi.waitFor(() => expect(inputByLabel(wrapper, 'Customer')!.element.value).toBe('Bobby'))
    expect(inputByLabel(wrapper, 'Customer')!.element).toBe(element)
    expect(document.activeElement).toBe(element)
  })

  it('assigning another value to edit re-infers with it as a sample', async () => {
    const [, bob] = carts()
    const { wrapper } = await mountAutoForm({ 'data': carts(), 'modelValue': bob, 'onUpdate:modelValue': () => {} })
    expect(inputByLabel(wrapper, 'Notes')).toBeUndefined()
    await wrapper.setProps({ modelValue: { ...bob, notes: 'ring twice' } })
    await vi.waitFor(() => expect(inputByLabel(wrapper, 'Notes')?.element.value).toBe('ring twice'))
  })
})

describe('FUAutoForm readonly overrides (plan 21, phase 6)', () => {
  it('renders the field disabled with its help, and nothing for an absent path', async () => {
    const [, bob] = carts()
    const { wrapper } = await mountAutoForm({
      'data': carts(),
      'modelValue': bob,
      'onUpdate:modelValue': () => {},
      'overrides': { customer: { readonly: true, help: 'Set by the shop' }, createdAt: 'readonly' },
    })
    const customer = inputByLabel(wrapper, 'Customer')!
    expect(customer.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Set by the shop')
    expect(inputByLabel(wrapper, 'Created At')).toBeUndefined()
  })
})

describe('FUAutoForm bound to a ref (plan 21, phase 9 finding)', () => {
  it('a parent ref v-model (a reactive proxy of the emitted value) does not loop with a null group', async () => {
    const errors: unknown[] = []
    const saved: Record<string, unknown>[] = []
    const Host = defineComponent({
      setup() {
        const editing = ref<Record<string, unknown>>(carts()[0]!)
        return () => h(FUAutoForm, {
          'data': carts(),
          'modelValue': editing.value,
          'onUpdate:modelValue': (value: Record<string, unknown> | undefined) => { editing.value = value ?? {} },
          'onDataSaved': (value: Record<string, unknown>) => saved.push(value),
        })
      },
    })
    const wrapper = await mountSuspended(Host, {
      attachTo: document.body,
      global: { plugins: [[plugin, defaultConfig({ inputs })]], config: { errorHandler: error => errors.push(error) } },
    })
    active = wrapper
    await flushPromises()

    await inputByLabel(wrapper, 'City')!.setValue('Leipzig')
    await vi.waitFor(async () => {
      await wrapper.find('form').trigger('submit')
      expect(saved.at(-1)?.shippingAddress).toEqual(expect.objectContaining({ city: 'Leipzig' }))
    })
    expect(errors.map(String)).toEqual([])
  })
})

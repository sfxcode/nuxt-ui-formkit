import { getNode } from '@formkit/core'
import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, reactive } from 'vue'
import { z } from 'zod'
import FUDataEdit from '../../src/runtime/components/FUDataEdit.vue'
import { nuxtUIInputDefinition } from '../../src/runtime/formkit/definitions/input'
import { settleAndWait } from '../support/settle'

// Same reuse-of-id concern noted in useFormKitForm.nuxt.test.ts - every test
// shares the `test-data-edit` id in FormKit's global registry.
let activeWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined

afterEach(() => {
  activeWrapper?.unmount()
  activeWrapper = undefined
})

const emailFormSchema = [
  { $formkit: 'nuxtUIInput', name: 'email', label: 'Email' },
]

function mountDataEdit(props: Record<string, unknown>) {
  return mountSuspended(FUDataEdit, {
    attachTo: document.body,
    props: {
      id: 'test-data-edit',
      schema: emailFormSchema,
      ...props,
    },
    global: {
      plugins: [[plugin, defaultConfig({
        inputs: { nuxtUIInput: nuxtUIInputDefinition },
      })]],
    },
  })
}

describe('FUDataEdit standardSchema prop', () => {
  it('surfaces a schema-derived error respecting validationVisibility, and blocks submit while invalid', async () => {
    const schema = z.object({ email: z.email() })

    const wrapper = await mountDataEdit({
      data: { email: 'bad' },
      standardSchema: schema,
    })
    activeWrapper = wrapper
    // The first schema run has finished once the form reports invalid.
    await vi.waitFor(() => expect(getNode('test-data-edit')?.context?.state.valid).toBe(false))

    expect(wrapper.text()).not.toContain('Invalid email address')

    await wrapper.find('input').trigger('blur')

    await vi.waitFor(() => expect(wrapper.text()).toContain('Invalid email address'))

    // FormKit's own `type="form"` submit handling already gates on the
    // blocking-message ledger - it never calls the bound `@submit` handler
    // while any blocking message (native rule or, per this bridge,
    // schema-derived) is present, so `dataSaved` should not fire yet.
    await wrapper.find('form').trigger('submit')
    // Absence over a window: nothing positive to wait on for "was not emitted",
    // so let the submit's validation gating run out before asserting.
    await settleAndWait()

    expect(wrapper.emitted('dataSaved')).toBeUndefined()

    await wrapper.find('input').setValue('ada@example.com')

    await vi.waitFor(() => expect(wrapper.text()).not.toContain('Invalid email address'))
    await vi.waitFor(() => expect(getNode('test-data-edit')?.context?.state.valid).toBe(true))

    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.emitted('dataSaved')).toBeTruthy())
  })

  it('omitting standardSchema leaves existing save behavior unchanged', async () => {
    const wrapper = await mountDataEdit({
      data: { email: 'anything' },
    })
    activeWrapper = wrapper
    await getNode('test-data-edit')!.settled

    await wrapper.find('form').trigger('submit')

    await vi.waitFor(() => expect(wrapper.emitted('dataSaved')).toBeTruthy())
  })
})

describe('FUDataEdit button colors', () => {
  it('renders Reset as a quiet outline button, distinct from Save', async () => {
    activeWrapper = await mountDataEdit({ showReset: true })
    const save = activeWrapper.find('button[type="submit"]')
    const reset = activeWrapper.find('button[type="reset"]')
    expect(reset.classes().join(' ')).not.toBe(save.classes().join(' '))
    expect(reset.html()).not.toContain('severity=')
  })

  it('maps submit-severity and reset-severity onto the button color', async () => {
    const plain = await mountDataEdit({ showReset: true })
    const plainSave = plain.find('button[type="submit"]').classes().join(' ')
    const plainReset = plain.find('button[type="reset"]').classes().join(' ')
    plain.unmount()
    activeWrapper = await mountDataEdit({ showReset: true, submitSeverity: 'success', resetSeverity: 'danger' })
    expect(activeWrapper.find('button[type="submit"]').classes().join(' ')).not.toBe(plainSave)
    expect(activeWrapper.find('button[type="reset"]').classes().join(' ')).not.toBe(plainReset)
  })
})

describe('FUDataEdit data prop', () => {
  it('reloads the form when the data object is mutated in place before any edit', async () => {
    const data = reactive<Record<string, unknown>>({ email: 'first@example.com' })
    activeWrapper = await mountDataEdit({ data })
    await getNode('test-data-edit')!.settled
    expect((activeWrapper.find('input').element as HTMLInputElement).value).toBe('first@example.com')

    data.email = 'second@example.com'

    await vi.waitFor(() => expect((activeWrapper!.find('input').element as HTMLInputElement).value).toBe('second@example.com'))
  })
})

describe('FUDataEdit id', () => {
  it('gives each instance without an id its own form id', async () => {
    // Two forms in one app, as on a real page (`useId` is unique per app).
    const Page = defineComponent({
      render: () => h('div', [
        h(FUDataEdit, { schema: emailFormSchema }),
        h(FUDataEdit, { schema: emailFormSchema }),
      ]),
    })
    activeWrapper = await mountSuspended(Page, {
      attachTo: document.body,
      global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInput: nuxtUIInputDefinition } })]] },
    })
    const [firstId, secondId] = activeWrapper.findAll('form').map((form: { attributes: (name: string) => string | undefined }) => form.attributes('id'))
    expect(firstId).toBeTruthy()
    expect(secondId).toBeTruthy()
    expect(firstId).not.toBe(secondId)
    expect(firstId).not.toBe('formkit_form')
    expect(getNode(firstId!)).toBeTruthy()
    expect(getNode(secondId!)).toBeTruthy()
  })

  it('uses an explicit id as the form id', async () => {
    activeWrapper = await mountDataEdit({ id: 'explicit-form' })
    expect(activeWrapper.find('form').attributes('id')).toBe('explicit-form')
    expect(getNode('explicit-form')).toBeTruthy()
  })
})

describe('FUDataEdit submit button', () => {
  it('emits dataSaved once per submit', async () => {
    activeWrapper = await mountDataEdit({ data: { email: 'anything' } })
    await getNode('test-data-edit')!.settled

    await activeWrapper.find('form').trigger('submit')
    await vi.waitFor(() => expect(activeWrapper!.emitted('dataSaved')).toBeTruthy())
    await settleAndWait()

    expect(activeWrapper.emitted('dataSaved')).toHaveLength(1)
  })
})

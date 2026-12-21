import * as v from 'valibot'
import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { defineComponent, h, ref } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import FUAutoForm from '../../src/runtime/components/FUAutoForm.vue'
import {
  nuxtUIInputDefinition,
  nuxtUIInputNumberDefinition,
  nuxtUIInputTagsDefinition,
  nuxtUISwitchDefinition,
  nuxtUITextareaDefinition,
} from '../../src/runtime/formkit/definitions/input'
import { nuxtUIRepeaterDefinition } from '../../src/runtime/formkit/definitions/repeater'

const inputs = {
  nuxtUIInput: nuxtUIInputDefinition,
  nuxtUIInputNumber: nuxtUIInputNumberDefinition,
  nuxtUIInputTags: nuxtUIInputTagsDefinition,
  nuxtUISwitch: nuxtUISwitchDefinition,
  nuxtUITextarea: nuxtUITextareaDefinition,
  nuxtUIRepeater: nuxtUIRepeaterDefinition,
}

function mountAutoForm(props: Record<string, unknown>) {
  return mountSuspended(FUAutoForm, {
    props,
    global: {
      plugins: [[plugin, defaultConfig({ inputs })]],
    },
  })
}

// Drains pending promises only. FormKit debounces input commits (default delay
// 20ms) before the form's v-model emits, so anything that depends on a commit
// is awaited with `vi.waitFor` on its outcome, not slept for.
async function settle() {
  await flushPromises()
}

// The repeater's per-row action buttons are icon-only (no label text), so
// `.text()` can't disambiguate delete/clone/move - find by the iconify
// class UIcon renders instead (`i-lucide-trash` -> `iconify i-lucide:trash`).
function findButtonByIcon(wrapper: Awaited<ReturnType<typeof mountAutoForm>>, iconName: string) {
  return wrapper.findAll('button').find(button => button.find(`.iconify.i-lucide\\:${iconName}`).exists())
}

describe('fUAutoForm', () => {
  it('renders inferred inputs for mixed data shapes', async () => {
    const wrapper = await mountAutoForm({
      data: {
        name: 'Tom',
        age: 42,
        active: true,
        tags: ['vue', 'nuxt'],
        address: { city: 'Berlin' },
        contacts: [{ email: 'tom@example.com' }],
      },
    })

    const text = wrapper.text()
    for (const label of ['Name', 'Age', 'Active', 'Tags', 'City', 'Email']) {
      expect(text).toContain(label)
    }
    expect(wrapper.find('[role="switch"]').exists()).toBe(true)
    expect(wrapper.findAll('input').length).toBeGreaterThanOrEqual(5)
    expect(wrapper.find('input').element.value).toBe('Tom')
    wrapper.unmount()
  })

  it('renders one repeater row per array element', async () => {
    const wrapper = await mountAutoForm({
      data: { contacts: [{ email: 'a@example.com' }, { email: 'b@example.com' }] },
    })

    const values = wrapper.findAll('input').map(input => input.element.value)
    expect(values).toContain('a@example.com')
    expect(values).toContain('b@example.com')
    wrapper.unmount()
  })

  it('renders a horizontal, right-aligned button group with working clone/delete on inferred repeaters', async () => {
    const wrapper = await mountAutoForm({
      data: { contacts: [{ email: 'a@example.com' }, { email: 'b@example.com' }] },
    })
    await settle()

    await vi.waitFor(() => {
      const buttonGroup = wrapper.find('[id^="formkit-item-"] > div:last-child')
      expect(buttonGroup.classes()).toEqual(expect.arrayContaining(['flex', 'gap-2', 'justify-end']))
    })

    const cloneButton = findButtonByIcon(wrapper, 'copy')
    expect(cloneButton).toBeDefined()
    await cloneButton!.trigger('click')
    await vi.waitFor(() => expect(wrapper.findAll('[id^="formkit-item-"]')).toHaveLength(3))

    const deleteButton = findButtonByIcon(wrapper, 'trash')
    expect(deleteButton).toBeDefined()
    await deleteButton!.trigger('click')
    await vi.waitFor(() => expect(wrapper.findAll('[id^="formkit-item-"]')).toHaveLength(2))

    wrapper.unmount()
  })

  it('infers fields and required-ness from an array of sample records without seeding the model', async () => {
    const wrapper = await mountAutoForm({
      data: [
        { name: 'Tom', nickname: 'T' },
        { name: 'Anna' },
      ],
      overrides: { name: { validationVisibility: 'live' } },
    })
    await settle()

    await vi.waitFor(() => expect(wrapper.text()).toContain('Nickname'))
    expect(wrapper.text()).toContain('Name')

    // The samples array is inference input, not the form value - inputs
    // start empty and the v-model is never set to the raw array.
    expect(wrapper.findAll('input').map(input => input.element.value)).toEqual(['', ''])
    for (const [value] of wrapper.emitted('update:modelValue') ?? []) {
      expect(Array.isArray(value)).toBe(false)
    }

    // `name` is filled in every sample -> required; `nickname` is missing
    // from one sample -> not required.
    const [nameInput] = wrapper.findAll('input')
    await nameInput!.setValue('x')
    await nameInput!.setValue('')
    await vi.waitFor(() => expect(wrapper.text()).toContain('Name is required'))
    expect(wrapper.text()).not.toContain('Nickname is required')
    wrapper.unmount()
  })

  it('applies overrides: type swap and field suppression', async () => {
    const wrapper = await mountAutoForm({
      data: { name: 'Tom', bio: 'short', internalId: 7 },
      overrides: {
        bio: { $formkit: 'nuxtUITextarea' },
        internalId: false,
      },
    })

    expect(wrapper.find('textarea').exists()).toBe(true)
    expect(wrapper.text()).not.toContain('Internal Id')
    wrapper.unmount()
  })

  it('derives live FormKit validation from a valibot schema', async () => {
    const wrapper = await mountAutoForm({
      valibotSchema: v.object({ email: v.pipe(v.string(), v.email()) }),
      overrides: { email: { validationVisibility: 'live' } },
    })
    await settle()

    await wrapper.find('input').setValue('not-an-email')

    await vi.waitFor(() => expect(wrapper.text()).toContain('valid email'))
    wrapper.unmount()
  })

  it('enforces an exact length from a schema (plan 22)', async () => {
    const wrapper = await mountAutoForm({
      zodSchema: z.object({ code: z.string().length(3) }),
      overrides: { code: { validationVisibility: 'live' } },
    })
    await settle()

    await wrapper.find('input').setValue('ab')
    await vi.waitFor(() => expect(wrapper.find('.formkit-message').text()).toMatch(/\b3\b/))

    await wrapper.find('input').setValue('abc')
    await vi.waitFor(() => expect(wrapper.find('.formkit-message').exists()).toBe(false))
    wrapper.unmount()
  })

  it('derives live FormKit validation from a zod schema', async () => {
    const wrapper = await mountAutoForm({
      zodSchema: z.object({ email: z.string().email() }),
      overrides: { email: { validationVisibility: 'live' } },
    })
    await settle()

    await wrapper.find('input').setValue('not-an-email')

    await vi.waitFor(() => expect(wrapper.text()).toContain('valid email'))
    wrapper.unmount()
  })

  it('updates the bound model when typing into an inferred input', async () => {
    let model: Record<string, unknown> = { name: 'Tom' }
    const wrapper = await mountAutoForm({
      'modelValue': model,
      'onUpdate:modelValue': (value: Record<string, unknown>) => {
        model = value
      },
    })
    await settle()

    await wrapper.find('input').setValue('Anna')

    await vi.waitFor(() => expect(model.name).toBe('Anna'))
    wrapper.unmount()
  })

  it('follows the data prop when it changes without v-model', async () => {
    const row = ref<Record<string, unknown> | null>(null)
    const Host = defineComponent({
      setup: () => () => h(FUAutoForm, { data: row.value as Record<string, unknown> }),
    })
    const wrapper = await mountSuspended(Host, {
      global: { plugins: [[plugin, defaultConfig({ inputs })]] },
    })
    row.value = { name: 'Anna' }
    await vi.waitFor(() => expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Anna'))
    row.value = { name: 'Ben' }
    await vi.waitFor(() => expect((wrapper.find('input').element as HTMLInputElement).value).toBe('Ben'))
  })
})

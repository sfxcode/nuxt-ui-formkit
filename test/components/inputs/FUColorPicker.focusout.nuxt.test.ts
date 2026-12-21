import type { FormKitNode } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nuxtUIColorPickerDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settleAndWait } from '../../support/settle'

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

async function mountPicker() {
  const wrapper = await mountSuspended(FormKit, {
    props: { type: 'nuxtUIColorPicker', modelValue: undefined, validation: 'required' },
    attachTo: document.body,
    global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIColorPicker: nuxtUIColorPickerDefinition } })]] },
  })
  active = wrapper
  await settleAndWait()
  return wrapper
}

const nodeOf = (w: Awaited<ReturnType<typeof mountPicker>>) =>
  (w.vm.$.exposed as unknown as { node: FormKitNode }).node

describe('FUColorPicker focusout blur', () => {
  it('blurs when focus leaves the picker without any pointer interaction', async () => {
    const wrapper = await mountPicker()
    const node = nodeOf(wrapper)
    expect(node.context?.state.blurred).toBe(false)

    await wrapper.find('[data-slot="root"]').trigger('focusout', { relatedTarget: null })
    await settleAndWait()

    expect(node.context?.state.blurred).toBe(true)
    expect(wrapper.text()).toContain('is required.')
  })

  it('does not blur when focus moves to an element inside the picker', async () => {
    const wrapper = await mountPicker()
    const node = nodeOf(wrapper)
    const root = wrapper.find('[data-slot="root"]')

    await root.trigger('focusout', { relatedTarget: root.find('[data-slot="track"]').element })

    expect(node.context?.state.blurred).toBe(false)
  })
})

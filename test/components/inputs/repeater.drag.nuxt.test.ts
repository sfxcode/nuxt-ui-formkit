import { FormKit, FormKitSchema, defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'

function createDataTransfer() {
  const store = new Map<string, string>()
  return {
    effectAllowed: 'uninitialized',
    dropEffect: 'none',
    get types() { return [...store.keys()] },
    setData: (type: string, value: string) => { store.set(type, value) },
    getData: (type: string) => store.get(type) ?? '',
  }
}

function mountRepeater(attachTo: HTMLElement) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value: [{ title: 'A' }, { title: 'B' }, { title: 'C' }],
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    attachTo,
    props: { draggable: true, hideMoveButtons: true },
  })
}

const titles = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) =>
  ((wrapper.vm as unknown as { node: { value: unknown } }).node.value as Array<{ title: string }>).map(row => row.title).join('')

describe('nuxtUIRepeater drag and drop', () => {
  it('highlights the hovered row reactively and clears it on leave and drop', async () => {
    const wrapper = await mountRepeater(document.body)
    const rows = () => wrapper.findAll('.formkit-item')
    const dataTransfer = createDataTransfer()

    await rows()[0]!.trigger('dragstart', { dataTransfer })
    await rows()[1]!.trigger('dragover', { dataTransfer })
    await vi.waitFor(() => expect(rows()[1]!.classes()).toContain('formkit-repeater-drop-target'))
    expect(rows()[0]!.classes()).not.toContain('formkit-repeater-drop-target')

    await rows()[1]!.trigger('dragleave', { dataTransfer })
    await vi.waitFor(() => expect(wrapper.find('.formkit-repeater-drop-target').exists()).toBe(false))

    await rows()[2]!.trigger('dragover', { dataTransfer })
    await vi.waitFor(() => expect(rows()[2]!.classes()).toContain('formkit-repeater-drop-target'))
    await rows()[2]!.trigger('drop', { dataTransfer })
    await vi.waitFor(() => expect(titles(wrapper)).toBe('BCA'))
    expect(wrapper.find('.formkit-repeater-drop-target').exists()).toBe(false)
    wrapper.unmount()
  })

  it('keeps the highlight while the pointer moves onto a child element', async () => {
    const wrapper = await mountRepeater(document.body)
    const rows = () => wrapper.findAll('.formkit-item')
    const dataTransfer = createDataTransfer()

    await rows()[0]!.trigger('dragstart', { dataTransfer })
    await rows()[1]!.trigger('dragover', { dataTransfer })
    await vi.waitFor(() => expect(rows()[1]!.classes()).toContain('formkit-repeater-drop-target'))
    const child = rows()[1]!.element.firstElementChild!
    await rows()[1]!.trigger('dragleave', { dataTransfer, relatedTarget: child })
    expect(rows()[1]!.classes()).toContain('formkit-repeater-drop-target')
    wrapper.unmount()
  })

  it('ignores a drop tagged by another repeater instance', async () => {
    const wrapper = await mountRepeater(document.body)
    const rows = () => wrapper.findAll('.formkit-item')
    const dataTransfer = createDataTransfer()

    await rows()[0]!.trigger('dragstart', { dataTransfer })
    dataTransfer.setData('application/x-formkit-repeater', 'some-other-instance:2')
    await rows()[1]!.trigger('drop', { dataTransfer })
    expect(titles(wrapper)).toBe('ABC')
    wrapper.unmount()
  })
})

describe('nuxtUIRepeater nested drag and drop', () => {
  it('does not highlight or reorder the outer row when an inner row is dragged', async () => {
    const schema = [{
      $formkit: 'nuxtUIRepeater',
      name: 'outer',
      id: 'drag-outer',
      draggable: true,
      hideMoveButtons: true,
      children: [
        { $formkit: 'nuxtUIInput', name: 'label' },
        {
          $formkit: 'nuxtUIRepeater',
          name: 'inner',
          draggable: true,
          hideMoveButtons: true,
          children: [{ $formkit: 'nuxtUIInput', name: 'name' }],
        },
      ],
    }]
    const value = {
      outer: [
        { label: 'O1', inner: [{ name: 'i1' }, { name: 'i2' }] },
        { label: 'O2', inner: [{ name: 'j1' }] },
      ],
    }
    const wrapper = await mountSuspended(FormKit, {
      attachTo: document.body,
      props: { type: 'form', modelValue: value },
      slots: { default: () => h(FormKitSchema, { schema }) },
      global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition, nuxtUIInput: nuxtUIInputDefinition } })]] },
    })
    const items = () => wrapper.findAll('.formkit-item')
    await vi.waitFor(() => expect(items().length).toBe(5))
    const [outer1, inner1, inner2, outer2] = [items()[0]!, items()[1]!, items()[2]!, items()[3]!]
    expect(outer1.element.contains(inner1.element)).toBe(true)
    const dataTransfer = createDataTransfer()

    await inner1.trigger('dragstart', { dataTransfer })
    expect(dataTransfer.getData('application/x-formkit-repeater')).toMatch(/:0$/)
    await inner2.trigger('dragover', { dataTransfer })
    await vi.waitFor(() => expect(inner2.classes()).toContain('formkit-repeater-drop-target'))
    expect(outer1.classes()).not.toContain('formkit-repeater-drop-target')
    expect(outer2.classes()).not.toContain('formkit-repeater-drop-target')

    await inner2.trigger('drop', { dataTransfer })
    const read = () => (wrapper.vm as unknown as { node: { value: { outer: Array<{ label: string, inner: Array<{ name: string }> }> } } }).node.value.outer
    await vi.waitFor(() => expect(read()[0]!.inner.map(r => r.name)).toEqual(['i2', 'i1']))
    expect(read().map(r => r.label)).toEqual(['O1', 'O2'])
    expect(wrapper.find('.formkit-repeater-drop-target').exists()).toBe(false)
    wrapper.unmount()
  })
})

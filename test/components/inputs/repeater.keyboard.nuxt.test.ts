import { describe, expect, it, vi } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'

function mountRepeater(props: Record<string, unknown> = {}, attachTo?: HTMLElement) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value: [{ title: 'A' }, { title: 'B' }, { title: 'C' }],
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    attachTo,
    props: { draggable: true, displayDragHandle: true, hideMoveButtons: true, ...props },
  })
}

const titles = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) =>
  ((wrapper.vm as unknown as { node: { value: unknown } }).node.value as Array<{ title: string }>).map(row => row.title).join('')

describe('nuxtUIRepeater drag handle keyboard reordering', () => {
  it('makes the handle focusable with button semantics', async () => {
    const wrapper = await mountRepeater({ id: 'kb-a' })
    const handle = wrapper.find('.formkit-repeater-drag-handle')
    expect(handle.attributes('tabindex')).toBe('0')
    expect(handle.attributes('role')).toBe('button')
    expect(handle.attributes('aria-label')).toBe('Drag to reorder')
    wrapper.unmount()
  })

  it('moves items with ArrowDown/ArrowUp, respects bounds and keeps focus', async () => {
    const wrapper = await mountRepeater({ id: 'kb-b' }, document.body)
    const handles = () => wrapper.findAll('.formkit-repeater-drag-handle')

    await handles()[0]!.trigger('keydown', { key: 'ArrowUp' })
    expect(titles(wrapper)).toBe('ABC')

    await handles()[0]!.trigger('keydown', { key: 'ArrowDown' })
    await vi.waitFor(() => expect(titles(wrapper)).toBe('BAC'))
    await vi.waitFor(() => expect(document.activeElement).toBe(handles()[1]!.element))

    await handles()[1]!.trigger('keydown', { key: 'ArrowUp' })
    await vi.waitFor(() => expect(titles(wrapper)).toBe('ABC'))

    await handles()[2]!.trigger('keydown', { key: 'ArrowDown' })
    expect(titles(wrapper)).toBe('ABC')
    wrapper.unmount()
  })
})

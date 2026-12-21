import { describe, expect, it, vi } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'
import { settleAndWait } from '../../support/settle'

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

  it('refocuses the handle on every consecutive ArrowUp', async () => {
    const wrapper = await mountRepeater({ id: 'kb-c' }, document.body)
    const handles = () => wrapper.findAll('.formkit-repeater-drag-handle')

    await handles()[2]!.trigger('keydown', { key: 'ArrowUp' })
    await vi.waitFor(() => expect(titles(wrapper)).toBe('ACB'))
    await vi.waitFor(() => expect(document.activeElement).toBe(handles()[1]!.element))
    await handles()[1]!.trigger('keydown', { key: 'ArrowUp' })
    await vi.waitFor(() => expect(titles(wrapper)).toBe('CAB'))
    await vi.waitFor(() => expect(document.activeElement).toBe(handles()[0]!.element))
    wrapper.unmount()
  })

  it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'])('does not reorder or swallow the key with %s held', async (modifier) => {
    const wrapper = await mountRepeater({ id: `kb-mod-${modifier}` }, document.body)
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', [modifier]: true, bubbles: true, cancelable: true })
    wrapper.findAll('.formkit-repeater-drag-handle')[0]!.element.dispatchEvent(event)
    await settleAndWait()
    expect(event.defaultPrevented).toBe(false)
    expect(titles(wrapper)).toBe('ABC')
    wrapper.unmount()
  })

  it('does nothing and leaves the tab order when the repeater is disabled', async () => {
    const wrapper = await mountRepeater({ id: 'kb-disabled', disabled: true }, document.body)
    const handle = wrapper.find('.formkit-repeater-drag-handle')
    expect(handle.attributes('tabindex')).toBe('-1')
    const event = new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
    handle.element.dispatchEvent(event)
    await settleAndWait()
    expect(event.defaultPrevented).toBe(false)
    expect(titles(wrapper)).toBe('ABC')
    wrapper.unmount()
  })

  it('announces the new position in a polite live region', async () => {
    const wrapper = await mountRepeater({ id: 'kb-live' }, document.body)
    const live = wrapper.find('[role="status"]')
    expect(live.attributes('aria-live')).toBe('polite')
    expect(live.classes()).toContain('sr-only')
    await wrapper.findAll('.formkit-repeater-drag-handle')[0]!.trigger('keydown', { key: 'ArrowDown' })
    await vi.waitFor(() => expect(wrapper.find('[role="status"]').text()).toBe('Moved to position 2 of 3'))
    wrapper.unmount()
  })

  it('uses a custom announcement template', async () => {
    const wrapper = await mountRepeater({ id: 'kb-live-custom', movedAnnouncement: 'Nr {position}/{total}' }, document.body)
    await wrapper.findAll('.formkit-repeater-drag-handle')[2]!.trigger('keydown', { key: 'ArrowUp' })
    await vi.waitFor(() => expect(wrapper.find('[role="status"]').text()).toBe('Nr 2/3'))
    wrapper.unmount()
  })

  it('describes the handle with a hidden hint and lists its key shortcuts', async () => {
    const wrapper = await mountRepeater({ id: 'kb-hint' }, document.body)
    const handle = wrapper.find('.formkit-repeater-drag-handle')
    expect(handle.attributes('aria-keyshortcuts')).toBe('ArrowUp ArrowDown')
    const hint = document.getElementById(handle.attributes('aria-describedby')!)
    expect(hint?.textContent).toBe('Use the up and down arrow keys to reorder')
    expect(hint?.classList.contains('sr-only')).toBe(true)
    wrapper.unmount()
  })

  it('prevents page scroll on Space but not Enter, and does not reorder', async () => {
    const wrapper = await mountRepeater({ id: 'kb-space' }, document.body)
    const handle = wrapper.find('.formkit-repeater-drag-handle').element
    const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true })
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })
    handle.dispatchEvent(space)
    handle.dispatchEvent(enter)
    await settleAndWait()
    expect(space.defaultPrevented).toBe(true)
    expect(enter.defaultPrevented).toBe(false)
    expect(titles(wrapper)).toBe('ABC')
    wrapper.unmount()
  })

  it('disables action buttons and drag when the repeater is disabled', async () => {
    const wrapper = await mountRepeater({ id: 'kb-dis-btn', disabled: true, hideMoveButtons: false, displayCloneButton: true, displayAddButton: true, displayDeleteButton: true }, document.body)
    const buttons = wrapper.findAll('button')
    expect(buttons.length).toBeGreaterThan(5)
    for (const button of buttons)
      expect(button.attributes('disabled')).toBeDefined()
    expect(wrapper.find('.formkit-item').attributes('draggable')).not.toBe('true')
    wrapper.unmount()
  })

  it('keeps the middle row move buttons enabled when not disabled', async () => {
    const wrapper = await mountRepeater({ id: 'kb-en-btn', hideMoveButtons: false }, document.body)
    const middle = wrapper.findAll('.formkit-item')[1]!
    expect(middle.findAll('button').every(b => b.attributes('disabled') === undefined)).toBe(true)
    expect(middle.attributes('draggable')).toBe('true')
    wrapper.unmount()
  })
})

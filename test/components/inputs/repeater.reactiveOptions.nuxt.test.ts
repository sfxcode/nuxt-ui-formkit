import { getNode } from '@formkit/core'
import { describe, expect, it, vi } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'
import { settleAndWait } from '../../support/settle'

function mountRepeater(props: Record<string, unknown> = {}, value: unknown[] = []) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value,
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    props: { insertButtonLabel: 'Add Item', alwaysDisplayInsertButton: true, displayCloneButton: true, displayAddButton: true, ...props },
  })
}

const buttons = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) => wrapper.findAll('button')
const insertButton = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) =>
  buttons(wrapper).find(button => button.text().includes('Add Item'))!
const lastValue = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) =>
  wrapper.emitted('update:modelValue')!.at(-1)![0] as Array<Record<string, unknown>>

describe('nuxtUIRepeater options changed after creation', () => {
  it('follows later maxItems / minItems changes in validation and button state', async () => {
    const wrapper = await mountRepeater({ id: 'reactive-repeater', maxItems: 5 }, [{ a: 1 }, { a: 2 }])
    const node = getNode('reactive-repeater')!
    expect(node.context!.repeaterValidation).toEqual([['length', 0, 5]])
    expect(insertButton(wrapper).attributes('disabled')).toBeUndefined()

    node.props.maxItems = 2
    await settleAndWait()
    expect(node.context!.maxItems).toBe(2)
    expect(node.context!.repeaterValidation).toEqual([['length', 0, 2]])
    expect(insertButton(wrapper).attributes('disabled')).toBeDefined()

    node.props.minItems = 1
    await settleAndWait()
    expect(node.context!.repeaterValidation).toEqual([['length', 1, 2]])

    node.props.maxItems = undefined
    await settleAndWait()
    expect(node.context!.repeaterValidation).toEqual([['length', 1, Number.POSITIVE_INFINITY]])
    wrapper.unmount()
  })

  it('follows later hideButtonGroup and listClass changes', async () => {
    const wrapper = await mountRepeater({ id: 'reactive-repeater-2' }, [{ a: 1 }])
    const node = getNode('reactive-repeater-2')!
    expect(node.context!.renderButtons).toBe(true)

    node.props.hideButtonGroup = true
    node.props.listClass = 'my-list'
    await settleAndWait()
    expect(node.context!.renderButtons).toBe(false)
    expect(node.context!.internalListClass).toBe('formkit-items my-list')
    wrapper.unmount()
  })
})

describe('nuxtUIRepeater defaults after a prop is unset', () => {
  it('falls back to the default when a prop goes from a value to undefined', async () => {
    const wrapper = await mountRepeater({ id: 'defaults-reset', displayDeleteButton: true, hideMoveButtons: true }, [{ a: 1 }])
    const node = getNode('defaults-reset')!
    const remove = () => wrapper.find('button[aria-label]:not([aria-label="Add item below"]):not([aria-label="Duplicate item"])')
    expect(remove().attributes('aria-label')).toBe('Remove item')
    expect(node.context!.buttonVariant).toBe('ghost')
    expect(node.context!.internalListClass).toBe('formkit-items flex flex-col gap-2')

    node.props.removeLabel = 'Delete row'
    node.props.buttonVariant = 'solid'
    node.props.listClass = 'grid'
    node.props.buttonGroupClass = 'custom-group'
    await vi.waitFor(() => expect(wrapper.find('button[aria-label="Delete row"]').exists()).toBe(true))
    expect(node.context!.buttonVariant).toBe('solid')
    expect(wrapper.find('.custom-group').exists()).toBe(true)

    node.props.removeLabel = undefined
    node.props.buttonVariant = undefined
    node.props.listClass = undefined
    node.props.buttonGroupClass = undefined
    await vi.waitFor(() => expect(wrapper.find('button[aria-label="Remove item"]').exists()).toBe(true))
    expect(node.context!.buttonVariant).toBe('ghost')
    expect(node.context!.internalListClass).toBe('formkit-items flex flex-col gap-2')
    expect(node.context!.buttonGroupClass).toBe('flex items-center gap-1 shrink-0')
    expect(wrapper.find('.custom-group').exists()).toBe(false)
    wrapper.unmount()
  })
})

// Mutating the list node's array in place and re-inputting the same array could make
// FormKit's `eq` shortcut skip `commit`. These pin that add/clone/move each commit.
describe('nuxtUIRepeater in-place mutations commit the outer value', () => {
  it('add, clone and move change the committed and emitted value', async () => {
    const wrapper = await mountRepeater({ id: 'commit-repeater', displayDeleteButton: true }, [{ n: 'a' }, { n: 'b' }])
    const node = getNode('commit-repeater')!
    const names = () => (node.value as Array<{ n?: string }>).map(row => row.n)
    const committed = vi.fn()
    node.on('commit', committed)
    const iconButtons = (icon: string) => buttons(wrapper).filter(button => button.find(`.iconify.i-lucide\\:${icon}`).exists())

    committed.mockClear()
    const before = names()
    await iconButtons('arrow-down').at(0)!.trigger('click')
    await vi.waitFor(() => expect(names()).not.toEqual(before))
    await vi.waitFor(() => expect(committed).toHaveBeenCalled())
    expect(lastValue(wrapper).map(row => row.n)).toEqual(names())

    committed.mockClear()
    await iconButtons('plus').at(1)!.trigger('click') // "add below" on row 0 (insert button is first)
    await vi.waitFor(() => expect(node.value).toHaveLength(3))
    await vi.waitFor(() => expect(committed).toHaveBeenCalled())
    expect(lastValue(wrapper)).toHaveLength(3)

    committed.mockClear()
    await iconButtons('copy').at(0)!.trigger('click')
    await vi.waitFor(() => expect(node.value).toHaveLength(4))
    await vi.waitFor(() => expect(committed).toHaveBeenCalled())
    expect(lastValue(wrapper)).toHaveLength(4)

    wrapper.unmount()
  })
})

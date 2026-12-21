import { describe, expect, it, vi } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'

function mountRepeater(props: Record<string, unknown> = {}) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value: [{ title: 'A' }, { title: 'B' }],
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    props: { draggable: true, displayDragHandle: true, displayDeleteButton: true, displayCloneButton: true, displayAddButton: true, ...props },
  })
}

const labels = (wrapper: Awaited<ReturnType<typeof mountRepeater>>) =>
  new Set(wrapper.findAll('[aria-label]').map(el => el.attributes('aria-label')))

describe('nuxtUIRepeater aria-labels', () => {
  it('renders English defaults', async () => {
    const wrapper = await mountRepeater({ id: 'aria-a' })
    await vi.waitFor(() => {
      const found = labels(wrapper)
      for (const l of ['Move up', 'Move down', 'Remove item', 'Duplicate item', 'Add item below', 'Drag to reorder'])
        expect(found.has(l)).toBe(true)
    })
    wrapper.unmount()
  })

  it('applies overrides', async () => {
    const wrapper = await mountRepeater({
      id: 'aria-b',
      moveUpLabel: 'Nach oben',
      moveDownLabel: 'Nach unten',
      removeLabel: 'Entfernen',
      cloneLabel: 'Duplizieren',
      addBelowLabel: 'Darunter hinzufuegen',
      dragHandleLabel: 'Ziehen',
    })
    await vi.waitFor(() => {
      const found = labels(wrapper)
      for (const l of ['Nach oben', 'Nach unten', 'Entfernen', 'Duplizieren', 'Darunter hinzufuegen', 'Ziehen'])
        expect(found.has(l)).toBe(true)
      expect(found.has('Move up')).toBe(false)
      expect(found.has('Drag to reorder')).toBe(false)
    })
    wrapper.unmount()
  })
})

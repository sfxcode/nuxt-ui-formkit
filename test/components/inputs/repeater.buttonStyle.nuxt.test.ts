import { describe, expect, it } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'

function mountRepeater(props: Record<string, unknown>) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value: [{ title: 'First' }],
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    props: { displayDeleteButton: true, ...props },
  })
}

describe('nuxtUIRepeater button style', () => {
  it('uses the ghost variant for action buttons by default', async () => {
    const wrapper = await mountRepeater({ id: 'style-a' })
    const remove = wrapper.find('button[aria-label="Remove item"]')
    expect(remove.classes()).not.toContain('bg-error')
    expect(remove.classes()).toContain('text-error')
    wrapper.unmount()
  })

  it('restores the solid variant via buttonVariant', async () => {
    const wrapper = await mountRepeater({ id: 'style-b', buttonVariant: 'solid' })
    expect(wrapper.find('button[aria-label="Remove item"]').classes()).toContain('bg-error')
    wrapper.unmount()
  })

  it('leaves the size to UButton defaults when buttonSize is unset', async () => {
    const unset = await mountRepeater({ id: 'style-c' })
    const md = await mountRepeater({ id: 'style-d', buttonSize: 'md' })
    const sizeOf = (w: typeof unset) => w.find('button[aria-label="Remove item"]').attributes('class')
    expect(sizeOf(unset)).toBe(sizeOf(md))
    // An unset size must fall through to UButton's own default (md), not a forced or literal value.
    expect(sizeOf(unset)).not.toContain('undefined')
    expect(sizeOf(unset)).toContain('text-sm gap-1.5')
    const lg = await mountRepeater({ id: 'style-e', buttonSize: 'xl' })
    expect(sizeOf(lg)).not.toBe(sizeOf(md))
    unset.unmount()
    md.unmount()
    lg.unmount()
  })
})

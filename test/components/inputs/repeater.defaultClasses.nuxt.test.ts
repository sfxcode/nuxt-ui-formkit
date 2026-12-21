import { describe, expect, it } from 'vitest'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { mountFormKit } from '../../support/mountFormKit'

const rows = [{ title: 'First' }]

function mountRepeater(props: Record<string, unknown>) {
  return mountFormKit({
    type: 'nuxtUIRepeater',
    value: rows,
    inputs: { nuxtUIRepeater: nuxtUIRepeaterDefinition },
    props: { hideMoveButtons: true, displayDeleteButton: true, ...props },
  })
}

describe('nuxtUIRepeater default classes', () => {
  it('applies layout defaults when the class props are unset', async () => {
    const wrapper = await mountRepeater({ id: 'defaults-a' })
    expect(wrapper.find('[id^="formkit-items-"]').classes()).toEqual(expect.arrayContaining(['formkit-items', 'flex', 'flex-col', 'gap-2']))
    expect(wrapper.find('[id^="formkit-item-0"]').classes()).toEqual(expect.arrayContaining(['formkit-item', 'flex', 'items-start', 'gap-2']))
    const group = wrapper.find('[id^="formkit-item-0"] > div:last-child')
    expect(group.classes()).toEqual(expect.arrayContaining(['flex', 'items-center', 'gap-1', 'shrink-0']))
    wrapper.unmount()
  })

  it('replaces (does not append to) the defaults when props are set', async () => {
    const wrapper = await mountRepeater({ id: 'defaults-b', listClass: 'grid', listItemClass: 'block', buttonGroupClass: 'custom-group', buttonGroupItemClass: 'custom-btn' })
    expect(wrapper.find('[id^="formkit-items-"]').classes()).not.toContain('flex')
    expect(wrapper.find('[id^="formkit-item-0"]').classes()).not.toContain('items-start')
    expect(wrapper.find('.custom-group').classes()).not.toContain('shrink-0')
    expect(wrapper.find('.custom-group > button').classes()).toContain('custom-btn')
    wrapper.unmount()
  })
})

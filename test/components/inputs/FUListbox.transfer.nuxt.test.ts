import type { FormKitNode } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { toRaw } from 'vue'
import { nuxtUIListboxDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settleAndWait } from '../../support/settle'

// jsdom lacks scrollIntoView, which Reka's listbox calls on highlight
Element.prototype.scrollIntoView ||= () => {}

let activeWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  activeWrapper?.unmount()
  activeWrapper = undefined
})

const options = [
  { label: 'A', value: 'a' },
  { label: 'B', value: 'b' },
  { label: 'C', value: 'c' },
]

async function mountTransfer(extra: Record<string, unknown> = {}) {
  const wrapper = await mountSuspended(FormKit, {
    props: { type: 'nuxtUIListbox', modelValue: [], options, displayMode: 'transfer', ...extra },
    attachTo: document.body,
    global: {
      plugins: [[plugin, defaultConfig({ inputs: { nuxtUIListbox: nuxtUIListboxDefinition } })]],
    },
  })
  activeWrapper = wrapper
  await settleAndWait()
  const node = (wrapper.vm.$.exposed as unknown as { node: FormKitNode }).node
  const [source, , target] = wrapper.find('.flex.items-stretch.gap-4.w-full').element.children as unknown as HTMLElement[]
  return { wrapper, node, source: source!, target: target! }
}

const labels = (el: HTMLElement) => Array.from(el.querySelectorAll('[role="option"]')).map(e => e.textContent?.trim())

describe('FUListbox transfer mode', () => {
  it('syncs the target pane when the value changes from outside', async () => {
    const { node, source, target } = await mountTransfer()
    expect(labels(target)).toEqual([])

    node.input([options[1]], false)
    await vi.waitFor(() => {
      expect(labels(target)).toEqual(['B'])
      expect(labels(source)).toEqual(['A', 'C'])
    })

    node.input([], false)
    await vi.waitFor(() => expect(labels(target)).toEqual([]))
  })

  it('does not overwrite an outside value on the next move', async () => {
    const { wrapper, node, target } = await mountTransfer()
    node.input([options[1]], false)
    await vi.waitFor(() => expect(labels(target)).toEqual(['B']))

    const srcOption = wrapper.findAll('[role="option"]').find(o => o.text().trim() === 'A')!
    await srcOption.trigger('click')
    await wrapper.find('[aria-label="Move selected to target"]').trigger('click')
    await vi.waitFor(() => {
      const value = toRaw(node.value) as Array<{ value: string }>
      expect(value.map(v => v.value)).toEqual(['b', 'a'])
    })
  })

  it('moves whole items with valueKey set (selections are items, not keys)', async () => {
    const { wrapper, node, source, target } = await mountTransfer({ valueKey: 'value' })

    const srcOption = Array.from(source.querySelectorAll('[role="option"]')).find(o => o.textContent?.trim() === 'A') as HTMLElement
    srcOption.click()
    await settleAndWait()
    await wrapper.find('[aria-label="Move selected to target"]').trigger('click')

    await vi.waitFor(() => {
      expect(labels(target)).toEqual(['A'])
      expect(labels(source)).toEqual(['B', 'C'])
    })
    await vi.waitFor(() => expect(toRaw(node.value)).toEqual([options[0]]))

    const tgtOption = target.querySelector('[role="option"]') as HTMLElement
    tgtOption.click()
    await settleAndWait()
    await wrapper.find('[aria-label="Move selected to source"]').trigger('click')
    await vi.waitFor(() => {
      expect(labels(target)).toEqual([])
      expect(labels(source)).toEqual(['A', 'B', 'C'])
    })
  })
})

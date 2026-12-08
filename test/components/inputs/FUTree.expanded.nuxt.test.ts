import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { nuxtUITreeDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settleAndWait } from '../../support/settle'

let activeWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  activeWrapper?.unmount()
  activeWrapper = undefined
})

const treeItems = [
  { label: 'Fruits', value: 'fruits', children: [{ label: 'Apple', value: 'apple' }] },
]

async function mountTree(extraProps: Record<string, unknown>) {
  activeWrapper = await mountSuspended(FormKit, {
    props: {
      type: 'nuxtUITree',
      options: treeItems as unknown as string[],
      ...extraProps,
    },
    attachTo: document.body,
    global: {
      plugins: [[plugin, defaultConfig({ inputs: { nuxtUITree: nuxtUITreeDefinition } })]],
    },
  })
  await settleAndWait()
  return activeWrapper
}

// UTree keys items by `label` unless `getKey` is given, so `defaultExpanded`
// entries are matched against labels, not `value`s.
describe('FUTree defaultExpanded key matching', () => {
  it('expands a parent when defaultExpanded holds its label', async () => {
    const wrapper = await mountTree({ defaultExpanded: ['Fruits'] })
    expect(wrapper.text()).toContain('Apple')
  })

  it('does not expand a parent when defaultExpanded holds its value and no getKey is set', async () => {
    const wrapper = await mountTree({ defaultExpanded: ['fruits'] })
    expect(wrapper.text()).not.toContain('Apple')
  })

  it('expands a parent by item value when getKey is provided', async () => {
    const wrapper = await mountTree({
      defaultExpanded: ['fruits'],
      getKey: (item: { value: string }) => item.value,
    })
    expect(wrapper.text()).toContain('Apple')
  })
})

import { createMultiStepPlugin } from '@formkit/addons'
import { getNode } from '@formkit/core'
import { FormKit, FormKitSchema, defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIMultiStepDefinition, nuxtUIStepDefinition } from '../../../src/runtime/formkit/definitions/multiStep'
import { settleAndWait } from '../../support/settle'

const schema = [
  {
    $formkit: 'nuxtUIMultiStep',
    name: 'wizard',
    id: 'wizard-unmount',
    children: [
      { $formkit: 'nuxtUIStep', name: 'stepOne', label: 'Step One', children: [{ $formkit: 'nuxtUIInput', name: 'a', label: 'A' }] },
      { $formkit: 'nuxtUIStep', name: 'stepTwo', label: 'Step Two', children: [{ $formkit: 'nuxtUIInput', name: 'b', label: 'B' }] },
    ],
  },
]

describe('multi-step created-hook effects', () => {
  it('stop recomputing tab items once the component unmounts', async () => {
    const wrapper = await mountSuspended(FormKit, {
      props: { type: 'form' },
      slots: { default: () => h(FormKitSchema, { schema }) },
      global: {
        plugins: [[plugin, defaultConfig({
          inputs: { nuxtUIMultiStep: nuxtUIMultiStepDefinition, nuxtUIStep: nuxtUIStepDefinition, nuxtUIInput: nuxtUIInputDefinition },
          plugins: [createMultiStepPlugin()] as never,
        })]],
      },
    })
    await settleAndWait()
    const node = getNode('wizard-unmount')!
    const context = node.context!
    expect((context.tabItems as unknown[]).length).toBe(2)

    wrapper.unmount()
    await settleAndWait()

    // A live effect would rebuild `tabItems` as a new array when the active step changes.
    const before = context.tabItems
    node.props.activeStep = 'stepTwo'
    await settleAndWait()
    expect(context.tabItems).toBe(before)
  })
})

import { createMultiStepPlugin } from '@formkit/addons'
import { getNode } from '@formkit/core'
import { FormKit, FormKitSchema, defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { h } from 'vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIMultiStepDefinition, nuxtUIStepDefinition } from '../../../src/runtime/formkit/definitions/multiStep'
import { settleAndWait } from '../../support/settle'

// Regression: `ui: '$ui'` resolved to FormKit's own context.ui message store
// ({ next, prev }), so the consumer's `ui` prop never reached Nuxt UI.
const schema = [{
  $formkit: 'nuxtUIMultiStep',
  name: 'wizard',
  id: 'ui-wizard',
  stepper: true,
  ui: { root: 'consumer-root' },
  children: [
    { $formkit: 'nuxtUIStep', name: 'one', id: 'ui-step-one', label: 'One', ui: { base: 'consumer-btn' }, children: [] },
    { $formkit: 'nuxtUIStep', name: 'two', label: 'Two', children: [] },
  ],
}]

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

describe('nuxtUIMultiStep ui prop', () => {
  it('passes the consumer ui to Nuxt UI components and never the message store', async () => {
    active = await mountSuspended(FormKit, {
      props: { type: 'form' },
      slots: { default: () => h(FormKitSchema, { schema }) },
      attachTo: document.body,
      global: {
        plugins: [[plugin, defaultConfig({
          inputs: { nuxtUIMultiStep: nuxtUIMultiStepDefinition, nuxtUIStep: nuxtUIStepDefinition, nuxtUIInput: nuxtUIInputDefinition },
          plugins: [createMultiStepPlugin()] as never,
        })]],
      },
    })
    await settleAndWait()

    const wizard = getNode('ui-wizard')!
    expect(wizard.context!.themeUi).toEqual({ root: 'consumer-root' })
    expect(wizard.context!.themeUi).not.toHaveProperty('next')
    expect(active.find('.consumer-root').exists()).toBe(true)

    const step = getNode('ui-step-one')!
    expect(step.context!.themeUi).toEqual({ base: 'consumer-btn' })
    expect(step.context!.themeUi).not.toHaveProperty('next')

    wizard.props.ui = { root: 'changed-root' }
    await settleAndWait()
    expect(wizard.context!.themeUi).toEqual({ root: 'changed-root' })
    expect(active.find('.changed-root').exists()).toBe(true)
  })
})

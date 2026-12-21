import { createMultiStepPlugin } from '@formkit/addons'
import { getNode } from '@formkit/core'
import { FormKit, FormKitSchema, defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIMultiStepDefinition, nuxtUIStepDefinition } from '../../../src/runtime/formkit/definitions/multiStep'
import { settleAndWait } from '../../support/settle'

// Regression: the step read its parent's `allowIncomplete` / its own `stepActionsClass`
// once at creation, so later prop changes never reached the Next button state.
const schema = [{
  $formkit: 'nuxtUIMultiStep',
  name: 'wizard',
  id: 'ro-wizard',
  children: [
    {
      $formkit: 'nuxtUIStep',
      name: 'one',
      id: 'ro-step-one',
      label: 'One',
      children: [{ $formkit: 'nuxtUIInput', name: 'req', validation: 'required' }],
    },
    { $formkit: 'nuxtUIStep', name: 'two', label: 'Two', children: [] },
  ],
}]

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

describe('nuxtUIMultiStep options changed after creation', () => {
  it('follows later allowIncomplete and stepActionsClass changes', async () => {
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

    const wizard = getNode('ro-wizard')!
    const step = getNode('ro-step-one')!
    await vi.waitFor(() => expect(step.context!.isValid).toBe(false))
    expect(step.context!.nextDisabled).toBe(false)

    wizard.props.allowIncomplete = false
    await vi.waitFor(() => expect(step.context!.nextDisabled).toBe(true))

    wizard.props.allowIncomplete = true
    await vi.waitFor(() => expect(step.context!.nextDisabled).toBe(false))

    step.props.stepActionsClass = 'my-actions'
    await settleAndWait()
    expect(step.context!.internalStepActionsClass).toBe('formkit-step-actions my-actions')
  })
})

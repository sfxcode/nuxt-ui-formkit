import { createMultiStepPlugin } from '@formkit/addons'
import { getNode } from '@formkit/core'
import { FormKit, FormKitSchema, defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DOMWrapper } from '@vue/test-utils'
import { h } from 'vue'
import { nuxtUIInputDefinition } from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIMultiStepDefinition, nuxtUIStepDefinition } from '../../../src/runtime/formkit/definitions/multiStep'
import { settleAndWait } from '../../support/settle'

// Plan 22, phase 7: `stepper: true` renders `UStepper` instead of `UTabs`,
// with the same navigation and validation gating.
const schema = [{
  $formkit: 'nuxtUIMultiStep',
  name: 'wizard',
  id: 'stepper-wizard',
  stepper: true,
  allowIncomplete: false,
  children: [
    { $formkit: 'nuxtUIStep', name: 'one', label: 'Step One', children: [{ $formkit: 'nuxtUIInput', name: 'firstName', label: 'First Name', validation: 'required' }] },
    { $formkit: 'nuxtUIStep', name: 'two', label: 'Step Two', children: [{ $formkit: 'nuxtUIInput', name: 'lastName', label: 'Last Name' }] },
  ],
}]

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

async function mountStepper() {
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
  return active
}

const steps = (wrapper: NonNullable<typeof active>) => wrapper.findAll('[data-slot="item"]')
const activeStep = () => getNode('stepper-wizard')!.props.activeStep
// Reka's StepperTrigger reacts to a left-button mousedown, not a click.
const press = (trigger: ReturnType<NonNullable<typeof active>['find']>) => trigger.trigger('mousedown', { button: 0 })

describe('nuxtUIMultiStep stepper mode', () => {
  it('renders one numbered step per step and no tabs', async () => {
    const wrapper = await mountStepper()
    expect(wrapper.find('[role="tablist"]').exists()).toBe(false)
    expect(steps(wrapper).map((step: DOMWrapper<Element>) => step.find('[data-slot="title"]').text())).toEqual(['Step One', 'Step Two'])
  })

  it('blocks the next step while the current one is invalid, and allows it once fixed', async () => {
    const wrapper = await mountStepper()
    const secondTrigger = () => steps(wrapper)[1]!.find('[data-slot="trigger"]')
    expect(secondTrigger().attributes('disabled')).toBeDefined()

    await wrapper.find('input').setValue('Ada')
    await vi.waitFor(() => expect(secondTrigger().attributes('disabled')).toBeUndefined())
    await press(secondTrigger())
    await vi.waitFor(() => expect(activeStep()).toBe('two'))
  })

  it('marks a visited valid step with the valid icon', async () => {
    const wrapper = await mountStepper()
    await wrapper.find('input').setValue('Ada')
    await vi.waitFor(() => expect(steps(wrapper)[1]!.find('[data-slot="trigger"]').attributes('disabled')).toBeUndefined())
    await press(steps(wrapper)[1]!.find('[data-slot="trigger"]'))
    await vi.waitFor(() => expect(steps(wrapper)[0]!.find('.iconify.i-lucide\\:check').exists()).toBe(true))
  })
})

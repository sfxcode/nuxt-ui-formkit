import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { nuxtUIOutputProgressGroupDefinition } from '../../../src/runtime/formkit/definitions/output'
import { settle } from '../../support/settle'

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIOutputProgressGroup: nuxtUIOutputProgressGroupDefinition } })]] as never }

async function mountGroup(props: Record<string, unknown>) {
  active = await mountSuspended(FormKit, { props: { type: 'nuxtUIOutputProgressGroup', id: 'progress-group', ...props }, global })
  await settle()
  return active
}

describe('FUOutputProgressGroup (plan 22)', () => {
  it('renders one segment per item and forwards ui.root / ui.progressGroup', async () => {
    const wrapper = await mountGroup({
      modelValue: [{ label: 'Docs', value: 30, color: 'primary' }, { label: 'Images', value: 20, color: 'success' }],
      status: true,
      ui: { root: 'my-distinctive-root-class', progressGroup: { root: 'my-distinctive-group-class' } },
    })
    expect(wrapper.find('#progress-group').classes()).toContain('my-distinctive-root-class')
    expect(wrapper.find('.my-distinctive-group-class').exists()).toBe(true)
    expect(wrapper.text()).toContain('Docs')
    expect(wrapper.text()).toContain('Images')
  })

  it('turns a label-to-value record into items', async () => {
    const wrapper = await mountGroup({ modelValue: { Docs: 30, Images: 20 }, status: true })
    expect(wrapper.text()).toContain('Docs')
    expect(wrapper.text()).toContain('Images')
  })

  it('renders nothing broken for an empty value', async () => {
    const wrapper = await mountGroup({ modelValue: undefined })
    expect(wrapper.find('#progress-group').exists()).toBe(true)
  })
})

import { getNode } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nuxtUIOutputListDefinition, nuxtUIOutputTextDefinition } from '../../../src/runtime/formkit/definitions/output'
import { settle } from '../../support/settle'

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
  vi.restoreAllMocks()
})

const global = {
  plugins: [[plugin, defaultConfig({ inputs: { nuxtUIOutputText: nuxtUIOutputTextDefinition, nuxtUIOutputList: nuxtUIOutputListDefinition } })]] as never,
}

async function mountOutput(props: Record<string, unknown>) {
  active = await mountSuspended(FormKit, { props, global })
  await settle()
  return active
}

describe('nuxtUIOutputText convertValue', () => {
  it('maps the value before it is shown', async () => {
    const wrapper = await mountOutput({ type: 'nuxtUIOutputText', modelValue: 'hello', convertValue: (v: string) => v.toUpperCase() })
    expect(wrapper.text()).toBe('HELLO')
  })

  it('runs before outputType, so a link uses the converted text', async () => {
    const wrapper = await mountOutput({
      type: 'nuxtUIOutputText',
      outputType: 'email',
      modelValue: 'Tom',
      convertValue: (v: string) => `${v.toLowerCase()}@example.com`,
    })
    expect(wrapper.find('a').attributes('href')).toBe('mailto:tom@example.com')
  })

  it('is not called for an empty value', async () => {
    const convert = vi.fn((v: string) => `[${v}]`)
    const wrapper = await mountOutput({ type: 'nuxtUIOutputText', modelValue: '', convertValue: convert })
    expect(convert).not.toHaveBeenCalled()
    expect(wrapper.text()).toBe('')
  })

  it('shows the unconverted value, and logs, when the converter throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = await mountOutput({
      type: 'nuxtUIOutputText',
      modelValue: 'plain',
      convertValue: () => {
        throw new Error('boom')
      },
    })
    expect(wrapper.text()).toBe('plain')
    expect(error).toHaveBeenCalledWith(expect.stringContaining('[nuxt-ui-formkit] convertValue threw'), expect.any(Error))
  })
})

describe('nuxtUIOutputList convertValue', () => {
  it('maps the whole list before it is shown', async () => {
    const wrapper = await mountOutput({
      type: 'nuxtUIOutputList',
      listType: 'comma',
      modelValue: ['b', 'a', 'c'],
      convertValue: (values: string[]) => values.sort().map(v => `${v}${v.length}`),
    })
    expect(wrapper.text()).toBe('a1, b1, c1')
  })

  it('hands the converter a copy, so sorting does not change the form value', async () => {
    const value = ['b', 'a']
    await mountOutput({ type: 'nuxtUIOutputList', id: 'list-copy', modelValue: value, convertValue: (values: string[]) => values.sort() })
    expect(getNode('list-copy')!.value).toEqual(['b', 'a'])
    expect(value).toEqual(['b', 'a'])
  })

  it('can filter the list, in badge mode too', async () => {
    const wrapper = await mountOutput({
      type: 'nuxtUIOutputList',
      listType: 'badge',
      modelValue: ['keep', 'drop', 'keep2'],
      convertValue: (values: string[]) => values.filter(v => v.startsWith('keep')),
    })
    expect(wrapper.findAll('[data-slot="base"]').map((badge: { text: () => string }) => badge.text())).toEqual(['keep', 'keep2'])
  })

  it('shows the unconverted list when the converter throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const wrapper = await mountOutput({
      type: 'nuxtUIOutputList',
      listType: 'comma',
      modelValue: ['x', 'y'],
      convertValue: () => {
        throw new Error('boom')
      },
    })
    expect(wrapper.text()).toBe('x, y')
  })
})

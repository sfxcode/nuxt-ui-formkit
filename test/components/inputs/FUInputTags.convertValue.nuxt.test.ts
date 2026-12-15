import { getNode } from '@formkit/core'
import { defaultConfig, FormKit, FormKitSchema, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nuxtUIInputTagsDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settle } from '../../support/settle'

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

// `convertValue` (as in formkit-primevue) maps each typed tag before it is
// added; Nuxt UI's UInputTags provides it, the input just forwards it.
describe('nuxtUIInputTags convertValue', () => {
  it('maps a typed tag before it is added to the value', async () => {
    active = await mountSuspended(FormKit, {
      props: {
        type: 'nuxtUIInputTags',
        id: 'tags-convert',
        modelValue: [],
        convertValue: (value: string) => value.trim().toUpperCase(),
      },
      attachTo: document.body,
      global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInputTags: nuxtUIInputTagsDefinition } })]] },
    })
    await settle()
    const input = active.find('input')
    await input.setValue(' abc ')
    await input.trigger('keydown.enter')
    await settle()
    // Reka adds the tag after a nextTick, so wait for it instead of sleeping.
    await vi.waitFor(() => expect(getNode('tags-convert')!.value).toEqual(['ABC']))
  })

  it('accepts the function from schema data via a $ reference', async () => {
    active = await mountSuspended(FormKitSchema, {
      props: {
        schema: [{ $formkit: 'nuxtUIInputTags', id: 'tags-convert-schema', name: 'tags', convertValue: '$normalize' }],
        data: { normalize: (value: string) => value.trim().toLowerCase() },
      },
      attachTo: document.body,
      global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInputTags: nuxtUIInputTagsDefinition } })]] },
    })
    await settle()
    const input = active.find('input')
    await input.setValue(' ABC ')
    await input.trigger('keydown.enter')
    await vi.waitFor(() => expect(getNode('tags-convert-schema')!.value).toEqual(['abc']))
  })
})

import { defaultConfig, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { flushPromises } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { reactive } from 'vue'
import FUDataView from '../../src/runtime/components/FUDataView.vue'
import { nuxtUIInputDefinition } from '../../src/runtime/formkit/definitions/input'

describe('fUDataView', () => {
  it('does not add a slots key to the caller\'s data object', async () => {
    const data = reactive<Record<string, unknown>>({ name: 'Tom' })
    await mountSuspended(FUDataView, {
      props: { data, schema: [{ $formkit: 'nuxtUIInput', name: 'name' }] },
      global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInput: nuxtUIInputDefinition } })]] },
    })
    await flushPromises()
    expect('slots' in data).toBe(false)
  })
})

import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h, ref } from 'vue'
import { de, en, fr } from '@nuxt/ui/locale'
import { FormKit } from '@formkit/vue'
import { UApp } from '#components'
import FUDataEdit from '../src/runtime/components/FUDataEdit.vue'

// The strings the module renders itself follow the locale of the surrounding UApp (en/de/fr built in).
const locale = ref<unknown>(en)

const Harness = defineComponent({
  setup() {
    return () => h(UApp, { locale: locale.value as never }, () => [
      h(FUDataEdit as never, { data: {}, showReset: true, schema: [{ $formkit: 'text', name: 'a' }] }),
      h(FormKit as never, { type: 'nuxtUIRepeater', name: 'rows', value: [] }, () => h(FormKit as never, { type: 'nuxtUIInput', name: 'n' })),
      h(FormKit as never, { type: 'nuxtUIOutputBoolean', name: 'b', value: true }),
    ])
  },
})

afterEach(() => {
  locale.value = en
})

describe('framework strings follow the Nuxt UI locale', () => {
  it('translates buttons, the repeater and boolean output, and reacts to a switch', async () => {
    const wrapper = await mountSuspended(Harness)
    const text = () => wrapper.text()
    await vi.waitFor(() => {
      expect(text()).toContain('Save')
      expect(text()).toContain('Reset')
      expect(text()).toContain('Add Item')
      expect(text()).toContain('Yes')
    })

    locale.value = de
    await vi.waitFor(() => {
      expect(text()).toContain('Speichern')
      expect(text()).toContain('Zurücksetzen')
      expect(text()).toContain('Eintrag hinzufügen')
      expect(text()).toContain('Ja')
    })

    locale.value = fr
    await vi.waitFor(() => {
      expect(text()).toContain('Enregistrer')
      expect(text()).toContain('Ajouter un élément')
      expect(text()).toContain('Oui')
    })
  })
})

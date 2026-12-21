import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { defineComponent, h, ref } from 'vue'
import { FormKit } from '@formkit/vue'
import { UApp } from '#components'
import { de, en, fr } from '@nuxt/ui/locale'

// Real mount in the playground app (autoRegister + localeSync on, `locales` en/de/fr, no explicit `locale`):
// switching the locale of the surrounding UApp must change a visible validation message.
const locale = ref<unknown>(en)

const Harness = defineComponent({
  setup() {
    return () => h(UApp, { locale: locale.value as never }, () =>
      h('div', {}, [
        h('div', { id: 'f' }, [
          h(FormKit as never, { type: 'nuxtUIInput', name: 'who', label: 'Who', validation: 'required', validationVisibility: 'live' }),
        ]),
      ]))
  },
})

const text = (wrapper: { text: () => string }) => wrapper.text()

afterEach(() => {
  locale.value = en
})

describe('locale sync', () => {
  it('shows the validation message in the language of the surrounding UApp', async () => {
    const wrapper = await mountSuspended(Harness)
    await vi.waitFor(() => expect(text(wrapper)).toContain('Who is required'))

    locale.value = de
    await vi.waitFor(() => expect(text(wrapper)).toContain('Who ist erforderlich'))

    locale.value = fr
    await vi.waitFor(() => expect(text(wrapper)).toContain('Who est requis'))
  })
})

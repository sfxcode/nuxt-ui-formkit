import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import { nuxtUIOutputAvatarDefinition } from '../../../src/runtime/formkit/definitions/output'
import { settle } from '../../support/settle'

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIOutputAvatar: nuxtUIOutputAvatarDefinition } })]] as never }

async function mountAvatar(props: Record<string, unknown>) {
  active = await mountSuspended(FormKit, { props: { type: 'nuxtUIOutputAvatar', id: 'avatar', ...props }, global })
  await settle()
  return active
}

describe('FUOutputAvatar (plan 22)', () => {
  it('renders the image from a URL value and forwards ui.root / ui.avatar', async () => {
    const wrapper = await mountAvatar({
      modelValue: 'https://example.com/ada.png',
      alt: 'Ada',
      ui: { root: 'my-distinctive-root-class', avatar: { root: 'my-distinctive-avatar-class' } },
    })
    expect(wrapper.find('img').attributes('src')).toBe('https://example.com/ada.png')
    expect(wrapper.find('#avatar').classes()).toContain('my-distinctive-root-class')
    expect(wrapper.find('.my-distinctive-avatar-class').exists()).toBe(true)
  })

  it('takes src/alt/text from an object value and falls back to its text', async () => {
    const wrapper = await mountAvatar({ modelValue: { text: 'AL', alt: 'Ada Lovelace' } })
    expect(wrapper.find('img').exists()).toBe(false)
    expect(wrapper.text()).toContain('AL')
  })

  it('does not render an unsafe src scheme', async () => {
    for (const src of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', 'java\tscript:alert(1)']) {
      const wrapper = await mountAvatar({ modelValue: src, icon: 'i-lucide-user' })
      expect(wrapper.find('img').exists(), src).toBe(false)
      expect(wrapper.html()).not.toContain('alert(1)')
      active?.unmount()
      active = undefined
    }
  })
})

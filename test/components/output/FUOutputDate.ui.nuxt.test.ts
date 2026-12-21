import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { CalendarDate } from '@internationalized/date'
import { afterEach, describe, expect, it } from 'vitest'
import { nuxtUIOutputDateDefinition } from '../../../src/runtime/formkit/definitions/output'
import { settle } from '../../support/settle'

let activeWrapper: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  activeWrapper?.unmount()
  activeWrapper = undefined
})

describe('FUOutputDate ui prop', () => {
  it('merges ui.root into the rendered container, alongside color-derived classes', async () => {
    const wrapper = await mountSuspended(FormKit, {
      props: {
        type: 'nuxtUIOutputDate',
        id: 'output-date-ui-test',
        modelValue: '2024-01-15',
        color: 'warning',
        ui: { root: 'my-distinctive-root-class' },
      },
      global: {
        plugins: [[plugin, defaultConfig({ inputs: { nuxtUIOutputDate: nuxtUIOutputDateDefinition } })]],
      },
    })
    activeWrapper = wrapper
    await settle()

    const container = wrapper.find('#output-date-ui-test')
    expect(container.exists()).toBe(true)
    expect(container.classes()).toContain('my-distinctive-root-class')
    expect(container.classes()).toContain('text-warning')
  })
})

describe('FUOutputDate time zone handling', () => {
  const originalTZ = process.env.TZ
  afterEach(() => {
    if (originalTZ === undefined) delete process.env.TZ
    else process.env.TZ = originalTZ
  })

  async function renderText(modelValue: unknown, tz?: string) {
    // Switching TZ makes Intl reject IANA zones like Europe/Berlin in this environment, so only date-only cases set it.
    if (tz) process.env.TZ = tz
    const wrapper = await mountSuspended(FormKit, {
      props: { type: 'nuxtUIOutputDate', id: 'output-date-tz-test', modelValue, locale: 'en-US', dateStyle: 'medium' },
      global: {
        plugins: [[plugin, defaultConfig({ inputs: { nuxtUIOutputDate: nuxtUIOutputDateDefinition } })]],
      },
    })
    activeWrapper = wrapper
    await settle()
    return wrapper.find('#output-date-tz-test').text()
  }

  it('keeps a date-only iso string on its calendar day west of UTC', async () => {
    expect(await renderText('2024-01-15', 'America/New_York')).toContain('Jan 15, 2024')
  })

  it('keeps a CalendarDate on its calendar day west of UTC', async () => {
    expect(await renderText(new CalendarDate(2024, 1, 15), 'America/New_York')).toContain('Jan 15, 2024')
  })

  it('parses a ZonedDateTime iso string instead of falling back to raw text', async () => {
    const text = await renderText('2026-12-21T16:55:45+01:00[Europe/Berlin]')
    expect(text).toMatch(/Dec 2[12], 2026/)
    expect(text).not.toContain('Europe/Berlin')
  })
})

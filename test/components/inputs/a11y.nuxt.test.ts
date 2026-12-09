import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FUDataEdit from '../../../src/runtime/components/FUDataEdit.vue'
import {
  nuxtUIColorPickerDefinition,
  nuxtUIInputDefinition,
  nuxtUIListboxDefinition,
} from '../../../src/runtime/formkit/definitions/input'
import { nuxtUIRepeaterDefinition } from '../../../src/runtime/formkit/definitions/repeater'
import { formatViolations, runAxe } from '../../support/axe'
import { settleAndWait } from '../../support/settle'

// jsdom has no ResizeObserver; reka-ui's slider parts read their size via one.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)

const inputs = {
  nuxtUIInput: nuxtUIInputDefinition,
  nuxtUIListbox: nuxtUIListboxDefinition,
  nuxtUIColorPicker: nuxtUIColorPickerDefinition,
  nuxtUIRepeater: nuxtUIRepeaterDefinition,
}
const global = { plugins: [[plugin, defaultConfig({ inputs })]] as never }

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
})

const options = [
  { label: 'A', value: 'a' },
  { label: 'B', value: 'b' },
  { label: 'C', value: 'c' },
]

async function expectNoViolations(wrapper: Awaited<ReturnType<typeof mountSuspended>>) {
  active = wrapper
  await settleAndWait()
  const violations = await runAxe(wrapper)
  expect(violations, formatViolations(violations)).toEqual([])
}

describe('a11y (axe)', () => {
  it('FUListbox, single mode', async () => {
    await expectNoViolations(await mountSuspended(FormKit, {
      props: { type: 'nuxtUIListbox', label: 'Choice', name: 'choice', options },
      attachTo: document.body,
      global,
    }))
  })

  it('FUListbox, transfer mode', async () => {
    await expectNoViolations(await mountSuspended(FormKit, {
      props: {
        type: 'nuxtUIListbox',
        label: 'Transfer',
        name: 'transfer',
        modelValue: [{ label: 'A', value: 'a' }],
        options,
        displayMode: 'transfer',
      },
      attachTo: document.body,
      global,
    }))
  })

  it('FUColorPicker', async () => {
    await expectNoViolations(await mountSuspended(FormKit, {
      props: { type: 'nuxtUIColorPicker', label: 'Colour', name: 'colour' },
      attachTo: document.body,
      global,
    }))
  })

  it('nuxtUIRepeater buttons', async () => {
    await expectNoViolations(await mountSuspended(FormKit, {
      props: {
        type: 'nuxtUIRepeater',
        label: 'Rows',
        name: 'rows',
        modelValue: [{ label: 'first' }, { label: 'second' }],
        children: [{ $formkit: 'nuxtUIInput', name: 'label', label: 'Label' }],
      },
      attachTo: document.body,
      global,
    }))
  })

  it('FUDataEdit Save/Reset buttons', async () => {
    await expectNoViolations(await mountSuspended(FUDataEdit, {
      props: {
        id: 'a11y-data-edit',
        schema: [{ $formkit: 'nuxtUIInput', name: 'title', label: 'Title' }],
        modelValue: { title: 'T' },
        showReset: true,
      },
      attachTo: document.body,
      global,
    }))
  })
})

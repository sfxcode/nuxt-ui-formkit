import { getNode } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { nuxtUIInputMenuDefinition, nuxtUIListboxDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settle } from '../../support/settle'

beforeAll(() => {
  if (!Element.prototype.scrollIntoView)
    Element.prototype.scrollIntoView = () => {}
})

let active: Awaited<ReturnType<typeof mountSuspended>> | undefined
afterEach(() => {
  active?.unmount()
  active = undefined
  document.body.innerHTML = ''
})

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIListbox: nuxtUIListboxDefinition, nuxtUIInputMenu: nuxtUIInputMenuDefinition } })]] as never }

function optionLabels() {
  return [...document.body.querySelectorAll('[role="option"]')].map(option => option.textContent?.trim())
}

describe('plain-string options', () => {
  it('nuxtUIListbox lists them and stores the picked string', async () => {
    active = await mountSuspended(FormKit, { props: { type: 'nuxtUIListbox', id: 'fruit-list', options: ['Apple', 'Banana'] }, attachTo: document.body, global })
    await settle()
    expect(optionLabels()).toEqual(['Apple', 'Banana'])
    ;(document.body.querySelectorAll('[role="option"]')[1] as HTMLElement).click()
    await vi.waitFor(() => expect(getNode('fruit-list')!.value).toBe('Banana'))
  })

  it('nuxtUIInputMenu lists them and stores the picked string', async () => {
    active = await mountSuspended(FormKit, { props: { type: 'nuxtUIInputMenu', id: 'fruit-menu', options: ['Apple', 'Banana'] }, attachTo: document.body, global })
    await settle()
    await active.find('input').trigger('click')
    await active.find('input').trigger('focus')
    await settle()
    if (!optionLabels().length) {
      await active.find('[data-slot="trailing"], button').trigger('click')
      await settle()
    }
    expect(optionLabels()).toEqual(['Apple', 'Banana'])
    ;(document.body.querySelectorAll('[role="option"]')[1] as HTMLElement).click()
    await vi.waitFor(() => expect(getNode('fruit-menu')!.value).toBe('Banana'))
  })

  it('nuxtUIListbox in transfer mode lists them by label', async () => {
    active = await mountSuspended(FormKit, { props: { type: 'nuxtUIListbox', displayMode: 'transfer', options: ['Apple', 'Banana'] }, attachTo: document.body, global })
    await settle()
    expect(optionLabels()).toEqual(['Apple', 'Banana'])
  })

  it('nuxtUIListbox with object options still binds the whole item without valueKey', async () => {
    const options = [{ label: 'Apple', value: 'a' }, { label: 'Banana', value: 'b' }]
    active = await mountSuspended(FormKit, { props: { type: 'nuxtUIListbox', id: 'object-list', options }, attachTo: document.body, global })
    await settle()
    ;(document.body.querySelectorAll('[role="option"]')[1] as HTMLElement).click()
    await vi.waitFor(() => expect(getNode('object-list')!.value).toEqual(options[1]))
  })
})

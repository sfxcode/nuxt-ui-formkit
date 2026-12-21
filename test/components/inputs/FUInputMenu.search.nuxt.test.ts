import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { nuxtUIInputMenuDefinition } from '../../../src/runtime/formkit/definitions/input'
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

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInputMenu: nuxtUIInputMenuDefinition } })]] as never }

async function typeInSearch(term: string) {
  const search = document.body.querySelector<HTMLInputElement>('input')
  expect(search, 'search input rendered').toBeTruthy()
  // One key at a time, on top of what the box shows by then - as a user types.
  for (const char of term) {
    search!.value = `${search!.value}${char}`
    search!.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
  }
  return search!
}

describe('FUInputMenu remote search', () => {
  it('keeps what the user types and reports every step (no searchTerm on the node)', async () => {
    const onSearch = vi.fn()
    active = await mountSuspended(FormKit, {
      props: { 'type': 'nuxtUIInputMenu', 'options': ['a', 'b'], 'ignoreFilter': true, 'onUpdate:searchTerm': onSearch },
      attachTo: document.body,
      global,
    })
    await settle()
    const search = await typeInSearch('gra')
    expect(search.value).toBe('gra')
    expect(onSearch.mock.calls.map(([term]) => term)).toEqual(['g', 'gr', 'gra'])
  })
})

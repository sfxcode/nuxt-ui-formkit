import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { nuxtUIListboxDefinition } from '../../../src/runtime/formkit/definitions/input'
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

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIListbox: nuxtUIListboxDefinition } })]] as never }
const options = [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }]

async function typeInto(search: HTMLInputElement, term: string) {
  // One key at a time, on top of what the box shows by then - as a user types.
  for (const char of term) {
    search.value = `${search.value}${char}`
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
  }
}

describe('FUListbox filter search term', () => {
  it('single mode keeps what the user types and reports every step', async () => {
    const onSearch = vi.fn()
    active = await mountSuspended(FormKit, {
      props: { 'type': 'nuxtUIListbox', options, 'filter': true, 'ignoreFilter': true, 'onUpdate:searchTerm': onSearch },
      attachTo: document.body,
      global,
    })
    await settle()
    const inputs = document.body.querySelectorAll<HTMLInputElement>('input')
    expect(inputs).toHaveLength(1)
    await typeInto(inputs[0]!, 'gra')
    expect(inputs[0]!.value).toBe('gra')
    expect(onSearch.mock.calls.map(([term]) => term)).toEqual(['g', 'gr', 'gra'])
  })

  it('transfer mode keeps the typed term per pane', async () => {
    const onSearch = vi.fn()
    active = await mountSuspended(FormKit, {
      props: { 'type': 'nuxtUIListbox', 'displayMode': 'transfer', options, 'filter': true, 'ignoreFilter': true, 'onUpdate:searchTerm': onSearch },
      attachTo: document.body,
      global,
    })
    await settle()
    const inputs = document.body.querySelectorAll<HTMLInputElement>('input')
    expect(inputs).toHaveLength(2)
    await typeInto(inputs[0]!, 'ab')
    await typeInto(inputs[1]!, 'xyz')
    expect(inputs[0]!.value).toBe('ab')
    expect(inputs[1]!.value).toBe('xyz')
  })
})

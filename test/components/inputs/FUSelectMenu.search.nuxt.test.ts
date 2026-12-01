import { defaultConfig, FormKit, FormKitSchema, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { h } from 'vue'
import { nuxtUISelectMenuDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settle } from '../../support/settle'

// Plan 21, case 6: a schema select must be able to load its options for
// what the user types (remote search).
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

const global = { plugins: [[plugin, defaultConfig({ inputs: { nuxtUISelectMenu: nuxtUISelectMenuDefinition } })]] as never }

async function typeInSearch(wrapper: Awaited<ReturnType<typeof mountSuspended>>, term: string) {
  await wrapper.find('[data-slot="base"]').trigger('click')
  await settle()
  const search = document.body.querySelector<HTMLInputElement>('input[data-slot="input"], [role="combobox"] input, input[aria-autocomplete]')
  expect(search, 'search input rendered').toBeTruthy()
  // One key at a time, on top of whatever the box shows by then - as a user types.
  // Setting the whole term in one event hid the bug where the box was reset after
  // every key (found by nuxt-ui-mongocamp's reference picker).
  for (const char of term) {
    search!.value = `${search!.value}${char}`
    search!.dispatchEvent(new Event('input', { bubbles: true }))
    await settle()
  }
  return search!
}

describe('FUSelectMenu remote search', () => {
  it('keeps what the user types in the search box (no searchTerm on the node)', async () => {
    const onSearch = vi.fn()
    const wrapper = await mountSuspended(FormKit, {
      props: { 'type': 'nuxtUISelectMenu', 'options': ['a', 'b'], 'ignoreFilter': true, 'onUpdate:searchTerm': onSearch },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settle()
    const search = await typeInSearch(wrapper, 'gra')
    expect(search.value).toBe('gra')
    expect(onSearch.mock.calls.map(([term]) => term)).toEqual(['g', 'gr', 'gra'])
  })

  it('starts from the node\'s searchTerm and follows it when the node changes it', async () => {
    const { getNode } = await import('@formkit/core')
    const wrapper = await mountSuspended(FormKit, {
      props: { type: 'nuxtUISelectMenu', id: 'term-from-node', options: ['a', 'b'], searchTerm: 'be' },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settle()
    // Typing continues from the node's term; a consumer writing the term back keeps it.
    const search = await typeInSearch(wrapper, 'r')
    expect(search.value).toBe('ber')
    getNode('term-from-node')!.props.searchTerm = 'ham'
    await settle()
    expect(search.value).toBe('ham')
  })

  it('template: an update:searchTerm listener on <FormKit> receives the typed term', async () => {
    const onSearch = vi.fn()
    const wrapper = await mountSuspended(FormKit, {
      props: { 'type': 'nuxtUISelectMenu', 'options': ['a', 'b'], 'onUpdate:searchTerm': onSearch },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settle()
    await typeInSearch(wrapper, 'ber')
    expect(onSearch).toHaveBeenCalledWith('ber')
  })

  it('schema: an onUpdate:searchTerm callback on the node receives the typed term', async () => {
    const onSearch = vi.fn()
    const wrapper = await mountSuspended({
      setup: () => () => h(FormKitSchema, { schema: [{ '$formkit': 'nuxtUISelectMenu', 'name': 'city', 'options': ['a', 'b'], 'onUpdate:searchTerm': onSearch }] }),
    }, { attachTo: document.body, global })
    active = wrapper
    await settle()
    await typeInSearch(wrapper, 'ber')
    expect(onSearch).toHaveBeenCalledWith('ber')
  })
})

describe('FUSelectMenu remote search loop (plan 21, phase 7)', () => {
  const cities = [{ label: 'Berlin', value: 'ber' }, { label: 'Bern', value: 'brn' }, { label: 'Hamburg', value: 'ham' }]

  it('options loaded for the typed term show up, and selecting stores the valueKey', async () => {
    const { getNode } = await import('@formkit/core')
    const onSearch = vi.fn((term: string) => {
      const node = getNode('remote-city')!
      node.props.loading = true
      node.props.options = cities.filter(city => city.label.toLowerCase().startsWith(term.toLowerCase()))
      node.props.loading = false
    })
    const wrapper = await mountSuspended({
      setup: () => () => h(FormKitSchema, { schema: [{
        '$formkit': 'nuxtUISelectMenu',
        'id': 'remote-city',
        'name': 'city',
        'options': [],
        'valueKey': 'value',
        'ignoreFilter': true,
        'onUpdate:searchTerm': onSearch,
      }] }),
    }, { attachTo: document.body, global })
    active = wrapper
    await settle()
    await typeInSearch(wrapper, 'ber')

    await vi.waitFor(() => {
      const labels = [...document.body.querySelectorAll('[role="option"]')].map(option => option.textContent?.trim())
      expect(labels).toEqual(['Berlin', 'Bern'])
    })
    ;(document.body.querySelector('[role="option"]') as HTMLElement).click()
    await vi.waitFor(() => expect(getNode('remote-city')!.value).toBe('ber'))
  })

  it('with valueKey, an object starting value is normalised to its key', async () => {
    const { getNode } = await import('@formkit/core')
    const wrapper = await mountSuspended(FormKit, {
      props: { type: 'nuxtUISelectMenu', id: 'object-city', options: cities, valueKey: 'value', modelValue: { label: 'Hamburg', value: 'ham' } },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settle()
    expect(wrapper.find('[data-slot="base"]').text()).toContain('Hamburg')
    expect(getNode('object-city')!.value).toBe('ham')
  })

  it('normalising the starting value does not make the form dirty', async () => {
    const { getNode } = await import('@formkit/core')
    const wrapper = await mountSuspended(FormKit, {
      props: { type: 'form', id: 'value-key-form', modelValue: { city: { label: 'Hamburg', value: 'ham' } } },
      slots: { default: () => [h(FormKit as never, { type: 'nuxtUISelectMenu', name: 'city', options: cities, valueKey: 'value' })] },
      attachTo: document.body,
      global,
    })
    active = wrapper
    await settle()
    expect(getNode('value-key-form')!.value).toEqual({ city: 'ham' })
    expect(getNode('value-key-form')!.context!.state.dirty).toBe(false)
  })
})

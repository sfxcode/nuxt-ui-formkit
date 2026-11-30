<script setup lang='ts'>
import { getNode } from '@formkit/core'

// A stand-in for a server endpoint: filters a city list after a short delay.
const allCities = ['Berlin', 'Bern', 'Bergen', 'Hamburg', 'Hanover', 'Munich', 'Madrid', 'Milan', 'Paris', 'Prague']
  .map(name => ({ label: name, value: name.toLowerCase() }))

function fetchCities(term: string, signal: AbortSignal): Promise<typeof allCities> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve(allCities.filter(city => city.label.toLowerCase().includes(term.toLowerCase()))), 300)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('aborted', 'AbortError'))
    })
  })
}

let controller: AbortController | undefined
let debounce: ReturnType<typeof setTimeout> | undefined
const requests = ref<string[]>([])

function searchCities(term: string) {
  clearTimeout(debounce)
  debounce = setTimeout(async () => {
    controller?.abort()
    const current = controller = new AbortController()
    const node = getNode('remote-city')!
    node.props.loading = true
    requests.value.push(term)
    try {
      node.props.options = await fetchCities(term, current.signal)
    }
    catch (error) {
      if (!current.signal.aborted)
        throw error
    }
    finally {
      if (current === controller)
        node.props.loading = false
    }
  }, 250)
}

// The stored value is the key; start the options with its item so the
// label shows before the first search.
const data = ref({ city: 'hamburg' })

const schema = [
  {
    '$formkit': 'nuxtUISelectMenu',
    'id': 'remote-city',
    'name': 'city',
    'label': 'City',
    'placeholder': 'Search a city',
    'options': allCities.filter(city => city.value === 'hamburg'),
    'valueKey': 'value',
    'ignoreFilter': true,
    'validation': 'required',
    'onUpdate:searchTerm': searchCities,
  },
]
</script>

<template>
  <UContainer>
    <div class="mb-8">
      <h1 class="text-4xl font-bold mb-4">
        Select Menu: Remote Search
      </h1>
      <p class="text-lg text-muted">
        The <code>onUpdate:searchTerm</code> callback receives what the user types; it loads matching options (debounced, older requests aborted) and sets them on the node. With <code>valueKey</code> the field stores the key.
      </p>
    </div>

    <USeparator class="my-8" />

    <section>
      <h2 class="text-2xl font-semibold mb-4">
        Remote Cities
      </h2>
      <FUDataEdit
        v-model="data"
        :schema="schema"
        :debug-data="true"
      />
      <p
        data-testid="requests"
        class="text-sm text-muted mt-4"
      >
        Requests: {{ requests.join(', ') || 'none' }}
      </p>
    </section>
  </UContainer>
</template>

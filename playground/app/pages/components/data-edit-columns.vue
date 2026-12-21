<!-- eslint-disable vue/multi-word-component-names -->
<script setup>
// `columns` answers to the component's own width (container queries), so the
// width slider below changes the layout without touching the window.
const columns = ref(3)
const width = ref(100)
const data = ref({
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  phone: '+1 555 123 4567',
  city: 'Berlin',
  zip: '10115',
  notes: 'Spans every column.',
})

const schema = [
  { $formkit: 'nuxtUIInput', name: 'firstName', label: 'First name', validation: 'required' },
  { $formkit: 'nuxtUIInput', name: 'lastName', label: 'Last name', validation: 'required' },
  { $formkit: 'nuxtUIInput', name: 'email', label: 'Email', validation: 'required|email' },
  { $formkit: 'nuxtUIInput', name: 'phone', label: 'Phone' },
  { $formkit: 'nuxtUIInput', name: 'city', label: 'City' },
  { $formkit: 'nuxtUIInput', name: 'zip', label: 'ZIP' },
  { $formkit: 'nuxtUITextarea', name: 'notes', label: 'Notes', outerClass: 'col-span-full' },
]

// FUDataView shows read-only output components for the same fields.
const viewSchema = schema.map(({ $formkit, validation, ...field }) => ({ ...field, $formkit: 'nuxtUIOutputText' }))
</script>

<template>
  <div class="p-6 max-w-6xl">
    <h1 class="text-lg font-bold mb-4">
      FUDataEdit / FUDataView columns
    </h1>

    <div class="flex flex-wrap items-center gap-6 mb-4">
      <label class="flex items-center gap-2">
        Columns
        <USelect
          v-model="columns"
          :items="[1, 2, 3, 4]"
          class="w-fit min-w-24"
        />
      </label>
      <label class="flex items-center gap-2">
        Container width: {{ width }}%
        <input
          v-model.number="width"
          type="range"
          min="25"
          max="100"
          step="5"
        >
      </label>
    </div>

    <div
      class="space-y-8"
      :style="{ width: `${width}%` }"
    >
      <section>
        <h2 class="font-semibold mb-2">
          FUDataEdit (actions and messages span the full row)
        </h2>
        <FUDataEdit
          v-model="data"
          :schema="schema"
          :columns="columns"
          show-reset
        />
      </section>
      <section>
        <h2 class="font-semibold mb-2">
          FUDataView
        </h2>
        <FUDataView
          :schema="viewSchema"
          :data="data"
          :columns="columns"
        />
      </section>
    </div>
  </div>
</template>

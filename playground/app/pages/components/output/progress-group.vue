<script setup>
const storage = [
  { label: 'Documents', value: 30, color: 'primary', icon: 'i-lucide-file-text' },
  { label: 'Images', value: 25, color: 'success', icon: 'i-lucide-image' },
  { label: 'Videos', value: 15, color: 'warning', icon: 'i-lucide-video' },
]

const schema = [
  { $formkit: 'nuxtUIOutputProgressGroup', name: 'storage', label: 'Storage (items)', value: storage, status: true },
  { $formkit: 'nuxtUIOutputProgressGroup', name: 'budget', label: 'Budget (a label-to-value record)', value: { Rent: 40, Food: 25, Travel: 10 }, status: true, size: 'lg' },
  { $formkit: 'nuxtUIOutputProgressGroup', name: 'vertical', label: 'Vertical', value: storage, orientation: 'vertical', status: true },
]
</script>

<template>
  <UContainer>
    <div class="mb-8">
      <h1 class="text-4xl font-bold mb-4">
        OutputProgressGroup
      </h1>
      <p class="text-lg text-muted">
        Several values as one segmented bar, from Nuxt UI's <code>ProgressGroup</code>. The field value is an array of items (<code>label</code>, <code>value</code>, <code>color</code>, <code>icon</code>) or a <code>label: value</code> record.
      </p>
    </div>
    <USeparator class="my-8" />
    <section>
      <h2 class="text-2xl font-semibold mb-4">
        Examples
      </h2>
      <FUDataView
        :data="{}"
        :schema="schema"
      />
    </section>
  </UContainer>
</template>

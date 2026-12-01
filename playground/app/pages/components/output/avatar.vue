<!-- eslint-disable vue/multi-word-component-names -->
<script setup>
const schema = [
  { $formkit: 'nuxtUIOutputAvatar', name: 'photo', label: 'Image URL', value: 'https://github.com/benjamincanac.png', alt: 'Benjamin Canac', size: 'lg' },
  { $formkit: 'nuxtUIOutputAvatar', name: 'initials', label: 'Text fallback (object value)', value: { text: 'AL', alt: 'Ada Lovelace' }, size: 'lg' },
  { $formkit: 'nuxtUIOutputAvatar', name: 'missing', label: 'Icon fallback (no image)', value: null, icon: 'i-lucide-user', size: 'lg' },
  { $formkit: 'nuxtUIOutputAvatar', name: 'chip', label: 'With chip', value: 'https://github.com/atinux.png', chip: { color: 'success' }, size: 'xl' },
  { $formkit: 'nuxtUIOutputAvatar', name: 'unsafe', label: 'Unsafe URL (dropped, icon shown)', value: 'javascript:alert(1)', icon: 'i-lucide-shield-alert', size: 'lg' },
]
</script>

<template>
  <UContainer>
    <div class="mb-8">
      <h1 class="text-4xl font-bold mb-4">
        OutputAvatar
      </h1>
      <p class="text-lg text-muted">
        An image from the field value (a URL, or an object with <code>src</code>, <code>alt</code>, <code>text</code>, <code>icon</code>), with a text or icon fallback. Only image-safe URL schemes are rendered.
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

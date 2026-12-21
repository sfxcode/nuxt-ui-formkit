<!-- eslint-disable vue/multi-word-component-names -->
<script setup>
const html = '<h2>Release notes</h2><p>Supports <strong>bold</strong>, <em>italic</em> and <a href="https://nuxt.com">links</a>.</p><script>window.__xss = true<' + '/script><img src="javascript:window.__xss = true" onerror="window.__xss = true">'
// Hostile input (HTML and Markdown): the output drops the script and the handler (and the unsafe `src`, so no
// request is made). The `src` is not a real URL on purpose: `src=x` would 404 on every load.
const markdown = '# Release notes\n\n<script>window.__xss = true<' + '/script>\n\n<img src="javascript:window.__xss = true" onerror="window.__xss = true">\n\nSupports **bold**, *italic* and [links](https://nuxt.com).\n\n- one\n- two\n\n```ts\nconst a = 1\n```'
const json = { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }] }

const liveData = ref({})
const contentType = ref('markdown')
const contentTypes = ['markdown', 'html', 'json']
// A value stored in one format is meaningless to another, so start clean on switch.
watch(contentType, () => {
  liveData.value = {}
})
const liveEditor = computed(() => [
  { $formkit: 'nuxtUIEditor', name: 'content', label: 'Editor', contentType: contentType.value, toolbar: true },
])
const liveOutput = computed(() => [
  { $formkit: 'nuxtUIOutputEditor', name: 'content', label: 'Output', contentType: contentType.value },
])

const schema = [
  { $formkit: 'nuxtUIOutputEditor', name: 'md', label: 'Markdown', contentType: 'markdown', value: markdown },
  { $formkit: 'nuxtUIOutputEditor', name: 'html', label: 'HTML', contentType: 'html', value: html },
  { $formkit: 'nuxtUIOutputEditor', name: 'json', label: 'JSON', contentType: 'json', value: json },
]
</script>

<template>
  <div class="p-6 max-w-6xl">
    <FUDataView
      :schema="schema"
      :data="{}"
    />

    <h2 class="text-lg font-bold mt-8 mb-2">
      Live: editor to output
    </h2>
    <USelect
      v-model="contentType"
      :items="contentTypes"
      class="w-fit min-w-48 mb-4"
    />
    <div
      :key="contentType"
      class="grid gap-6 md:grid-cols-2 items-start"
    >
      <FUDataEdit
        v-model="liveData"
        :schema="liveEditor"
        debug-data
      />
      <FUDataView
        :schema="liveOutput"
        :data="liveData"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { FormKit } from '@formkit/vue'

// Every field fails on mount and shows its message right away (`validationVisibility: 'live'` in the form's config), so
// switching the locale in the header (EN / DE / FR) changes every message on the page without any
// interaction. The messages come from FormKit's locales and, for the file rules, from this module.
const rows = ref([{ name: '' }])
const files = ref([new File(['x'], 'a.txt')])
</script>

<template>
  <UContainer>
    <h1 class="text-4xl font-bold mb-4">
      Locale and validation messages
    </h1>
    <p class="text-muted mb-8">
      The header switcher sets Nuxt UI's locale. FormKit follows it (<code>localeSync</code>), so the messages below change language.
    </p>

    <FormKit
      id="locale-validation"
      type="form"
      :actions="false"
      :config="{ validationVisibility: 'live' }"
    >
      <FormKit
        type="nuxtUIInput"
        name="name"
        label="Name"
        validation="required"
      />
      <FormKit
        type="nuxtUIInput"
        name="email"
        label="Email"
        value="not-an-email"
        validation="email"
      />
      <FormKit
        type="nuxtUIInput"
        name="code"
        label="Code"
        value="ab"
        validation="length:5"
      />
      <FormKit
        type="nuxtUIFileUpload"
        name="files"
        label="Files"
        :multiple="true"
        validation="maxFiles:0"
        :value="files"
      />
      <FormKit
        type="nuxtUIRepeater"
        name="rows"
        label="Rows"
        :value="rows"
        :always-display-insert-button="true"
      >
        <FormKit
          type="nuxtUIInput"
          name="name"
          label="Row name"
          validation="required"
        />
      </FormKit>
    </FormKit>
  </UContainer>
</template>

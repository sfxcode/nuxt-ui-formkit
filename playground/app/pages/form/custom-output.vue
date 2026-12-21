<script setup lang="ts">
import { FormKit } from '@formkit/vue'

const values = ref<Record<string, unknown>>({})
</script>

<template>
  <UContainer>
    <h1 class="text-4xl font-bold mb-4">
      Custom output type
    </h1>
    <p class="text-muted mb-8">
      <code>temperature</code> is not part of the module. It is registered with
      <code>nuxtUiFormkit.inputs: { temperature: '~/formkit/temperature' }</code> in nuxt.config.ts, and the help text under the first one comes from an own plugin registered with
      <code>nuxtUiFormkit.plugins: ['~/formkit/helpPlugin']</code>.
    </p>
    <FormKit
      id="custom-output"
      v-model="values"
      type="form"
      :actions="false"
    >
      <FormKit
        type="temperature"
        name="kitchen"
        label="Kitchen"
        :value="21"
      />
      <FormKit
        type="temperature"
        name="oven"
        label="Oven"
        :value="180"
        :warn-above="100"
        unit="°C"
      />
      <FormKit
        type="counter"
        name="seats"
        label="Seats (custom input, at least 1)"
        :value="0"
        :min="0"
        :max="10"
        validation="min:1"
        validation-visibility="live"
      />
      <FormKit
        type="nuxtUIInput"
        name="nickname"
        label="Nickname (own plugin: trim)"
        outer-class="trim-field"
        trim
      />
      <FormKit
        type="nuxtUIOutputText"
        name="note"
        label="A built-in output next to it"
        value="Both come from the same registry."
      />
    </FormKit>
    <pre
      class="mt-6 text-xs"
      data-testid="values"
    >{{ values }}</pre>
  </UContainer>
</template>

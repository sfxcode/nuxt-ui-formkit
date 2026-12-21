<script setup lang="ts">
import type { FormKitFrameworkContext } from '@formkit/core'
import { computed } from 'vue'

// A custom output type for the playground: a temperature as a colored badge. It is registered through the
// `nuxtUiFormkit.inputs` module option (see nuxt.config.ts and ./temperature.ts), not a formkit.config.ts.
const props = defineProps<{ context: FormKitFrameworkContext & { unit?: string, warnAbove?: number } }>()

const value = computed(() => Number(props.context._value))
const color = computed(() => {
  const limit = props.context.warnAbove ?? 30
  return Number.isNaN(value.value) ? 'neutral' : value.value > limit ? 'error' : 'success'
})
</script>

<template>
  <UBadge
    data-testid="temperature"
    :color="color"
    variant="subtle"
    :label="Number.isNaN(value) ? '-' : `${value} ${context.unit ?? '°C'}`"
  />
</template>

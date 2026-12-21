<script setup lang="ts">
import type { FormKitFrameworkContext } from '@formkit/core'
import { computed } from 'vue'

// A custom INPUT (not just an output): it reads the value from `context._value` and writes it with
// `context.node.input(...)`. `step`, `min` and `max` are the props listed in counter.ts.
const props = defineProps<{ context: FormKitFrameworkContext & { step?: number, min?: number, max?: number } }>()

const value = computed(() => Number(props.context._value ?? 0))
const step = computed(() => Number(props.context.step ?? 1))

function change(delta: number) {
  const { min, max } = props.context
  const next = Math.min(Number(max ?? Number.POSITIVE_INFINITY), Math.max(Number(min ?? Number.NEGATIVE_INFINITY), value.value + delta))
  props.context.node.input(next)
}
</script>

<template>
  <div class="flex items-center gap-2">
    <UButton
      icon="i-lucide-minus"
      aria-label="Decrease"
      color="neutral"
      variant="outline"
      :disabled="!!context.disabled"
      @click="change(-step)"
      @blur="context.handlers.blur"
    />
    <span
      data-testid="counter-value"
      class="min-w-8 text-center tabular-nums"
    >{{ value }}</span>
    <UButton
      icon="i-lucide-plus"
      aria-label="Increase"
      color="neutral"
      variant="outline"
      :disabled="!!context.disabled"
      @click="change(step)"
      @blur="context.handlers.blur"
    />
  </div>
</template>

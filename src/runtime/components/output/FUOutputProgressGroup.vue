<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed } from 'vue'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { useFormKitOutput } from '../../utils/useFormKitOutput'

export interface ProgressGroupOutputItem {
  label?: string
  value?: number
  color?: string
  icon?: string
  [key: string]: unknown
}

export interface FormKitOutputProgressGroupProps {
  max?: number
  status?: boolean
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  orientation?: 'horizontal' | 'vertical'
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputProgressGroupProps>,
    required: true,
  },
})

// Record entries have no colour of their own; without one every segment takes
// the group colour and the bar reads as a single value.
const RECORD_COLORS = ['primary', 'secondary', 'success', 'info', 'warning', 'error']

// The field value is the data: an array of `ProgressGroup` items, or a record
// of `label: value` (`{ Docs: 30, Images: 20 }`), which becomes items.
const items = computed<ProgressGroupOutputItem[]>(() => {
  const value = props.context._value
  if (Array.isArray(value))
    return value.filter(item => item && typeof item === 'object') as ProgressGroupOutputItem[]
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).map(([label, entry], index) =>
      ({ label, value: Number(entry), color: RECORD_COLORS[index % RECORD_COLORS.length] }))
  }
  return []
})

// Same gotcha as `FUOutputProgress`: `containerClass` is `inline-flex`, which gives
// the track nothing to size against. Vertical needs a definite height (a min-height
// is not one - the track collapses to nothing), horizontal a minimum width. Inline
// styles, not utility classes: a class from this module only exists when the
// consumer's Tailwind build happens to generate it (`h-32` did not, in the playground).
const sizeStyle = computed(() => props.context.orientation === 'vertical'
  ? { height: '8rem' }
  : { minWidth: '12rem', flex: '1 1 0%' })

const { containerClass, ui } = useFormKitOutput(props.context)
</script>

<template>
  <div
    :id="context.id"
    :class="containerClass"
    :style="context?.attrs?.style"
  >
    <UProgressGroup
      :style="sizeStyle"
      :items="items"
      :max="context.max"
      :status="context.status"
      :color="context.color"
      :size="context.size"
      :orientation="context.orientation"
      :ui="ui?.progressGroup"
    />
  </div>
</template>

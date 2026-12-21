<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed } from 'vue'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { toDateValue } from '../../utils/dateValueConversion'
import { useFormKitOutput } from '../../utils/useFormKitOutput'
import { useHydrationSafeTimeZone } from '../../utils/useHydrationSafeTimeZone'
import type { FormKitIconProps, FUIconTooltip } from './FUIcon.vue'
import FUIcon from './FUIcon.vue'

export interface FormKitOutputDateProps {
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  dateStyle?: 'short' | 'medium' | 'long' | 'full'
  icon?: string
  iconTooltip?: FUIconTooltip
  leading?: boolean
  leadingIcon?: string
  leadingIconTooltip?: FUIconTooltip
  locale?: string
  relative?: boolean
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  timeStyle?: 'short' | 'medium' | 'long'
  trailing?: boolean
  trailingIcon?: string
  trailingIconTooltip?: FUIconTooltip
  variant?: 'outline' | 'soft' | 'subtle' | 'ghost' | 'none'
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputDateProps & FormKitIconProps>,
    required: true,
  },
})

const timeZone = useHydrationSafeTimeZone(() => undefined)

const dateValue = computed(() => {
  const value = props.context._value
  if (!value) return undefined

  try {
    let date: Date
    if (value instanceof Date) {
      date = value
    }
    else {
      // Date-only strings and CalendarDate have no instant: render them at local midnight
      // instead of the UTC midnight `new Date('2024-01-15')` gives (the previous day west of UTC).
      const dateValue = typeof value === 'string' || typeof value === 'object'
        ? toDateValue(value, { timeZone: timeZone.value, granularity: 'second' })
        : undefined
      date = dateValue ? dateValue.toDate(timeZone.value) : new Date(value)
    }
    return Number.isNaN(date.getTime()) ? undefined : date
  }
  catch {
    return undefined
  }
})

const { containerClass, iconClass, leadingIconName, trailingIconName, leadingTooltip, trailingTooltip, onLeadingIconClick, onTrailingIconClick } = useFormKitOutput(props.context)
</script>

<template>
  <div
    :id="context.id"
    :class="containerClass"
    :style="context?.attrs?.style"
  >
    <FUIcon
      v-if="leadingIconName"
      :name="leadingIconName as string"
      :class="iconClass"
      :tooltip="leadingTooltip"
      :on-click="onLeadingIconClick"
    />
    <NuxtTime
      v-if="dateValue"
      :datetime="dateValue"
      :date-style="context.dateStyle ?? 'medium'"
      :time-style="context.timeStyle"
      :locale="context.locale"
      :time-zone="timeZone"
      :relative="context.relative"
    />
    <span v-else>{{ context._value }}</span>
    <FUIcon
      v-if="trailingIconName"
      :name="trailingIconName as string"
      :class="iconClass"
      :tooltip="trailingTooltip"
      :on-click="onTrailingIconClick"
    />
  </div>
</template>

<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed, getCurrentInstance } from 'vue'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { useFormKitOutput } from '../../utils/useFormKitOutput'
import { error as logError } from '../../utils/log'
import { toSafeHref } from '../../utils/safeUrl'
import { convertColorToHex } from '../../utils/colorConverter'
import { formattedDuration } from '../../utils/durationConverter'
import type { FormKitIconProps, FUIconTooltip } from './FUIcon.vue'
import FUIcon from './FUIcon.vue'

export interface FormKitOutputTextProps {
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  icon?: string
  iconTooltip?: FUIconTooltip
  leading?: boolean
  leadingIcon?: string
  leadingIconTooltip?: FUIconTooltip
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  trailing?: boolean
  trailingIcon?: string
  trailingIconTooltip?: FUIconTooltip
  variant?: 'outline' | 'soft' | 'subtle' | 'ghost' | 'none'
  /** Maps the stored value to the shown text, before `outputType` formats it. */
  convertValue?: (value: string) => string
  outputType?: 'text' | 'email' | 'url' | 'tel' | 'color' | 'duration' | 'i18n'
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputTextProps & FormKitIconProps>,
    required: true,
  },
})

const outputType = computed(() => props.context.outputType ?? 'text')

// Resolve the host app's global translation function ($t) from vue-i18n /
// @nuxtjs/i18n if present. Keeps the library free of any hard i18n dependency.
const globalT = getCurrentInstance()?.appContext.config.globalProperties?.$t
const translate = typeof globalT === 'function'
  ? globalT as (key: string, ...args: unknown[]) => unknown
  : undefined

// Runs first, so `outputType` (duration, i18n, link, color) works on the converted text.
function converted<T>(value: T): T | string {
  const convert = props.context.convertValue
  if (typeof convert !== 'function' || value === undefined || value === null || value === '')
    return value
  try {
    return convert(String(value))
  }
  catch (error) {
    logError('convertValue threw, showing the unconverted value:', error)
    return value
  }
}

const displayValue = computed(() => {
  let result = converted(props.context._value) ?? ''
  if (outputType.value === 'duration') {
    result = formattedDuration(result)
  }
  else if (outputType.value === 'i18n') {
    // Use the value itself as the translation key, falling back to the raw value.
    const key = String(result ?? '')
    if (key && translate) {
      const translated = translate(key)
      result = typeof translated === 'string' && translated.length > 0 ? translated : key
    }
    else {
      result = key
    }
  }
  return result
})

const isLink = computed(() => ['email', 'url', 'tel'].includes(outputType.value))

// `displayValue` can be a number (or anything else a field holds); a link needs
// a string, and only a URL with a safe scheme may become a live link.
const linkHref = computed(() => {
  const value = String(displayValue.value ?? '')
  if (!value)
    return ''

  switch (outputType.value) {
    case 'email':
      return value.startsWith('mailto:') ? value : `mailto:${value}`
    case 'tel':
      return value.startsWith('tel:') ? value : `tel:${value}`
    case 'url':
      return toSafeHref(value) ?? ''
    default:
      return ''
  }
})

const colorValue = computed(() => {
  if (outputType.value === 'color') {
    return convertColorToHex(displayValue.value)
  }
  return undefined
})

const colorStyle = computed(() => {
  if (outputType.value === 'color') {
    return colorValue.value ? `color: ${colorValue.value} ` : ' '
  }
  return ' '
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
      :style="colorStyle"
      :tooltip="leadingTooltip"
      :on-click="onLeadingIconClick"
    />

    <!-- Link output types (email, url, tel) -->
    <ULink
      v-if="isLink && linkHref"
      :href="linkHref"
      :target="outputType === 'url' ? '_blank' : undefined"
      :rel="outputType === 'url' ? 'noopener noreferrer' : undefined"
    >
      {{ displayValue }}
    </ULink>

    <!-- Default text output -->
    <span
      v-else
      :style="colorStyle"
    >{{ displayValue }}</span>

    <FUIcon
      v-if="trailingIconName"
      :name="trailingIconName as string"
      :class="iconClass"
      :style="colorStyle"
      :tooltip="trailingTooltip"
      :on-click="onTrailingIconClick"
    />
  </div>
</template>

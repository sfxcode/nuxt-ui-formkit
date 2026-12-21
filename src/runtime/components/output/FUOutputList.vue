<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed } from 'vue'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { error as logError } from '../../utils/log'
import { useFormKitOutput } from '../../utils/useFormKitOutput'
import type { FormKitIconProps, FUIconTooltip } from './FUIcon.vue'
import FUIcon from './FUIcon.vue'

export interface FormKitOutputListProps {
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  icon?: string
  iconTooltip?: FUIconTooltip
  /** Maps the whole list (given as a copy) before it is shown: sort, filter, relabel. */
  convertValue?: (values: string[]) => string[]
  itemClass?: string
  leading?: boolean
  leadingIcon?: string
  leadingIconTooltip?: FUIconTooltip
  listType?: 'span' | 'div' | 'ul' | 'ol' | 'comma' | 'semicolon' | 'pipe' | 'dash' | 'space' | 'badge'
  separator?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  trailing?: boolean
  trailingIcon?: string
  trailingIconTooltip?: FUIconTooltip
  variant?: 'outline' | 'soft' | 'subtle' | 'ghost' | 'none'
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputListProps & FormKitIconProps>,
    required: true,
  },
})

const rawList = computed<string[]>(() => {
  const value = props.context._value
  if (!value) return []
  if (Array.isArray(value)) return value.map(String)
  if (typeof value === 'string') return value.split(',').map(s => s.trim())
  return [String(value)]
})

// The converter gets its own copy, so sorting or splicing never touches the form value.
const listValue = computed<string[]>(() => {
  const convert = props.context.convertValue
  if (typeof convert !== 'function')
    return rawList.value
  try {
    const result = convert([...rawList.value])
    return Array.isArray(result) ? result.map(String) : rawList.value
  }
  catch (error) {
    logError('convertValue threw, showing the unconverted list:', error)
    return rawList.value
  }
})

const listType = computed(() => props.context.listType ?? 'span')

const separator = computed(() => {
  if (props.context.separator) return props.context.separator

  const separatorMap: Record<string, string> = {
    comma: ', ',
    semicolon: '; ',
    pipe: ' | ',
    dash: ' - ',
    space: ' ',
  }

  return separatorMap[listType.value] || ', '
})

const isInlineList = computed(() => {
  return ['span', 'comma', 'semicolon', 'pipe', 'dash', 'space'].includes(listType.value)
})

const displayValue = computed(() => {
  if (isInlineList.value && listType.value !== 'span') {
    return listValue.value.join(separator.value)
  }
  return null
})

const itemClass = computed(() => {
  return props.context.itemClass ?? ''
})

const badgeVariant = computed(() => {
  const variant = props.context.variant
  // UBadge supports: outline, soft, subtle, solid
  // Map ghost and none to soft
  if (variant === 'ghost' || variant === 'none') return 'soft'
  return variant
})

const { containerClass, iconClass, leadingIconName, trailingIconName, leadingTooltip, trailingTooltip, onLeadingIconClick, onTrailingIconClick, ui } = useFormKitOutput(props.context)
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

    <!-- Inline list with separators (comma, semicolon, pipe, dash) -->
    <span v-if="displayValue">{{ displayValue }}</span>

    <!-- Span list (inline items without separator) -->
    <template v-else-if="listType === 'span'">
      <span
        v-for="(item, index) in listValue"
        :key="index"
        :class="itemClass"
      >
        {{ item }}
      </span>
    </template>

    <!-- Div list (block items) -->
    <div
      v-else-if="listType === 'div'"
      class="flex flex-col gap-1"
    >
      <div
        v-for="(item, index) in listValue"
        :key="index"
        :class="itemClass"
      >
        {{ item }}
      </div>
    </div>

    <!-- Unordered list -->
    <ul
      v-else-if="listType === 'ul'"
      class="list-disc list-inside"
    >
      <li
        v-for="(item, index) in listValue"
        :key="index"
        :class="itemClass"
      >
        {{ item }}
      </li>
    </ul>

    <!-- Ordered list -->
    <ol
      v-else-if="listType === 'ol'"
      class="list-decimal list-inside"
    >
      <li
        v-for="(item, index) in listValue"
        :key="index"
        :class="itemClass"
      >
        {{ item }}
      </li>
    </ol>

    <!-- Badge list (styled like tags/badges) -->
    <div
      v-else-if="listType === 'badge'"
      class="flex flex-wrap gap-2"
    >
      <UBadge
        v-for="(item, index) in listValue"
        :key="index"
        :color="context.color"
        :variant="badgeVariant"
        :size="context.size"
        :class="itemClass"
        :ui="ui?.badge"
      >
        {{ item }}
      </UBadge>
    </div>

    <FUIcon
      v-if="trailingIconName"
      :name="trailingIconName as string"
      :class="iconClass"
      :tooltip="trailingTooltip"
      :on-click="onTrailingIconClick"
    />
  </div>
</template>

<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { ref, watch } from 'vue'
import { useFormKitInput } from '../../utils/useFormKitInput'
import type { AvatarProps } from '#ui/components/Avatar.vue'

export interface SelectMenuGroup {
  label?: string
  items: SelectMenuItem[]
}

export interface SelectMenuItem {
  label?: string
  value?: string | number | boolean
  icon?: string
  avatar?: {
    src?: string
    alt?: string
  }
  chip?: string | number
  disabled?: boolean
  [key: string]: unknown
}

export interface FormKitSelectMenuProps {
  options?: SelectMenuItem[] | SelectMenuGroup[]
  placeholder?: string
  searchInput?: boolean
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  variant?: 'outline' | 'soft' | 'subtle' | 'ghost' | 'none'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  icon?: string
  avatar?: AvatarProps
  leading?: boolean
  leadingIcon?: string
  trailing?: boolean
  trailingIcon?: string
  loading?: boolean
  loadingIcon?: string
  selectedIcon?: string
  clear?: boolean
  arrow?: boolean
  portal?: boolean
  virtualize?: boolean
  content?: Record<string, unknown>
  by?: string | ((a: unknown, b: unknown) => boolean)
  valueKey?: string
  labelKey?: string
  descriptionKey?: string
  defaultValue?: unknown
  multiple?: boolean
  highlight?: boolean
  fixed?: boolean
  createItem?: boolean
  filterFields?: string[]
  ignoreFilter?: boolean
  autofocus?: boolean
  autofocusDelay?: number
  open?: boolean
  defaultOpen?: boolean
  resetSearchTermOnBlur?: boolean
  resetSearchTermOnSelect?: boolean
  resetModelValueOnClear?: boolean
  highlightOnHover?: boolean
  searchTerm?: string
  name?: string
  ui?: Record<string, unknown>
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitSelectMenuProps>,
    required: true,
  },
})

const { handleBlur, isInvalid, styleClass, modelValue, items, validSlotNames, commonProps } = useFormKitInput(props.context)

// The search text is held here. Binding `context.searchTerm` straight through
// made the search box a controlled input whose prop never followed the typing
// (`undefined` unless the node sets one), so it was reset after every key and a
// remote search only ever saw the last character. It starts from the node's
// `searchTerm`, follows the user's typing, and follows the node if a consumer
// changes `searchTerm` later; `onUpdate:searchTerm` on the node still arrives
// through the attrs.
const searchTerm = ref<string>(props.context.searchTerm ?? '')
watch(() => props.context.searchTerm, (term) => {
  if (term !== undefined)
    searchTerm.value = term
})
</script>

<template>
  <!-- Nuxt UI's own USelectMenu shrinks its trigger to whatever's currently
  selected (or just the chevron, unselected) - `w-fit min-w-48` keeps it from
  collapsing that small while still growing for longer option labels, rather
  than forcing every instance to one fixed width. Only applies when the
  consumer hasn't already set their own `class`. -->
  <USelectMenu
    :id="context.id"
    v-model="modelValue"
    :name="context.node.name"
    v-bind="{ ...context?.attrs, ...commonProps }"
    :class="[styleClass, !context?.attrs?.class && 'w-fit min-w-48']"
    :highlight="isInvalid || context.highlight"
    :fixed="context.fixed"
    :variant="context.variant ?? 'outline'"
    :items="items"
    :placeholder="context.placeholder"
    :selected-icon="context.selectedIcon"
    :icon="context.icon"
    :avatar="context.avatar"
    :leading="context.leading"
    :leading-icon="context.leadingIcon"
    :trailing="context.trailing"
    :trailing-icon="context.trailingIcon"
    :loading="context.loading"
    :loading-icon="context.loadingIcon"
    :search-input="context.searchInput"
    :clear="context.clear"
    :clear-icon="context.clearIcon"
    :arrow="context.arrow"
    :portal="context.portal"
    :virtualize="context.virtualize"
    :content="context.content"
    :by="context.by"
    :value-key="context.valueKey"
    :label-key="context.labelKey"
    :description-key="context.descriptionKey"
    :default-value="context.defaultValue"
    :multiple="context.multiple"
    :create-item="context.createItem"
    :filter-fields="context.filterFields"
    :ignore-filter="context.ignoreFilter"
    :autofocus="context.autofocus"
    :autofocus-delay="context.autofocusDelay"
    :open="context.open"
    :default-open="context.defaultOpen"
    :reset-search-term-on-blur="context.resetSearchTermOnBlur"
    :reset-search-term-on-select="context.resetSearchTermOnSelect"
    :reset-model-value-on-clear="context.resetModelValueOnClear"
    :highlight-on-hover="context.highlightOnHover"
    v-model:search-term="searchTerm"
    @blur="handleBlur"
  >
    <template
      v-for="slotName in validSlotNames"
      :key="slotName"
      #[slotName]="slotProps"
    >
      <component
        :is="context?.slots[slotName]"
        v-bind="{ ...context, ...slotProps }"
      />
    </template>
  </USelectMenu>
</template>

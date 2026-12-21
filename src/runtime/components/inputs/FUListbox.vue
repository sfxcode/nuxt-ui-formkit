<script setup lang='ts'>
import { useFormkitLocale } from '../../utils/frameworkLocale'
import type { FormKitFrameworkContext } from '@formkit/core'
import { computed, ref, watch, type PropType } from 'vue'
import { useFormKitInput } from '../../utils/useFormKitInput'
import { useFormKitListboxTransfer } from '../../composables/useFormKitListboxTransfer'
import { createContainerBlurHandler } from '../../utils/useFormKitContainerBlur'

export interface ListboxItem {
  label?: string
  description?: string
  icon?: string
  avatar?: Record<string, unknown>
  chip?: string | number | Record<string, unknown>
  type?: 'label' | 'separator' | 'item'
  disabled?: boolean
  onSelect?: (event: Event) => void
  class?: unknown
  ui?: Record<string, unknown>
  [key: string]: unknown
}

export interface FormKitListboxProps {
  options?: string[] | ListboxItem[] | ListboxItem[][]
  as?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  by?: string | ((a: unknown, b: unknown) => boolean)
  displayMode?: 'single' | 'transfer'
  transferLeftHeaderText?: string
  transferRightHeaderText?: string
  transferHeaderClass?: string
  transferAll?: boolean
  transferSortIcons?: boolean
  transferItemDraggable?: boolean
  orientation?: 'horizontal' | 'vertical'
  selectionBehavior?: 'toggle' | 'replace'
  disabled?: boolean
  defaultValue?: unknown
  multiple?: boolean
  valueKey?: string
  labelKey?: string
  descriptionKey?: string
  loading?: boolean
  loadingIcon?: string
  filter?: boolean | Record<string, unknown>
  filterFields?: string[]
  ignoreFilter?: boolean
  selectedIcon?: string
  virtualize?: boolean | {
    overscan?: number
    estimateSize?: number | ((index: number) => number)
  }
  highlight?: boolean
  highlightOnHover?: boolean
  autofocus?: boolean
  autofocusDelay?: number
  searchTerm?: string
  name?: string
  ui?: Record<string, unknown>
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitListboxProps>,
    required: true,
  },
})

const { isInvalid, styleClass, modelValue, items, validSlotNames, ui, commonProps } = useFormKitInput(props.context)

// `UListbox` reads every label as `item[labelKey]`, so plain-string options
// (`['Apple', 'Banana']`) rendered as empty rows (`UInputMenu` handles them
// itself). Turn them into `{ label, value }` items.
const hasPrimitiveOptions = computed(() => items.value.some(item => item === null || typeof item !== 'object'))
const listItems = computed(() => items.value.map(item =>
  item !== null && typeof item === 'object' ? item : { label: String(item), value: item },
) as typeof items.value)
// Single mode keeps storing the plain string. Transfer mode stores whole items
// (and matches them by key), so its `valueKey` is left as given.
const singleValueKey = computed(() => props.context.valueKey ?? (hasPrimitiveOptions.value ? 'value' : undefined))

// `UListbox` declares no `blur` emit at all - `@focusout` (which bubbles,
// unlike `blur`) plus a relatedTarget-outside-container check is what
// detects "focus left this listbox." In single mode that's bound directly
// on the one `<UListbox>`, whose `event.currentTarget` correctly scopes the
// check to itself.
//
// Transfer mode needs a different scope: confirmed empirically that binding
// this per-instance on *both* the source and target `<UListbox>`es misfires
// - moving focus from source to target (a legitimate transfer) makes the
// source's own `currentTarget`-scoped check see the target as "outside
// itself" and blur the whole shared field. Both listboxes drive the same
// `props.context`, so the real container is the *outer* transfer wrapper
// div (source + buttons + target) - `@focusout` is bound there once
// instead, so it only fires once focus leaves that whole wrapper.
const handleContainerBlur = createContainerBlurHandler(props.context)

const transferHeaderClass = computed(() => {
  const baseClass = 'text-sm font-medium text-highlighted'
  return props.context.transferHeaderClass ? props.context.transferHeaderClass : baseClass
})
// Slot forwarding for transfer-mode listboxes excludes 'item-trailing' since it's
// hardcoded below to render the drag handle and optional sort icons.
const transferSlotNames = computed(() => validSlotNames.value.filter(name => name !== 'item-trailing'))

// `context.defaultValue` is `unknown` (this module's own loose
// `FormKitListboxProps` declaration); with `:multiple="true"` (both
// transfer-mode `<UListbox>`s below), Vue's generic prop inference narrows
// `default-value` to `any[] | undefined` specifically, so `unknown` doesn't
// satisfy it. Cast once here rather than at each of the two identical bindings.
const transferDefaultValue = computed(() => props.context.defaultValue as Record<string, unknown>[] | undefined)

const {
  targetItems, sourceSelection, targetSelection, sourceItems,
  sourceContainerRef, targetContainerRef, sourceDragActive, targetDisplayItems,
  onSourceDragStart, onSourceDragEnter, onSourceDragOver, onSourceDrop,
  onTargetDragStart, onTargetDragEnter, onTargetDragOver, onTargetDrop, onDragEnd,
  moveTargetItemUp, moveTargetItemDown, transferSelected, transferAll, removeSelected, removeAll,
} = useFormKitListboxTransfer(props.context, modelValue, listItems, () => props.context.transferItemDraggable)

// The search text is held here. Binding `context.searchTerm` straight through
// made the search box a controlled input whose prop never followed the typing
// (`undefined` unless the node sets one), so it was reset after every key and a
// remote search only ever saw the last character. It starts from the node's
// `searchTerm`, follows the user's typing, and follows the node if a consumer
// changes `searchTerm` later; `onUpdate:searchTerm` on the node still arrives
// through the attrs.
// One ref per search box (single mode, transfer source, transfer target) so
// typing in one pane does not leak into the other.
function useSearchTerm() {
  const term = ref<string>(props.context.searchTerm ?? '')
  watch(() => props.context.searchTerm, (value) => {
    if (value !== undefined)
      term.value = value
  })
  return term
}
const searchTerm = useSearchTerm()
const sourceSearchTerm = useSearchTerm()
const targetSearchTerm = useSearchTerm()
const { t } = useFormkitLocale()
</script>

<template>
  <UListbox
    v-if="!context.displayMode || context.displayMode === 'single'"
    :id="context.id"
    v-model="modelValue"
    v-model:search-term="searchTerm"
    :name="context.node.name"
    :aria-label="context.label || undefined"
    v-bind="{ ...context?.attrs, ...commonProps }"
    :class="styleClass"
    :as="context.as"
    :items="listItems"
    :by="context.by"
    :orientation="context.orientation"
    :selection-behavior="context.selectionBehavior"
    :default-value="context.defaultValue"
    :multiple="context.multiple"
    :value-key="singleValueKey"
    :label-key="context.labelKey"
    :description-key="context.descriptionKey"
    :loading="context.loading"
    :loading-icon="context.loadingIcon"
    :filter="context.filter"
    :filter-fields="context.filterFields"
    :ignore-filter="context.ignoreFilter"
    :selected-icon="context.selectedIcon"
    :virtualize="context.virtualize"
    :highlight="!!(isInvalid || context.highlight)"
    :highlight-on-hover="context.highlightOnHover"
    :autofocus="context.autofocus"
    :autofocus-delay="context.autofocusDelay"
    @focusout="handleContainerBlur"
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
  </UListbox>
  <div
    v-if="context.displayMode === 'transfer'"
    class="flex items-stretch gap-4 w-full"
    @focusout="handleContainerBlur"
  >
    <div
      ref="sourceContainerRef"
      class="flex flex-col flex-1 gap-1 rounded-lg transition-colors"
      :class="{ 'ring-2 ring-inset ring-primary': sourceDragActive }"
      @dragstart="onSourceDragStart"
      @dragenter.capture="onSourceDragEnter"
      @dragover.capture="onSourceDragOver"
      @drop.capture="onSourceDrop"
      @dragend="onDragEnd"
    >
      <span
        v-if="context.transferLeftHeaderText"
        :class="transferHeaderClass"
      >{{ context.transferLeftHeaderText }}</span>
      <UListbox
        :id="context.id + '-transfer-left'"
        v-model="sourceSelection"
        v-model:search-term="sourceSearchTerm"
        :name="context.node.name + '-transfer-left'"
        :aria-label="context.transferLeftHeaderText || context.label || undefined"
        v-bind="{ ...context?.attrs }"
        :class="styleClass"
        :style="context?.attrs.style"
        :as="context.as"
        :size="context.size ?? 'md'"
        :items="sourceItems"
        :by="context.by"
        :orientation="context.orientation"
        :selection-behavior="context.selectionBehavior"
        :disabled="!!context?.disabled"
        :default-value="transferDefaultValue"
        :multiple="true"
        :label-key="context.labelKey"
        :description-key="context.descriptionKey"
        :loading="context.loading"
        :loading-icon="context.loadingIcon"
        :filter="context.filter"
        :filter-fields="context.filterFields"
        :ignore-filter="context.ignoreFilter"
        :selected-icon="context.selectedIcon"
        :virtualize="context.virtualize"
        :highlight="!!(isInvalid || context.highlight)"
        :highlight-on-hover="context.highlightOnHover"
        :autofocus="context.autofocus"
        :autofocus-delay="context.autofocusDelay"
        :ui="ui"
      >
        <template
          v-for="slotName in transferSlotNames"
          :key="slotName"
          #[slotName]="slotProps"
        >
          <component
            :is="context?.slots[slotName]"
            v-bind="{ ...context, ...slotProps }"
          />
        </template>
        <template
          v-if="!context.disabled"
          #item-trailing
        >
          <UIcon
            name="i-lucide-grip-vertical"
            draggable="true"
            class="cursor-grab text-muted"
            @click.stop
          />
        </template>
      </UListbox>
    </div>
    <div class="flex flex-col items-center justify-center gap-1">
      <UButton
        icon="i-lucide-chevron-right"
        :aria-label="t('moveSelectedToTarget')"
        color="neutral"
        variant="outline"
        :disabled="sourceSelection.length === 0"
        @click="transferSelected"
      />
      <UButton
        v-if="context.transferAll"
        icon="i-lucide-chevrons-right"
        :aria-label="t('moveAllToTarget')"
        color="neutral"
        variant="outline"
        :disabled="sourceItems.length === 0"
        @click="transferAll"
      />
      <UButton
        icon="i-lucide-chevron-left"
        :aria-label="t('moveSelectedToSource')"
        color="neutral"
        variant="outline"
        :disabled="!targetSelection.length"
        @click="removeSelected"
      />
      <UButton
        v-if="context.transferAll"
        icon="i-lucide-chevrons-left"
        :aria-label="t('moveAllToSource')"
        color="neutral"
        variant="outline"
        :disabled="targetItems.length === 0"
        @click="removeAll"
      />
    </div>
    <div
      ref="targetContainerRef"
      class="flex flex-col flex-1 gap-1"
      @dragstart="onTargetDragStart"
      @dragenter.capture.prevent="onTargetDragEnter"
      @dragover.capture.prevent="onTargetDragOver"
      @drop.capture="onTargetDrop"
      @dragend="onDragEnd"
    >
      <span
        v-if="context.transferRightHeaderText"
        :class="transferHeaderClass"
      >{{ context.transferRightHeaderText }}</span>
      <UListbox
        :id="context.id + '-transfer-right'"
        v-model="targetSelection"
        v-model:search-term="targetSearchTerm"
        :name="context.node.name + '-transfer-right'"
        :aria-label="context.transferRightHeaderText || context.label || undefined"
        v-bind="{ ...context?.attrs }"
        :class="styleClass"
        :style="context?.attrs.style"
        :as="context.as"
        :size="context.size ?? 'md'"
        :items="targetDisplayItems"
        :by="context.by"
        :orientation="context.orientation"
        :selection-behavior="context.selectionBehavior"
        :disabled="!!context?.disabled"
        :default-value="transferDefaultValue"
        :multiple="true"
        :label-key="context.labelKey"
        :description-key="context.descriptionKey"
        :loading="context.loading"
        :loading-icon="context.loadingIcon"
        :filter="context.filter"
        :filter-fields="context.filterFields"
        :ignore-filter="context.ignoreFilter"
        :selected-icon="context.selectedIcon"
        :virtualize="context.virtualize"
        :highlight="!!(isInvalid || context.highlight)"
        :highlight-on-hover="context.highlightOnHover"
        :autofocus="context.autofocus"
        :autofocus-delay="context.autofocusDelay"
        :ui="ui"
      >
        <template
          v-for="slotName in transferSlotNames"
          :key="slotName"
          #[slotName]="slotProps"
        >
          <component
            :is="context?.slots[slotName]"
            v-bind="{ ...context, ...slotProps }"
          />
        </template>
        <template
          v-if="!context.disabled"
          #item-trailing="{ index }"
        >
          <UButton
            v-if="context.transferSortIcons"
            icon="i-lucide-chevron-up"
            :aria-label="t('moveUp')"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="index === 0"
            @click.stop="moveTargetItemUp(index)"
          />
          <UButton
            v-if="context.transferSortIcons"
            icon="i-lucide-chevron-down"
            :aria-label="t('moveDown')"
            color="neutral"
            variant="ghost"
            size="xs"
            :disabled="index === targetItems.length - 1"
            @click.stop="moveTargetItemDown(index)"
          />
          <UIcon
            name="i-lucide-grip-vertical"
            draggable="true"
            class="cursor-grab text-muted"
            @click.stop
          />
        </template>
      </UListbox>
    </div>
  </div>
</template>

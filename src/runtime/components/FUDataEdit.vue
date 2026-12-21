<script setup lang='ts'>
import { useFormkitLocale } from '../utils/frameworkLocale'
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { StandardSchemaV1 } from '@standard-schema/spec'
import type { PropType } from 'vue'
import type { ButtonProps } from '@nuxt/ui'
import type { AutosaveOptions } from '../formkit/plugins/autosave'
import { resetForm } from '../utils/resetForm'
import { FormKit, FormKitMessages, FormKitSchema, useFormKitContextById } from '@formkit/vue'
import { computed, getCurrentInstance, onScopeDispose, ref, toRaw, useId, watch } from 'vue'
import { warnUnregisteredComponents } from '../utils/diagnostics'

import { createAutosavePlugin } from '../formkit/plugins/autosave'
import { attachStandardSchema } from '../composables/useFormKitStandardSchema'
import type { NullGroupPaths } from '../utils/nullGroups'
import { emptyGroupsToNull, nullGroupsToObjects } from '../utils/nullGroups'
import { withNodeKeys } from '../utils/withNodeKeys'
import type { Columns } from '../utils/columnsClass'
import { COLUMNS_CLASS, columnsFormClass, columnsSpanClass } from '../utils/columnsClass'
import FUDataDebug from './FUDataDebug.vue'

const { t } = useFormkitLocale()
const props = defineProps({
  // Without one, each instance gets its own (`useId`, so SSR-stable): the id
  // keys FormKit's global registry, which two forms must not share.
  id: {
    type: String,
    default: undefined,
  },
  data: {
    type: Object as PropType<Record<string, unknown>>,
    default: null,
  },
  schema: {
    type: Object as PropType<FormKitSchemaDefinition>,
    default: null,
  },
  standardSchema: {
    type: Object as PropType<StandardSchemaV1>,
    default: null,
  },
  // A string is the draft's localStorage key; an object also sets
  // debounce/maxAge/clearOnSubmit (see `createAutosavePlugin`).
  autosave: {
    type: [String, Object] as PropType<string | AutosaveOptions>,
    default: null,
  },
  // FormKit's own default is 'touched' (dirty stays true once edited);
  // 'compare' makes `state.dirty` track the live difference from the initial value.
  dirtyBehavior: {
    type: String as PropType<'touched' | 'compare'>,
    default: 'touched',
  },
  formClass: {
    type: String,
    default: '',
  },
  actionsClass: {
    type: String,
    default: '',
  },
  submitSeverity: {
    type: String,
    default: '',
  },
  submitClass: {
    type: String,
    default: '',
  },
  submitLabel: {
    type: String,
    default: undefined,
  },
  submitIcon: {
    type: String,
    default: '',
  },
  showReset: {
    type: Boolean,
    default: false,
  },
  resetSeverity: {
    type: String,
    default: 'neutral',
  },
  resetLabel: {
    type: String,
    default: undefined,
  },
  resetClass: {
    type: String,
    default: '',
  },
  resetIcon: {
    type: String,
    default: '',
  },
  // Opt-in responsive grid (1-4 columns), answering to this component's width.
  columns: {
    type: Number as PropType<Columns>,
    default: undefined,
    validator: (value: number) => value in COLUMNS_CLASS,
  },
  debugData: {
    type: Boolean,
    default: false,
  },
  debugSchema: {
    type: Boolean,
    default: false,
  },
})
const emit = defineEmits(['dataSaved', 'onReset'])

const gridFormClass = computed(() => [columnsFormClass(props.columns), props.formClass].filter(Boolean).join(' '))
const spanClass = computed(() => columnsSpanClass(props.columns))
const gridActionsClass = computed(() => [spanClass.value, props.actionsClass].filter(Boolean).join(' '))

const generatedId = `formkit-form-${useId()}`
const formId = props.id || generatedId

let detachStandardSchema: (() => void) | undefined
useFormKitContextById(formId, (context) => {
  if (props.standardSchema)
    detachStandardSchema = attachStandardSchema(context.node, props.standardSchema, message => t('validationFailed', { message }))
})
onScopeDispose(() => detachStandardSchema?.())

// Built once per mount: the plugin loads the saved draft in the form node's
// `created` hook, so it must be on the node from the start.
const autosavePlugins = props.autosave
  ? [createAutosavePlugin(typeof props.autosave === 'string' ? { key: props.autosave } : props.autosave)]
  : []

const formSchema = ref(props.schema)
// Keyed per field, so a field whose type changes is rendered afresh (see `withNodeKeys`).
const keyedSchema = computed(() => withNodeKeys(formSchema.value))
// Dev-only: a `$cmp` that is not globally registered renders as an unstyled custom element.
const app = getCurrentInstance()?.appContext.app
watch(formSchema, schema => warnUnregisteredComponents(schema, app), { immediate: true })

const formData = defineModel<Record<string, unknown>>()

// What FormKit edits. Equal to the model (same object) unless the model holds
// `null` where the schema has a group: FormKit refuses that (E107), so those
// groups are `{}` in here and go back to `null` on the way out while still
// empty (see `utils/nullGroups`).
const formValue = ref<Record<string, unknown>>()
let nullGroupPaths: NullGroupPaths = []
// The last value this component emitted, so its echo through `v-model` is
// not loaded into the form again. Compared raw: a parent holding the model
// in a `ref` hands back a reactive proxy of it, never the same object.
let lastEmitted: unknown

function load(value: Record<string, unknown> | undefined) {
  const mapped = value ? nullGroupsToObjects(value, formSchema.value) : { value, paths: [] }
  nullGroupPaths = mapped.paths
  formValue.value = mapped.value
}

function toModel(value: Record<string, unknown> | undefined) {
  return value ? emptyGroupsToNull(value, nullGroupPaths) : value
}

function onFormInput(value: Record<string, unknown> | undefined) {
  formValue.value = value
  const next = toModel(value)
  lastEmitted = toRaw(next)
  formData.value = next
}

// Watch for changes to props and update internal refs
watch(() => props.schema, (newSchema: FormKitSchemaDefinition) => {
  formSchema.value = newSchema
}, { deep: true })

// A schema that gains a group (e.g. FUAutoForm re-inferring) needs the same
// mapping for the value already in the form.
watch(formSchema, (schema) => {
  if (!formValue.value)
    return
  const mapped = nullGroupsToObjects(formValue.value, schema)
  if (mapped.paths.length) {
    nullGroupPaths = [...nullGroupPaths, ...mapped.paths]
    formValue.value = mapped.value
  }
})

// The consumer may mutate `data` (or the model object) in place, so this is
// deep, and the same-object case has to reload explicitly: `formData` is
// shallow and never sees an in-place change. Our own emits come back through
// here as `lastEmitted` (raw: the parent hands back a reactive proxy) and are
// not loaded again.
watch(() => props.data, (newData: Record<string, unknown>) => {
  if (!newData || toRaw(newData) === lastEmitted)
    return
  if (newData !== formData.value)
    formData.value = newData
  else
    load(newData)
}, { deep: true })

if (props.data) {
  formData.value = props.data
}
load(formData.value)

watch(formData, (value) => {
  if (toRaw(value) !== lastEmitted)
    load(value)
})

// `FormKitSchema` assigns its own `slots` into whatever object it gets as
// `:data` (`Object.assign(reactive(data), { slots })` in `@formkit/vue`).
// Given the form value, that put `slots` into the `v-model` and overwrote a
// real `slots` field. It gets its own object instead, which reads every other
// key through to the form value, so `$field` expressions keep working.
const schemaData = new Proxy<Record<string, unknown>>({}, {
  get: (target, key) => key in target ? Reflect.get(target, key) : formValue.value?.[key as string],
})

// The `*Severity` props keep their PrimeVue-era names; Nuxt UI buttons take a
// `color`, so the old names map onto it. Empty means the button's default.
const severityColors: Record<string, string> = { danger: 'error', help: 'secondary', contrast: 'neutral' }
function buttonColor(severity: string) {
  return (severity ? (severityColors[severity] ?? severity) : undefined) as ButtonProps['color']
}

function handleSave() {
  emit('dataSaved', toModel(formValue.value) ?? {})
}

function handleReset() {
  resetForm(formId)
  emit('onReset')
}
</script>

<template>
  <div
    class="formkit-data-edit"
    :class="{ '@container': columns }"
  >
    <FormKit
      :id="formId"
      :model-value="formValue"
      :dirty-behavior="dirtyBehavior"
      :name="autosave ? (id || 'formkit_form') : undefined"
      :plugins="autosavePlugins"
      :form-class="gridFormClass"
      :actions-class="gridActionsClass"
      :messages-class="spanClass"
      type="form"
      @update:model-value="onFormInput"
      @submit="handleSave"
    >
      <template #default>
        <FormKitSchema
          v-if="formSchema"
          :schema="keyedSchema"
          :data="schemaData"
        />
        <slot />
      </template>
      <template #messages>
        <slot name="messages">
          <FormKitMessages
            class="p-formkit-data-edit-messages"
            :class="spanClass"
          />
        </slot>
      </template>
      <template #submit>
        <slot name="submit">
          <UButton
            :icon="submitIcon"
            type="submit"
            :label="submitLabel ?? t('save')"
            :class="submitClass"
            :color="buttonColor(submitSeverity)"
          />
          <UButton
            v-if="showReset"
            type="reset"
            :icon="resetIcon"
            :label="resetLabel ?? t('reset')"
            :class="resetClass"
            :color="buttonColor(resetSeverity)"
            variant="outline"
            @click="handleReset"
          />
        </slot>
      </template>
    </FormKit>
    <FUDataDebug
      v-if="debugData"
      :data="formData"
      header="Debug Data"
    />
    <FUDataDebug
      v-if="debugSchema"
      :data="formSchema as object"
      header="Debug Schema"
    />
  </div>
</template>

<style scoped>

</style>

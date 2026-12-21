<script setup lang='ts'>
import type { FormKitSchemaDefinition } from '@formkit/core'
import type { PropType } from 'vue'
import { FormKitSchema } from '@formkit/vue'
import FuDataDebug from './FUDataDebug.vue'
import { computed, getCurrentInstance, watch } from 'vue'
import { warnUnregisteredComponents } from '../utils/diagnostics'
import { withNodeKeys } from '../utils/withNodeKeys'
import type { Columns } from '../utils/columnsClass'
import { COLUMNS_CLASS, columnsFormClass, columnsSpanClass } from '../utils/columnsClass'

const props = defineProps({
  data: {
    type: Object as PropType<Record<string, unknown>>,
    default: null,
  },
  schema: {
    type: Object as PropType<FormKitSchemaDefinition>,
    default: null,
  },
  formClass: {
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

const gridFormClass = computed(() => [columnsFormClass(props.columns), props.formClass].filter(Boolean).join(' '))
const messagesClass = computed(() => columnsSpanClass(props.columns))

const formData = defineModel<Record<string, unknown>>()

watch(() => props.data, (newData: Record<string, unknown>) => {
  if (newData && newData !== formData.value) {
    formData.value = newData
  }
}, { deep: true })

if (props.data) {
  formData.value = props.data
}

// FormKitSchema adds a `slots` key to the object it gets as `data`; give it its
// own object (reading through to the form value) so the caller's stays clean.
const schemaData = new Proxy<Record<string, unknown>>({}, {
  get: (target, key) => key in target ? Reflect.get(target, key) : formData.value?.[key as string],
})

// Keyed per field, so a field whose type changes is rendered afresh (see `withNodeKeys`).
const keyedSchema = computed(() => withNodeKeys(props.schema))
// Dev-only: a `$cmp` that is not globally registered renders as an unstyled custom element.
const app = getCurrentInstance()?.appContext.app
watch(() => props.schema, schema => warnUnregisteredComponents(schema, app), { immediate: true })
</script>

<template>
  <div
    class="formkit-data-view"
    :class="{ '@container': columns }"
  >
    <FormKit
      v-model="formData"
      :actions="false"
      :form-class="gridFormClass"
      :messages-class="messagesClass"
      type="form"
    >
      <FormKitSchema
        v-if="schema"
        :schema="keyedSchema"
        :data="schemaData"
      />
    </FormKit>

    <slot />
    <FuDataDebug
      v-if="debugData"
      :data="formData"
      header="Debug Data"
    />
    <FuDataDebug
      v-if="debugSchema"
      :data="schema as object"
      header="Debug Schema"
    />
  </div>
</template>

<style scoped>

</style>

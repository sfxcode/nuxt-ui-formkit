<script setup lang='ts'>
import type { FormKitSchemaNode } from '@formkit/core'
import type { PropType } from 'vue'
import type { AutoFormOverrides, ValibotLikeSchema, ZodLikeSchema } from '../composables/useFormKitAutoForm'
import { ref, toRaw, watch } from 'vue'
import { inferFormSchema, inferFormSchemaFromSamples, inferFormSchemaFromValibot, inferFormSchemaFromZod } from '../composables/useFormKitAutoForm'
import { clonePlain } from '../utils/clonePlain'
import FUDataEdit from './FUDataEdit.vue'

// All FUDataEdit props/listeners pass through via $attrs instead of being
// redeclared here.
defineOptions({ inheritAttrs: false })

const props = defineProps({
  data: {
    type: [Object, Array] as PropType<Record<string, unknown> | Record<string, unknown>[]>,
    default: null,
  },
  overrides: {
    type: Object as PropType<AutoFormOverrides>,
    default: undefined,
  },
  valibotSchema: {
    type: Object as PropType<ValibotLikeSchema>,
    default: undefined,
  },
  zodSchema: {
    type: Object as PropType<ZodLikeSchema>,
    default: undefined,
  },
})

const formData = defineModel<Record<string, unknown>>()

// An array of samples is schema-inference input, not the live form value.
if (!formData.value && props.data && !Array.isArray(props.data)) {
  formData.value = props.data
}

function buildSchema(data: object | null): FormKitSchemaNode[] {
  if (props.valibotSchema) {
    return inferFormSchemaFromValibot(props.valibotSchema, props.overrides)
  }
  if (props.zodSchema) {
    return inferFormSchemaFromZod(props.zodSchema, props.overrides)
  }
  if (Array.isArray(data)) {
    // The edited value is a sample too: a field it has must get an input even
    // when every other sample has it `null` or missing.
    const samples = formData.value ? [formData.value, ...data] : data
    return inferFormSchemaFromSamples(samples as Record<string, unknown>[], props.overrides)
  }
  return inferFormSchema((data ?? formData.value ?? {}) as Record<string, unknown>, props.overrides)
}

// Shallow watch by design: the schema is re-inferred when the
// data/overrides/valibotSchema/zodSchema references change, never on
// keystroke mutations - a rebuilt schema array would re-render
// FormKitSchema and drop input focus.
const formSchema = ref<FormKitSchemaNode[]>(buildSchema(props.data))

watch([() => props.data, () => props.overrides, () => props.valibotSchema, () => props.zodSchema], ([data]) => {
  // `data` without v-model is the document being edited: a new row or an async
  // load must reach the form. Compared raw, as v-model echoes come back as
  // reactive proxies; the form's own emits never touch `props.data`, so this
  // cannot loop.
  if (data && !Array.isArray(data) && toRaw(data) !== toRaw(formData.value))
    formData.value = clonePlain(toRaw(data))
  formSchema.value = buildSchema(data)
})

// The form emits a new object on every keystroke; only a value assigned from
// outside (another document to edit) is a new sample and re-infers. Compared
// raw: a parent `ref` hands the echo back as a reactive proxy.
let lastFromForm: unknown
function onFormUpdate(value: Record<string, unknown> | undefined) {
  lastFromForm = toRaw(value)
  formData.value = value
}
watch(formData, (value) => {
  if (toRaw(value) !== lastFromForm && Array.isArray(props.data))
    formSchema.value = buildSchema(props.data)
})
</script>

<template>
  <FUDataEdit
    v-bind="$attrs"
    :model-value="formData"
    :schema="formSchema"
    @update:model-value="onFormUpdate"
  >
    <template
      v-for="(_, name) in $slots"
      #[name]="slotProps"
    >
      <slot
        :name="name"
        v-bind="slotProps ?? {}"
      />
    </template>
  </FUDataEdit>
</template>

<style scoped>

</style>

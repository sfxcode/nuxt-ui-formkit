<script setup lang='ts'>
import type { AutoFormOverrides } from '../../../../src/runtime/composables/useFormKitAutoForm'
import { diffFormValue, mergeFormValue } from '../../../../src/runtime/utils'
import { clonePlain } from '../../../../src/runtime/utils/clonePlain'

// A page of shop carts as a document store returns them: the shipping address
// is `null` where none was entered, `note` only exists on some, `createdAt`
// is set by the server and only on carts saved after a migration.
const carts = ref<Record<string, unknown>[]>([
  { _id: 'c1', customer: 'Ann', total: 12.5, shippingAddress: null, createdAt: '2026-11-30T09:15:00Z' },
  { _id: 'c2', customer: 'Bob', total: 30, shippingAddress: { line1: 'Main St 1', city: 'Berlin' }, note: 'Ring twice' },
  { _id: 'c3', customer: 'Cleo', total: 7, shippingAddress: { line1: 'Harbour 5', city: 'Hamburg' }, createdAt: '2026-12-01T08:00:00Z' },
])

const overrides: AutoFormOverrides = {
  _id: false,
  createdAt: { readonly: true, help: 'Set by the server' },
  // No cart has it yet: a read-only override never adds a field.
  deletedAt: 'readonly',
}

const selectedId = ref('c1')
const editing = ref<Record<string, unknown>>()
const original = computed(() => carts.value.find(cart => cart._id === selectedId.value)!)
// A saved cart holds the form's reactive objects, which `structuredClone` cannot copy.
watch(original, (cart) => {
  editing.value = clonePlain(cart)
}, { immediate: true })

const changes = computed(() => editing.value ? diffFormValue(original.value, editing.value) : undefined)

function save(value: Record<string, unknown>) {
  const index = carts.value.findIndex(cart => cart._id === selectedId.value)
  carts.value[index] = mergeFormValue(original.value, value)
}
</script>

<template>
  <UContainer>
    <div class="mb-8">
      <h1 class="text-4xl font-bold mb-4">
        AutoForm: Irregular Data
      </h1>
      <p class="text-lg text-muted mb-2">
        Records from a document store rarely share one shape. The samples below have a shipping address that is <code>null</code> in one cart, a note only one cart has, and a server-set <code>createdAt</code> that is read-only where present (and a read-only <code>deletedAt</code> override that adds nothing, since no cart has it).
      </p>
      <p class="text-muted">
        The address fields are not required (the address may be absent), an untouched <code>null</code> address saves as <code>null</code>, and the edited cart is a sample, so its own fields always get an input.
      </p>
    </div>

    <USeparator class="my-8" />

    <div class="space-y-12">
      <section>
        <h2 class="text-2xl font-semibold mb-4">
          Edit a Cart
        </h2>
        <UTabs
          v-model="selectedId"
          :items="carts.map(cart => ({ label: String(cart.customer), value: String(cart._id) }))"
          :content="false"
          class="mb-6 w-fit"
        />
        <FUAutoForm
          :key="selectedId"
          v-model="editing"
          :data="carts"
          :overrides="overrides"
          @data-saved="save"
        />
      </section>

      <section>
        <h2 class="text-2xl font-semibold mb-4">
          Changes
        </h2>
        <p class="text-muted mb-4">
          <code>diffFormValue(original, edited)</code> - dotted paths for a partial update. Saving stores <code>mergeFormValue(original, edited)</code>.
        </p>
        <pre
          data-testid="changes"
          class="text-sm bg-muted rounded p-4 overflow-auto"
        >{{ JSON.stringify(changes, null, 2) }}</pre>
        <pre
          data-testid="stored"
          class="text-sm bg-muted rounded p-4 overflow-auto mt-4"
        >{{ JSON.stringify(original, null, 2) }}</pre>
      </section>
    </div>
  </UContainer>
</template>

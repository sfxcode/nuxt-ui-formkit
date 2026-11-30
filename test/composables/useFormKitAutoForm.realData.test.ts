import type { AutoFormOverrides } from '../../src/runtime/composables/useFormKitAutoForm'
import { describe, expect, it } from 'vitest'
import { inferFormSchemaFromSamples } from '../../src/runtime/composables/useFormKitAutoForm'

// Irregular samples as nuxt-ui-mongocamp met them in its `test_cart`
// collection (plan 21): a sub-document that is `null` in some documents,
// a field that is `null` everywhere.
interface InferredNode {
  $formkit?: string
  name?: string
  validation?: string
  disabled?: boolean
  help?: string
  children?: InferredNode[]
  [key: string]: unknown
}

const carts = [
  { customer: 'Ann', shippingAddress: null, notes: null },
  { customer: 'Bob', shippingAddress: { line1: 'Main St 1', city: 'Berlin' }, notes: null },
]

function infer(samples: Record<string, unknown>[], overrides?: AutoFormOverrides) {
  return inferFormSchemaFromSamples(samples, overrides) as InferredNode[]
}

function byName(nodes: InferredNode[], name: string) {
  return nodes.find(node => node.name === name)
}

describe('inferFormSchemaFromSamples with irregular samples (plan 21)', () => {
  it('case 2: fields of a group that is null in some samples are not required', () => {
    const group = byName(infer(carts), 'shippingAddress')!
    expect(group.$formkit).toBe('group')
    expect(group.children!.map(child => child.validation)).toEqual([undefined, undefined])
  })

  it('case 2: a group present in every sample keeps its required fields', () => {
    const group = byName(infer([
      { address: { city: 'Berlin' } },
      { address: { city: 'Hamburg' } },
    ]), 'address')!
    expect(group.children![0]!.validation).toBe('required')
  })

  it('case 3: a field null in every sample gets no input (type unknown)', () => {
    expect(byName(infer(carts), 'notes')).toBeUndefined()
  })

  it('case 5: a readonly override for an absent path adds no input', () => {
    const nodes = infer(carts, { createdAt: 'readonly', updatedAt: { readonly: true, help: 'Set by the server' } })
    expect(byName(nodes, 'updatedAt')).toBeUndefined()
    expect(byName(nodes, 'createdAt')).toBeUndefined()
  })

  it('case 5: a readonly override for a present path disables the inferred input', () => {
    const nodes = infer(carts, { customer: 'readonly' })
    const customer = byName(nodes, 'customer')!
    expect(customer.$formkit).toBe('nuxtUIInput')
    expect(customer.disabled).toBe(true)
  })
})

describe('nullable groups, nested and in repeaters (plan 21, phase 2)', () => {
  it('a group nested inside a sometimes-null group is optional all the way down', () => {
    const geo = byName(byName(infer([
      { address: { city: 'Berlin', geo: { lat: 1 } } },
      { address: null },
    ]), 'address')!.children!, 'geo')!
    expect(geo.children![0]!.validation).toBeUndefined()
  })

  it('a nested group null in some samples makes only its own fields optional', () => {
    const address = byName(infer([
      { address: { city: 'Berlin', geo: { lat: 1 } } },
      { address: { city: 'Hamburg', geo: null } },
    ]), 'address')!
    expect(byName(address.children!, 'city')!.validation).toBe('required')
    expect(byName(address.children!, 'geo')!.children![0]!.validation).toBeUndefined()
  })

  it('a repeater null in some samples is not required, its row fields keep their rules', () => {
    const items = byName(infer([
      { items: [{ sku: 'a' }] },
      { items: null },
    ]), 'items')!
    expect(items.$formkit).toBe('nuxtUIRepeater')
    expect(items.validation).toBeUndefined()
    expect(items.children![0]!.validation).toBe('required')
  })
})

describe('nullable objects in valibot and zod schemas (plan 21, phase 2)', () => {
  it('valibot: fields of a nullable object are not required, its other rules stay', async () => {
    const v = await import('valibot')
    const { inferFormSchemaFromValibot } = await import('../../src/runtime/composables/useFormKitAutoForm')
    const nodes = inferFormSchemaFromValibot(v.object({
      address: v.nullable(v.object({ city: v.string(), email: v.pipe(v.string(), v.email()) })),
      billing: v.object({ city: v.string() }),
    })) as InferredNode[]
    expect(byName(nodes, 'address')!.children!.map(c => c.validation)).toEqual([undefined, 'email'])
    expect(byName(nodes, 'billing')!.children![0]!.validation).toBe('required')
  })

  it('zod: fields of an optional object are not required', async () => {
    const { z } = await import('zod')
    const { inferFormSchemaFromZod } = await import('../../src/runtime/composables/useFormKitAutoForm')
    const nodes = inferFormSchemaFromZod(z.object({ address: z.object({ city: z.string() }).optional() })) as InferredNode[]
    expect(byName(nodes, 'address')!.children![0]!.validation).toBeUndefined()
  })
})

describe('readonly overrides (plan 21, phase 6)', () => {
  it('the object form keeps the inferred type and adds the help text', () => {
    const customer = byName(infer(carts, { customer: { readonly: true, help: 'Set by the server' } }), 'customer')!
    expect(customer).toMatchObject({ $formkit: 'nuxtUIInput', disabled: true, help: 'Set by the server' })
    expect(customer).not.toHaveProperty('readonly')
  })

  it('reaches nested fields, and a plain object override for an absent path still adds a field', () => {
    const nodes = infer(carts, { 'shippingAddress.city': 'readonly', 'coupon': { label: 'Coupon' } })
    expect(byName(byName(nodes, 'shippingAddress')!.children!, 'city')!.disabled).toBe(true)
    expect(byName(nodes, 'coupon')).toMatchObject({ $formkit: 'nuxtUIInput', label: 'Coupon' })
  })
})

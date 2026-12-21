import { CalendarDate } from '@internationalized/date'
import { describe, expect, it } from 'vitest'
import { emptyGroupsToNull, nullGroupsToObjects, schemaGroupPaths } from '../../src/runtime/utils/nullGroups'

const schema = [
  { $formkit: 'nuxtUIInput', name: 'customer' },
  { $el: 'div', children: [
    { $formkit: 'group', name: 'address', children: [
      { $formkit: 'nuxtUIInput', name: 'city' },
      { $formkit: 'group', name: 'geo', children: [{ $formkit: 'nuxtUIInputNumber', name: 'lat' }] },
    ] },
  ] },
  { $formkit: 'nuxtUIRepeater', name: 'items', children: [
    { $formkit: 'group', name: 'dimensions', children: [{ $formkit: 'nuxtUIInputNumber', name: 'width' }] },
  ] },
]

describe('schemaGroupPaths', () => {
  it('finds nested groups through layout elements but not inside repeater rows', () => {
    expect(schemaGroupPaths(schema)).toEqual([['address'], ['address', 'geo']])
  })

  it('finds groups inside the then and else branches of a conditional', () => {
    const conditional = [
      { if: '$x', then: { $formkit: 'group', name: 'a', children: [] }, else: [{ $formkit: 'group', name: 'b', children: [] }] },
      { if: '$y', then: [{ $el: 'div', children: [{ $formkit: 'group', name: 'c', children: [] }] }], else: 'text' },
    ]
    expect(schemaGroupPaths(conditional)).toEqual([['a'], ['b'], ['c']])
    expect(nullGroupsToObjects({ a: null, b: null, c: null }, conditional).value).toEqual({ a: {}, b: {}, c: {} })
  })
})

describe('nullGroupsToObjects', () => {
  it('replaces a null group with an object without mutating the input', () => {
    const value = { customer: 'Ann', address: null }
    const result = nullGroupsToObjects(value, schema)
    expect(result.value).toEqual({ customer: 'Ann', address: {} })
    expect(result.paths).toEqual([['address']])
    expect(value.address).toBeNull()
  })

  it('maps a nested null group and keeps the identity of untouched branches', () => {
    const items = [{ dimensions: null }]
    const value = { address: { city: 'Berlin', geo: null }, items }
    const result = nullGroupsToObjects(value, schema)
    expect(result.value.address).toEqual({ city: 'Berlin', geo: {} })
    expect(result.paths).toEqual([['address', 'geo']])
    expect(result.value.items).toBe(items)
  })

  it('returns the same object when no group is null', () => {
    const value = { customer: 'Bob', address: { city: 'Berlin' } }
    expect(nullGroupsToObjects(value, schema).value).toBe(value)
  })
})

describe('emptyGroupsToNull', () => {
  it('puts null back for a group that stayed empty, and for its emptied parent', () => {
    const value = { customer: 'Ann', address: { city: '', geo: { lat: undefined } } }
    expect(emptyGroupsToNull(value, [['address'], ['address', 'geo']]).address).toBeNull()
  })

  it('keeps a group the user filled in', () => {
    const value = { address: { city: 'Hamburg', geo: { lat: undefined } } }
    const result = emptyGroupsToNull(value, [['address'], ['address', 'geo']])
    expect(result.address).toEqual({ city: 'Hamburg', geo: null })
  })

  it('treats dates and numbers as values, not as empty groups', () => {
    const due = new CalendarDate(2026, 12, 1)
    expect(emptyGroupsToNull({ address: { due } }, [['address']]).address).toEqual({ due })
    expect(emptyGroupsToNull({ address: { lat: 0 } }, [['address']]).address).toEqual({ lat: 0 })
  })

  it('returns the same object when there is nothing to map', () => {
    const value = { address: { city: 'Berlin' } }
    expect(emptyGroupsToNull(value, [])).toBe(value)
    expect(emptyGroupsToNull(value, [['address']])).toBe(value)
  })
})

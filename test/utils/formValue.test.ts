import { CalendarDate, Time } from '@internationalized/date'
import { describe, expect, it } from 'vitest'
import { diffFormValue, isSameFormValue, mergeFormValue } from '../../src/runtime/utils/formValue'

// Cases ported from nuxt-ui-mongocamp's `documentDiff` (plan 21, phase 8),
// without its Extended JSON rules. One difference by design: a key missing
// from the edited value was not in the form and is left alone; a cleared field
// is `undefined`.
const diff = diffFormValue

describe('diffFormValue', () => {
  it('reports nothing for identical values', () => {
    expect(diff({ name: 'x', n: 1 }, { name: 'x', n: 1 })).toEqual({ set: {}, unset: [], unaddressable: [], hasChanges: false })
  })

  it('sets only the changed top-level fields', () => {
    expect(diff({ name: 'a', n: 1, keep: true }, { name: 'b', n: 1, keep: true }).set).toEqual({ name: 'b' })
  })

  it('descends into nested objects and sets dotted leaves, adding new nested fields', () => {
    expect(diff({ nested: { x: 1, y: 2 } }, { nested: { x: 1, y: 3 } }).set).toEqual({ 'nested.y': 3 })
    expect(diff({ a: { b: { c: 1 } } }, { a: { b: { c: 2, d: 5 } } }).set).toEqual({ 'a.b.c': 2, 'a.b.d': 5 })
  })

  it('replaces an array as a whole, however little of it changed', () => {
    expect(diff({ tags: [1, 2, 3] }, { tags: [1, 2] }).set).toEqual({ tags: [1, 2] })
    expect(diff({ tags: [{ a: 1 }] }, { tags: [{ a: 2 }] }).set).toEqual({ tags: [{ a: 2 }] })
  })

  it('unsets cleared fields by dotted path, and leaves fields the form did not have alone', () => {
    const changes = diff({ gone: 1, nested: { x: 1, y: 2 }, cleared: 'x' }, { nested: { x: 1, y: undefined }, cleared: undefined })
    expect(changes.set).toEqual({})
    expect(changes.unset.sort()).toEqual(['cleared', 'nested.y'])
  })

  it('keeps null as a value instead of removing the field', () => {
    expect(diff({ n: 1 }, { n: null }).set).toEqual({ n: null })
  })

  it('compares dates by value: Date, ISO timestamps with and without milliseconds, CalendarDate', () => {
    expect(diff({ at: '2024-01-01T00:00:00.000Z' }, { at: new Date('2024-01-01T00:00:00.000Z') }).hasChanges).toBe(false)
    expect(diff({ at: '2025-05-05T12:00:00Z' }, { at: '2025-05-05T12:00:00.000Z' }).hasChanges).toBe(false)
    expect(diff({ due: new CalendarDate(2026, 12, 1) }, { due: new CalendarDate(2026, 12, 1) }).hasChanges).toBe(false)
    expect(diff({ due: new CalendarDate(2026, 12, 1) }, { due: new CalendarDate(2026, 12, 2) }).set).toEqual({ due: new CalendarDate(2026, 12, 2) })
    expect(diff({ at: '2025-05-05T12:00:00Z' }, { at: '2025-05-05T12:00:00.001Z' }).hasChanges).toBe(true)
  })

  it('does not treat other strings as dates', () => {
    expect(diff({ s: '2025-05-05' }, { s: '2025-05-05T00:00:00Z' }).set).toEqual({ s: '2025-05-05T00:00:00Z' })
    expect(diff({ s: '2025-05-05T00:00:00' }, { s: '2025-05-05T00:00:00Z' }).set).toEqual({ s: '2025-05-05T00:00:00Z' })
  })

  it('sets a whole object when the other side is not an object, or nothing was there', () => {
    expect(diff({ a: 1 }, { a: { b: 2 } }).set).toEqual({ a: { b: 2 } })
    expect(diff({ a: { b: 2 } }, { a: 1 }).set).toEqual({ a: 1 })
    expect(diff({}, { meta: { by: 'u' } }).set).toEqual({ meta: { by: 'u' } })
  })

  it('does not descend into objects whose keys cannot be dotted paths - the whole object is set', () => {
    expect(diff({ weird: { 'a.b': 1 } }, { weird: { 'a.b': 2 } }).set).toEqual({ weird: { 'a.b': 2 } })
  })

  it('reports a changed top-level key that cannot be addressed', () => {
    const changes = diff({ 'a.b': 1, '$x': 1 }, { 'a.b': 2, '$x': 2 })
    expect(changes.unaddressable.sort()).toEqual(['$x', 'a.b'])
    expect(changes.hasChanges).toBe(true)
  })
})

describe('mergeFormValue', () => {
  it('keeps fields the form did not render and nested siblings', () => {
    const original = { _id: 'a', name: 'x', address: { city: 'Berlin', zip: '10115' }, tags: ['a'] }
    expect(mergeFormValue(original, { name: 'y', address: { city: 'Hamburg' } }))
      .toEqual({ _id: 'a', name: 'y', address: { city: 'Hamburg', zip: '10115' }, tags: ['a'] })
  })

  it('lets a cleared field win, replaces arrays and does not mutate', () => {
    const original = { name: 'x', tags: ['a', 'b'] }
    const merged = mergeFormValue(original, { name: undefined, tags: ['c'] })
    expect(merged).toEqual({ name: undefined, tags: ['c'] })
    expect(original).toEqual({ name: 'x', tags: ['a', 'b'] })
  })

  it('diff of the original against the edited value describes the merge', () => {
    const original = { name: 'x', address: { city: 'Berlin', zip: '10115' } }
    const edited = { address: { city: 'Hamburg' } }
    const changes = diffFormValue(original, edited)
    type Tree = Record<string, unknown>
    const applied = structuredClone(original) as Tree
    for (const [path, value] of Object.entries(changes.set)) {
      const keys = path.split('.')
      const parent = keys.slice(0, -1).reduce<Tree>((target, key) => target[key] as Tree, applied)
      parent[keys.at(-1)!] = value
    }
    expect(applied).toEqual(mergeFormValue(original, edited))
  })
})

describe('isSameFormValue', () => {
  it('compares plain objects by content regardless of key order', () => {
    expect(isSameFormValue({ a: 1, b: [1, { c: 2 }] }, { b: [1, { c: 2 }], a: 1 })).toBe(true)
  })

  it('treats equal Time values as the same and different ones as changed', () => {
    expect(isSameFormValue(new Time(9, 30), new Time(9, 30))).toBe(true)
    expect(isSameFormValue(new Time(9, 30), new Time(9, 31))).toBe(false)
    expect(diffFormValue({ at: new Time(9, 30) }, { at: new Time(9, 30) }).hasChanges).toBe(false)
  })
})

describe('diffFormValue with unaddressable nested keys', () => {
  it('sets the merged object so keys the form lacks are kept', () => {
    const changes = diffFormValue({ meta: { 'a.b': 1, 'c': 2 } }, { meta: { c: 3 } })
    expect(changes.set).toEqual({ meta: { 'a.b': 1, 'c': 3 } })
    expect(changes.hasChanges).toBe(true)
  })
})

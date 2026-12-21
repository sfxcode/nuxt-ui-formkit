import { Time } from '@internationalized/date'
import { isDateValue } from './dateValueConversion'

// A form inferred from samples, or written for a few fields, only covers part
// of a stored record. Saving it back needs the fields it did not render
// (`mergeFormValue`, for a full replace) or just what changed
// (`diffFormValue`, for a partial update like MongoDB's `$set`/`$unset`).
//
// Key semantics, shared by both: a key missing from the edited value was not
// in the form and is left alone; a key present with `undefined` is a field
// the user cleared; `null` is a value.

export interface FormValueChanges {
  /**
   * Changed leaves by dotted path; a changed array or a new sub-object is set
   * whole, as is an object with unaddressable keys (merged over its original).
   */
  set: Record<string, unknown>
  /** Dotted paths of fields the form cleared (`undefined`). */
  unset: string[]
  /**
   * Changed top-level keys a dotted update cannot address (empty, containing
   * `.`, or starting with `$`) - save the whole value instead. Deeper down,
   * an object with such keys is set whole at its parent path.
   */
  unaddressable: string[]
  hasChanges: boolean
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null)
    return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

// Only full timestamps with an explicit zone name one instant; `2025-05-05`
// or a timestamp without zone are compared as plain text.
const FULL_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/

function instant(value: unknown): number | undefined {
  if (value instanceof Date)
    return value.getTime()
  if (typeof value === 'string' && FULL_TIMESTAMP.test(value))
    return Date.parse(value)
  return undefined
}

function isUnsafeKey(key: string): boolean {
  return key === '' || key.includes('.') || key.startsWith('$')
}

/**
 * Deep equality for form values: arrays and plain objects by content, dates
 * by value - a `Date` and an ISO timestamp (or two ISO spellings, with and
 * without `.000`) of the same instant are equal.
 */
export function isSameFormValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b))
    return true
  const [instantA, instantB] = [instant(a), instant(b)]
  if (instantA !== undefined && instantB !== undefined)
    return instantA === instantB
  if (isDateValue(a) && isDateValue(b))
    return a.constructor === b.constructor && a.toString() === b.toString()
  if (a instanceof Time && b instanceof Time)
    return a.compare(b) === 0
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((entry, index) => isSameFormValue(entry, b[index]))
  if (isPlainObject(a) && isPlainObject(b)) {
    const keys = new Set([...Object.keys(a), ...Object.keys(b)])
    for (const key of keys) {
      if (!isSameFormValue(a[key], b[key]))
        return false
    }
    return true
  }
  return false
}

/**
 * The edited value over the original: every key the edited value has wins
 * (sub-objects are merged key by key), every key it lacks keeps its original
 * value. Neither input is mutated; untouched branches keep their identity.
 */
export function mergeFormValue<T extends Record<string, unknown>>(original: T, edited: Record<string, unknown>): T {
  if (!isPlainObject(original))
    return { ...edited } as T
  const result: Record<string, unknown> = { ...original }
  for (const [key, value] of Object.entries(edited)) {
    const before = original[key]
    result[key] = isPlainObject(value) && isPlainObject(before) ? mergeFormValue(before, value) : value
  }
  return result as T
}

/**
 * What a partial update has to change to turn `original` into
 * `mergeFormValue(original, edited)`.
 */
export function diffFormValue(original: Record<string, unknown>, edited: Record<string, unknown>): FormValueChanges {
  const changes: FormValueChanges = { set: {}, unset: [], unaddressable: [], hasChanges: false }
  const canDescend = (before: unknown, after: unknown): before is Record<string, unknown> =>
    isPlainObject(before) && isPlainObject(after)
    && ![...Object.keys(before), ...Object.keys(after)].some(isUnsafeKey)
  const walk = (before: unknown, after: Record<string, unknown>, prefix: string[]) => {
    for (const [key, value] of Object.entries(after)) {
      const previous = isPlainObject(before) ? before[key] : undefined
      if (isSameFormValue(previous, value))
        continue
      const path = [...prefix, key]
      // Only reachable at the top level: deeper objects with such keys are not descended into.
      if (isUnsafeKey(key)) {
        changes.unaddressable.push(path.join('.'))
        continue
      }
      if (canDescend(previous, value)) {
        walk(previous, value as Record<string, unknown>, path)
        continue
      }
      if (value === undefined)
        changes.unset.push(path.join('.'))
      else if (isPlainObject(previous) && isPlainObject(value))
        // Not descended into (unsafe keys): set the merged object so keys the form lacks survive.
        changes.set[path.join('.')] = mergeFormValue(previous, value)
      else
        changes.set[path.join('.')] = value
    }
  }
  walk(original, edited, [])
  changes.hasChanges = Object.keys(changes.set).length > 0 || changes.unset.length > 0 || changes.unaddressable.length > 0
  return changes
}

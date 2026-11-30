import type { FormKitNode } from '@formkit/core'
import { eq } from '@formkit/utils'

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null)
    return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/**
 * A select with `valueKey` stores the item's key (`'ber'`), but a starting
 * value saved as the whole item (`{ label: 'Berlin', value: 'ber' }`) stayed
 * an object, so the field's value was a string or an object depending on
 * where it came from. This input hook keeps it the key, for the initial value
 * too (definition features run before FormKit's first `input`).
 *
 * `defaultKey` is the component's own default (`USelect` binds `value`
 * unless told otherwise; `USelectMenu`/`UInputMenu` bind the item).
 */
export function createValueKeyFeature(defaultKey?: string) {
  return (node: FormKitNode) => {
    node.hook.input((value, next) => {
      const key = (node.props.valueKey as string | undefined) ?? defaultKey
      if (!key)
        return next(value)
      const toKey = (entry: unknown) => isPlainObject(entry) && key in entry ? entry[key] : entry
      const normalised = Array.isArray(value) ? value.map(toKey) : toKey(value)
      if (!node.isCreated && !eq(value, normalised))
        correctInitialSnapshots(node, value, normalised)
      return next(normalised)
    })
  }
}

// The form snapshotted its initial value (`props._init`, what `dirty` is
// compared to) with the object before this field normalised it, so the form
// would count as edited on open. Runs during the field's first input - the
// node is already attached to its parent then, and the parent has not
// committed the new value yet (FormKit's "touched" dirty flag never resets).
function correctInitialSnapshots(node: FormKitNode, from: unknown, to: unknown) {
  for (let ancestor = node.parent; ancestor; ancestor = ancestor.parent) {
    const path = node.address.slice(ancestor.address.length)
    const init = ancestor.props._init
    if (eq(getAt(init, path), from))
      ancestor.props._init = setAt(init, path, to)
  }
}

type Key = string | number

function getAt(value: unknown, path: Key[]): unknown {
  let current = value
  for (const key of path) {
    if (typeof current !== 'object' || current === null)
      return undefined
    current = (current as Record<Key, unknown>)[key]
  }
  return current
}

// Copy-on-write, so the snapshot object FormKit holds elsewhere is untouched.
function setAt(value: unknown, path: Key[], next: unknown): unknown {
  if (path.length === 0)
    return next
  const [key, ...rest] = path
  const copy = Array.isArray(value) ? [...value] : { ...(value as Record<Key, unknown>) }
  ;(copy as Record<Key, unknown>)[key!] = setAt((value as Record<Key, unknown>)?.[key!], rest, next)
  return copy
}

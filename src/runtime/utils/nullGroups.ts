import type { FormKitSchemaDefinition } from '@formkit/core'

// A FormKit `group` (and the multi-step types, which are groups too) refuses a
// `null` value: `Cannot set <name> to non object value: null` (E107) while the
// node is created, so a form whose value has `null` where the schema has a
// group never opens. Data from document stores holds exactly that for an
// absent sub-document. These helpers map it at the model boundary: `null`
// becomes `{}` going into the form and an untouched group becomes `null`
// again coming out.

/** Paths (as key lists) of the groups that held `null` in the value. */
export type NullGroupPaths = string[][]

const GROUP_TYPES = new Set(['group', 'nuxtUIMultiStep', 'nuxtUIStep', 'formMultiStep', 'formStep'])
// Their children are rows of an array value, not keys of the parent object.
const LIST_TYPES = new Set(['list', 'nuxtUIRepeater', 'formRepeater'])

type SchemaNodeLike = Record<string, unknown>

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null)
    return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

/**
 * The key paths of every group node in a schema. Layout elements (`$el`,
 * `$cmp`) are walked through without adding a key; list/repeater rows are
 * not entered (their values are arrays).
 */
export function schemaGroupPaths(schema: FormKitSchemaDefinition | null | undefined): string[][] {
  const paths: string[][] = []
  const walk = (nodes: unknown, prefix: string[]) => {
    if (Array.isArray(nodes)) {
      for (const node of nodes)
        walk(node, prefix)
      return
    }
    if (!isPlainObject(nodes))
      return
    const node = nodes as SchemaNodeLike
    const type = node.$formkit
    if (typeof type === 'string') {
      if (LIST_TYPES.has(type))
        return
      if (GROUP_TYPES.has(type) && typeof node.name === 'string') {
        const path = [...prefix, node.name]
        paths.push(path)
        walk(node.children, path)
      }
      return
    }
    walk(node.children, prefix)
    // `{ if, then, else }` branches are schema nodes, a node, an array or a string.
    walk(node.then, prefix)
    walk(node.else, prefix)
  }
  walk(schema, [])
  return paths
}

/**
 * Replaces `null` with `{}` at every group path of `schema`, so FormKit can
 * create the group. Returns the original object when nothing was `null`
 * (identity kept); otherwise the objects along each changed path are copied,
 * the input is never mutated. `paths` feeds `emptyGroupsToNull`.
 */
export function nullGroupsToObjects<T extends Record<string, unknown>>(
  value: T,
  schema: FormKitSchemaDefinition | null | undefined,
): { value: T, paths: NullGroupPaths } {
  const paths: NullGroupPaths = []
  if (!isPlainObject(value))
    return { value, paths }
  let result: Record<string, unknown> = value
  // Shortest paths first: once an outer `null` is `{}`, its inner groups are
  // `undefined`, which FormKit accepts, so they are not recorded.
  const groupPaths = schemaGroupPaths(schema).sort((a, b) => a.length - b.length)
  for (const path of groupPaths) {
    const parentPath = path.slice(0, -1)
    const parent = getAt(result, parentPath)
    const key = path.at(-1)!
    if (isPlainObject(parent) && parent[key] === null) {
      result = setAt(result, path, {})
      paths.push(path)
    }
  }
  return { value: result as T, paths }
}

/**
 * Puts `null` back at every path from `nullGroupsToObjects` whose group is
 * still empty (all leaves `undefined`, `null`, `''` or `[]`). A group the user
 * filled in stays an object. Returns the original object when nothing changes.
 */
export function emptyGroupsToNull<T extends Record<string, unknown>>(value: T, paths: NullGroupPaths): T {
  if (!isPlainObject(value) || paths.length === 0)
    return value
  let result: Record<string, unknown> = value
  // Deepest first, so an emptied inner group lets its parent count as empty.
  for (const path of [...paths].sort((a, b) => b.length - a.length)) {
    const group = getAt(result, path)
    if (group !== null && isEmptyValue(group))
      result = setAt(result, path, null)
  }
  return result as T
}

function isEmptyValue(value: unknown): boolean {
  if (value === undefined || value === null || value === '')
    return true
  if (Array.isArray(value))
    return value.length === 0
  if (isPlainObject(value))
    return Object.values(value).every(isEmptyValue)
  // Numbers, booleans, dates and other class instances are values.
  return false
}

function getAt(value: unknown, path: string[]): unknown {
  let current = value
  for (const key of path) {
    if (!isPlainObject(current))
      return undefined
    current = current[key]
  }
  return current
}

// Copy-on-write along the path; everything off the path keeps its identity.
function setAt(value: Record<string, unknown>, path: string[], next: unknown): Record<string, unknown> {
  const [key, ...rest] = path
  const child = value[key!]
  return {
    ...value,
    [key!]: rest.length === 0 ? next : setAt(isPlainObject(child) ? child : {}, rest, next),
  }
}

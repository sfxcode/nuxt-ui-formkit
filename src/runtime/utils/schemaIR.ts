import { warn as logWarn } from './log'

// Library-neutral view of one schema entry. The valibot and zod adapters
// each read their library's schema structurally (no imports) and produce
// this; the shared inference code consumes only this. Internal - not
// re-exported, and kept out of `composables/` (an auto-import dir).

// Adapters stop descending here and treat anything deeper as unsupported - a
// backstop for cyclic schemas whose identity doesn't repeat on the way down.
export const MAX_SCHEMA_DEPTH = 32

/** Dev-only: once per inference, name the first path cut off by MAX_SCHEMA_DEPTH. */
export function warnSchemaTruncated(paths: string[]): void {
  if (import.meta.dev && paths.length) {
    logWarn(`Inferred schema is deeper than ${MAX_SCHEMA_DEPTH} levels, so fields below "${paths[0]}" are ignored${paths.length > 1 ? ` (${paths.length} paths cut)` : ''}.`)
  }
}

export type SchemaIRKind = 'string' | 'number' | 'boolean' | 'date' | 'array' | 'object' | 'unsupported'

export interface SchemaIRRules {
  format?: 'email' | 'url'
  minLength?: number
  maxLength?: number
  min?: number
  max?: number
}

export interface SchemaIR {
  kind: SchemaIRKind
  /** False for optional/nullable/nullish wrappers (and zod `default`). */
  required: boolean
  /** The already-resolved default; adapters own where it lives in the library's schema. */
  default?: unknown
  rules: SchemaIRRules
  /** `kind: 'object'` only. */
  shape?: Record<string, SchemaIR>
  /** `kind: 'array'` only. */
  element?: SchemaIR
}

/** An array whose element is an object with a known shape becomes a repeater. */
export function isRepeaterItem(ir: SchemaIR): ir is SchemaIR & { kind: 'array', element: SchemaIR & { kind: 'object', shape: Record<string, SchemaIR> } } {
  return ir.kind === 'array' && ir.element?.kind === 'object' && !!ir.element.shape
}

const KINDS = new Set<SchemaIRKind>(['string', 'number', 'boolean', 'date', 'array', 'object'])

/** What an adapter reads out of its library's schema; `convertSchema` does the rest. */
export interface SchemaReader<S extends object> {
  /** Strips optional/nullable/default wrappers; `defaultValue` is the already-resolved default. */
  unwrap: (entry: S) => { schema: S, required: boolean, defaultValue?: unknown }
  type: (schema: S) => string
  rules: (schema: S, kind: SchemaIRKind) => SchemaIRRules
  /** `kind: 'object'`: the property schemas, if any. */
  shape: (schema: S) => Record<string, S> | undefined
  /** `kind: 'array'`: the element schema, if any. */
  element: (schema: S) => S | undefined
}

/**
 * The library-independent walk shared by the adapters. `seen` holds the
 * schemas on the *current path* (added before descending, removed after), so a
 * cycle becomes an unsupported leaf while a schema merely reused by sibling
 * fields still converts in full.
 */
export function convertSchema<S extends object>(entry: S, reader: SchemaReader<S>): SchemaIR {
  const cut: string[] = []
  const ir = convert(entry, reader, new Set(), 0, '', cut)
  warnSchemaTruncated(cut)
  return ir
}

function convert<S extends object>(entry: S, reader: SchemaReader<S>, seen: Set<object>, depth: number, path: string, cut: string[]): SchemaIR {
  const { schema, required, defaultValue } = reader.unwrap(entry)
  if (depth >= MAX_SCHEMA_DEPTH && !seen.has(schema)) {
    cut.push(path)
  }
  if (seen.has(schema) || depth >= MAX_SCHEMA_DEPTH) {
    return { kind: 'unsupported', required, rules: {} }
  }
  const type = reader.type(schema)
  const kind: SchemaIRKind = KINDS.has(type as SchemaIRKind) ? type as SchemaIRKind : 'unsupported'
  const ir: SchemaIR = { kind, required, rules: reader.rules(schema, kind) }
  if (defaultValue !== undefined) {
    ir.default = defaultValue
  }
  seen.add(schema)
  try {
    const shape = kind === 'object' ? reader.shape(schema) : undefined
    if (shape) {
      ir.shape = Object.fromEntries(Object.entries(shape).map(([key, value]) => [key, convert(value, reader, seen, depth + 1, path ? `${path}.${key}` : key, cut)]))
    }
    const element = kind === 'array' ? reader.element(schema) : undefined
    if (element) {
      ir.element = convert(element, reader, seen, depth + 1, `${path}[]`, cut)
    }
  }
  finally {
    seen.delete(schema)
  }
  return ir
}

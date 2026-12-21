import type { ValibotLikeSchema } from '../composables/useFormKitAutoForm'
import type { SchemaIR, SchemaIRRules, SchemaReader } from './schemaIR'
import { convertSchema } from './schemaIR'

// Reads a Valibot 1.x schema structurally (no valibot import) into the
// library-neutral `SchemaIR`. Every valibot-specific access path lives here.

const OPTIONAL_WRAPPER_TYPES = new Set(['optional', 'nullable', 'nullish', 'exact_optional'])

function rulesFromPipe(schema: ValibotLikeSchema): SchemaIRRules {
  const rules: SchemaIRRules = {}
  for (const entry of schema.pipe ?? []) {
    if (entry.kind !== 'validation') {
      continue
    }
    const requirement = entry.requirement
    if (entry.type === 'email' || entry.type === 'url') {
      rules.format = entry.type
    }
    else if (typeof requirement === 'number') {
      // Repeated bounds all have to hold, so the tightest one is equivalent.
      if (entry.type === 'min_length' || entry.type === 'length') {
        rules.minLength = rules.minLength === undefined ? requirement : Math.max(rules.minLength, requirement)
      }
      if (entry.type === 'max_length' || entry.type === 'length') {
        rules.maxLength = rules.maxLength === undefined ? requirement : Math.min(rules.maxLength, requirement)
      }
      if (entry.type === 'min_value') {
        rules.min = rules.min === undefined ? requirement : Math.max(rules.min, requirement)
      }
      else if (entry.type === 'max_value') {
        rules.max = rules.max === undefined ? requirement : Math.min(rules.max, requirement)
      }
    }
  }
  return rules
}

// Real valibot recursion goes through `lazy` (already unsupported), so the
// shared cycle guard is a backstop.
const reader: SchemaReader<ValibotLikeSchema> = {
  unwrap(entry) {
    let schema = entry
    let required = true
    while (OPTIONAL_WRAPPER_TYPES.has(schema.type) && schema.wrapped) {
      required = false
      schema = schema.wrapped
    }
    // Only the outermost wrapper's default counts; an inner one is never read.
    // valibot stores it as a value or a factory function (resolved like getDefault).
    const raw: unknown = entry.default
    const defaultValue = typeof raw === 'function' ? (raw as (...args: unknown[]) => unknown)(undefined, undefined) : raw
    return { schema, required, defaultValue }
  },
  type: schema => schema.type,
  rules: schema => rulesFromPipe(schema),
  shape: schema => schema.entries,
  element: schema => schema.item,
}

export function valibotToIR(entry: ValibotLikeSchema): SchemaIR {
  return convertSchema(entry, reader)
}

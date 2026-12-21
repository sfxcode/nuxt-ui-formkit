import type { FormKitNode } from '@formkit/core'
import { camelize } from 'vue'
import { diagnosticsActive, warnOnce } from '../../utils/diagnostics'

// Props FormKit itself routes by name (`*Icon`, `*Class`, `*-visibility`, ...) never reach `attrs`, so a
// misspelling of those is not detected - only plain attributes are checked.
// Attributes that are meant to fall through to the DOM/Nuxt UI component, never typos of a prop.
const PASS_THROUGH = /^(?:class|style|id|name|type|role|title|lang|dir|hidden|tabindex|readonly|disabled|required|form|data-.*|aria-.*|on[A-Z].*|on-.*|ref|key|innerClass|outerClass|minlength|maxlength|min|max|step|cols|rows|pattern|accept|multiple|autocomplete|autofocus|inputmode|enterkeyhint|spellcheck|wrap|list)$/

// Matched on the registered type name (`nuxtUICheckbox`, or `formCheckbox` under the `form` prefix).
const BOOLEAN_TYPES = /^(?:nuxtUI|form)(?:Checkbox|Switch)$/
const DATE_TYPES = /^(?:nuxtUI|form)(?:Calendar|InputDate)$/

function distance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0] as number
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j] as number
      row[j] = Math.min(tmp + 1, (row[j - 1] as number) + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length] as number
}

/** Names of the rules in a FormKit `validation` value: `'required|length:5'`, `[['required'], ['length', 5]]`. */
export function validationRuleNames(validation: unknown): string[] {
  const clean = (name: string) => name.replace(/^[?(]+/, '').split(':')[0]?.trim() ?? ''
  if (typeof validation === 'string')
    return validation.split('|').map(clean).filter(Boolean)
  if (Array.isArray(validation))
    return validation.map(rule => clean(String(Array.isArray(rule) ? rule[0] : rule))).filter(Boolean)
  return []
}

function checkTypos(node: FormKitNode, label: string): void {
  const declared = (node.props.definition?.props ?? []) as string[]
  const attrs = (node.props.attrs ?? {}) as Record<string, unknown>
  for (const key of Object.keys(attrs)) {
    if (PASS_THROUGH.test(key))
      continue
    const name = camelize(key)
    if (declared.includes(name) || name.length < 4)
      continue
    // Short names are one edit from many unrelated props, so they get a tighter limit.
    const limit = name.length < 7 ? 1 : 2
    const near = declared.find(prop => distance(name.toLowerCase(), prop.toLowerCase()) <= limit)
    if (near) {
      warnOnce(`typo:${label}:${key}`, `"${node.name}" (${label}): "${key}" is not a prop of this input - did you mean "${near}"? It is passed on as a plain attribute and is probably ignored.`)
    }
  }
}

function checkRequiredBoolean(node: FormKitNode, label: string): void {
  if (validationRuleNames(node.props.validation).includes('required')) {
    warnOnce(`required:${label}:${node.name}`, `"${node.name}" (${label}) uses the "required" rule, which never fails for a boolean false. Use validation="accepted" to require it to be checked.`)
  }
}

function checkDateValue(node: FormKitNode, label: string, value: unknown): void {
  if (node.props.valueType === undefined && (value instanceof Date || (typeof value === 'string' && value !== ''))) {
    warnOnce(`date:${label}:${node.name}`, `"${node.name}" (${label}) got a ${value instanceof Date ? 'Date' : 'string'} value but has no valueType, so it expects @internationalized/date values and will render empty. Set valueType="date" or "iso".`)
  }
}

/**
 * Dev-only: warns about silent no-ops on the nuxtUI inputs - a prop that looks like a typo, `required` on a
 * checkbox/switch, and a native Date/string given to a date input without `valueType`. Wired in by
 * `createNuxtUiFormkitConfig()` in development only.
 */
export function diagnosticsPlugin(node: FormKitNode): void {
  if (!diagnosticsActive() || node.props.family !== 'NuxtUIInput')
    return

  const label = String(node.props.type ?? 'input')

  node.on('created', () => {
    checkTypos(node, label)
    if (BOOLEAN_TYPES.test(label)) {
      checkRequiredBoolean(node, label)
      node.on('prop:validation', () => checkRequiredBoolean(node, label))
    }
  })

  // Not inside `created`: a form's initial value is set while the node is built, before that event.
  if (DATE_TYPES.test(label)) {
    node.hook.input((value, next) => {
      checkDateValue(node, label, value)
      return next(value)
    })
  }
}

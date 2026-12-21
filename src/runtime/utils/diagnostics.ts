import type { FormKitNode } from '@formkit/core'
import { camelize, capitalize } from 'vue'
import type { App } from 'vue'
import { addNuxtAsteriskPlugin } from '../formkit/plugins'
import { warn } from './log'

// Dev-only warnings for the failures that are otherwise silent (an unknown prop, a
// component a schema can't resolve, a rule that can never fail). Internal - not re-exported.
//
// Only ever active in `dev` (or `test`, under Nuxt's Vitest environment where `.dev` is false); never in a
// production build. `enabled` is undefined (= on) until the module's `diagnostics: false` option or a test sets it.
let enabled: boolean | undefined
// A registry of warnings already printed, keyed by message identity - never per-form data.
const seen = new Set<string>()

export function setDiagnostics(value: boolean | undefined): void {
  enabled = value
}

export function diagnosticsActive(): boolean {
  // A constant `false` in a production build, so the bundler can drop what sits behind it.
  if (!(import.meta.dev || import.meta.test))
    return false
  return enabled ?? true
}

/** Print a warning once per `key` while diagnostics are active. */
export function warnOnce(key: string, message: string): void {
  if (!diagnosticsActive() || seen.has(key))
    return
  seen.add(key)
  warn(message)
}

/** Test helper: forget what was printed and go back to the build default. */
export function resetDiagnostics(): void {
  seen.clear()
  enabled = undefined
}

/** Every static `$cmp` name in a schema (nested `children`, `then`, `else`). Dynamic ones (`$name`) are skipped. */
export function schemaComponentNames(schema: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(schema)) {
    for (const node of schema) schemaComponentNames(node, found)
  }
  else if (schema && typeof schema === 'object') {
    const node = schema as Record<string, unknown>
    if (typeof node.$cmp === 'string' && !node.$cmp.startsWith('$'))
      found.add(node.$cmp)
    for (const key of ['children', 'then', 'else'])
      schemaComponentNames(node[key], found)
  }
  return found
}

function isRegistered(app: App, name: string): boolean {
  return Boolean(app.component(name) || app.component(camelize(name)) || app.component(capitalize(camelize(name))))
}

/**
 * Warn about `$cmp` names the schema cannot resolve: only globally registered components work in a
 * schema, anything else renders as an unstyled custom element.
 */
export function warnUnregisteredComponents(schema: unknown, app: App | undefined): void {
  // The build check is repeated inline so a production bundle drops the whole body (and its message).
  if (!(import.meta.dev || import.meta.test) || !app || !diagnosticsActive())
    return
  for (const name of schemaComponentNames(schema)) {
    if (!isRegistered(app, name))
      warnOnce(`cmp:${name}`, `A schema uses $cmp "${name}", which is not registered globally, so it renders as an unstyled <${name}> element. Register it with app.component() (this module registers UButton, UIcon, UTabs, UStepper, UUser and UTooltip).`)
  }
}

/**
 * Warn when a nuxtUI input runs without the asterisk plugin: `defaultConfig({ ...createNuxtUiFormkitConfig(), plugins: [x] })`
 * replaces the plugin array, and required fields silently lose their `*`. A node's `plugins` set includes the ones it
 * inherits from its form, so this is checked on the first input that renders (app-level options do not list inputs).
 */
export function warnMissingAsteriskPlugin(node: FormKitNode | undefined): void {
  if (!(import.meta.dev || import.meta.test) || !diagnosticsActive() || node?.props?.family !== 'NuxtUIInput' || node.plugins.has(addNuxtAsteriskPlugin))
    return
  warnOnce('asterisk-plugin-missing', 'A nuxtUI input is rendering without the asterisk plugin, so required fields will not show a "*". This happens when `plugins` is overridden after spreading createNuxtUiFormkitConfig(); pass yours as createNuxtUiFormkitConfig({ plugins: [...] }) instead.')
}

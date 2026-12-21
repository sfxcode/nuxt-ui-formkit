import type { DefaultConfigOptions } from '@formkit/vue'
import { createMultiStepPlugin } from '@formkit/addons'
import { formInputs, formOutputs, nuxtUIInputs, nuxtUIOutputs } from './definitions'
import { fileRuleMessages, fileRules } from '../utils/fileRules'
import { addNuxtAsteriskPlugin } from './plugins'
import { diagnosticsPlugin } from './plugins/diagnostics'

export interface CreateNuxtUiFormkitConfigOptions {
  /**
   * Registers `createMultiStepPlugin()` so `nuxtUIMultiStep`/`nuxtUIStep`
   * actually work. The input type registrations themselves are always
   * included below regardless of this flag - they're inert for forms that
   * don't use them, but the plugin has real runtime behavior (it hooks
   * every node to check its type), so it's opt-in.
   */
  multiStep?: boolean
  /**
   * Registers every input and output under the library-neutral `form` prefix
   * (`formInput`, `formSelect`, `formRepeater`, `formOutputText`, ...) next to the
   * `nuxtUI` names. They are the same definitions, so both names behave the same.
   * On by default. Pass `false` to register only the `nuxtUI` names, e.g. when an
   * input of your own is called `formSelect` and must not be replaced.
   */
  formPrefix?: boolean
  /**
   * Your own FormKit plugins (e.g. `createAutoAnimatePlugin`), appended after
   * this module's. Pass them here rather than overriding `plugins` after the
   * spread: `defaultConfig({ ...createNuxtUiFormkitConfig(), plugins: [x] })`
   * replaces the whole array and silently drops the asterisk plugin.
   */
  plugins?: DefaultConfigOptions['plugins']
  /**
   * Your own FormKit rules, merged over the file rules (`maxFileSize`, `minFileSize`,
   * `maxFiles`). Pass them here: a `rules` key added after the spread replaces them.
   */
  rules?: DefaultConfigOptions['rules']
  /**
   * Your own FormKit messages, merged per locale over the file rule messages (`en`, `de`).
   * Pass them here: a `messages` key added after the spread replaces them.
   */
  messages?: DefaultConfigOptions['messages']
}

// Per locale, then per section (`validation`, `ui`), so adding one message keeps ours.
function mergeMessages(base: NonNullable<DefaultConfigOptions['messages']>, extra: DefaultConfigOptions['messages'] = {}) {
  const merged: Record<string, Record<string, Record<string, unknown>>> = {}
  for (const source of [base, extra] as Record<string, Record<string, Record<string, unknown>>>[]) {
    for (const [locale, sections] of Object.entries(source)) {
      merged[locale] ??= {}
      for (const [section, messages] of Object.entries(sections))
        merged[locale][section] = { ...merged[locale][section], ...messages }
    }
  }
  return merged as NonNullable<DefaultConfigOptions['messages']>
}

/**
 * Assembles the `inputs`/`plugins` this module needs into a plain object a
 * consumer spreads into their own `defaultConfig({ ...createNuxtUiFormkitConfig(), ... })`
 * call inside `formkit.config.ts` - it doesn't call `defaultConfig` itself,
 * so it stays composable with whatever else that config already does
 * (locales, `iconLoader`, other plugins like `createAutoAnimatePlugin`).
 */
export function createNuxtUiFormkitConfig(options: CreateNuxtUiFormkitConfigOptions = {}): Pick<DefaultConfigOptions, 'inputs' | 'plugins' | 'rules' | 'messages'> {
  return {
    // File rules: `maxFileSize:5MB`, `minFileSize:10kb`, `maxFiles:3`. Your own
    // go through `options.rules` / `options.messages`, which merge instead of replace.
    rules: { ...fileRules, ...options.rules },
    messages: mergeMessages(fileRuleMessages as never, options.messages),
    inputs: { ...nuxtUIInputs, ...nuxtUIOutputs, ...(options.formPrefix === false ? {} : { ...formInputs, ...formOutputs }) },
    plugins: [
      addNuxtAsteriskPlugin,
      ...(options.multiStep ? [createMultiStepPlugin()] : []),
      // Dev-only warnings for silent no-ops; absent (and tree-shaken) in a production build.
      ...(import.meta.dev || import.meta.test ? [diagnosticsPlugin] : []),
      ...(options.plugins ?? []),
    ],
  }
}

import { availableLocalesKey, localeSyncPlugin } from '../utils/localeSync'
import type { DefaultConfigOptions } from '@formkit/vue'

type Messages = NonNullable<DefaultConfigOptions['messages']>

// Per locale, then per section (`validation`, `ui`), so adding one message keeps ours.
export function mergeMessages(base: Messages = {}, extra: DefaultConfigOptions['messages'] = {}): Messages {
  const merged: Record<string, Record<string, Record<string, unknown>>> = {}
  for (const source of [base, extra] as Record<string, Record<string, Record<string, unknown>>>[]) {
    for (const [locale, sections] of Object.entries(source)) {
      merged[locale] ??= {}
      for (const [section, messages] of Object.entries(sections))
        merged[locale][section] = { ...merged[locale][section], ...messages }
    }
  }
  return merged as Messages
}

/**
 * Lays a consumer's FormKit config over this module's (`createNuxtUiFormkitConfig()`), so both survive:
 * their `inputs` and `rules` win on a name clash, their `plugins` are appended (a plugin both sides list
 * runs once), their `messages` merge per locale and section, and every other key is theirs.
 */
type Plugin = NonNullable<DefaultConfigOptions['plugins']>[number]
// Plugins that must not run twice, by the name of the function their factory returns.
const SINGLE_INSTANCE = new Set(['multiStepPlugin', 'autoAnimatePlugin'])

/**
 * Two `createMultiStepPlugin()` instances would each add every step and two auto-animate plugins would stack
 * animations. They are different functions, so the dedupe by reference cannot see it: keep the last of each
 * kind, the consumer's (it may carry their options).
 */
function dedupeSingleInstance(plugins: Plugin[]): Plugin[] {
  const last = new Map<string, number>()
  plugins.forEach((plugin, index) => {
    if (typeof plugin === 'function' && SINGLE_INSTANCE.has(plugin.name))
      last.set(plugin.name, index)
  })
  return plugins.filter((plugin, index) => typeof plugin !== 'function' || !SINGLE_INSTANCE.has(plugin.name) || last.get(plugin.name) === index)
}

export function mergeFormkitConfig(ours: DefaultConfigOptions, theirs: DefaultConfigOptions = {}): DefaultConfigOptions {
  return {
    ...ours,
    ...theirs,
    locales: { ...ours.locales, ...theirs.locales },
    inputs: { ...ours.inputs, ...theirs.inputs },
    plugins: dedupeSingleInstance([...new Set([localeSyncPlugin, ...(ours.plugins ?? []), ...(theirs.plugins ?? [])])]),
    rules: { ...ours.rules, ...theirs.rules },
    messages: mergeMessages(ours.messages, theirs.messages),
    // FormKit's i18n plugin keeps its registry to itself; the locale sync needs to know what it can switch to.
    config: {
      ...ours.config,
      ...theirs.config,
      [availableLocalesKey]: [...new Set(['en', ...Object.keys(ours.locales ?? {}), ...Object.keys(theirs.locales ?? {})])],
    },
  }
}

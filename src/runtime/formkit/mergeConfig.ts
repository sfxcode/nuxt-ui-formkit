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
const isMultiStep = (plugin: Plugin) => typeof plugin === 'function' && plugin.name === 'multiStepPlugin'

/**
 * Two `createMultiStepPlugin()` instances would each add every step, so steps appear twice. They are different
 * functions, so the dedupe above cannot see it: keep the last one, the consumer's (it may carry their options).
 */
function dedupeMultiStep(plugins: Plugin[]): Plugin[] {
  const last = plugins.findLastIndex(isMultiStep)
  return plugins.filter((plugin, index) => !isMultiStep(plugin) || index === last)
}

export function mergeFormkitConfig(ours: DefaultConfigOptions, theirs: DefaultConfigOptions = {}): DefaultConfigOptions {
  return {
    ...theirs,
    inputs: { ...ours.inputs, ...theirs.inputs },
    plugins: dedupeMultiStep([...new Set([localeSyncPlugin, ...(ours.plugins ?? []), ...(theirs.plugins ?? [])])]),
    rules: { ...ours.rules, ...theirs.rules },
    messages: mergeMessages(ours.messages, theirs.messages),
    // FormKit's i18n plugin keeps its registry to itself; the locale sync needs to know what it can switch to.
    config: {
      ...theirs.config,
      [availableLocalesKey]: [...new Set(['en', ...Object.keys(theirs.locales ?? {})])],
    },
  }
}

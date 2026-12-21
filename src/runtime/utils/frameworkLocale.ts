import { computed, hasInjectionContext, inject } from 'vue'
import type { ComputedRef } from 'vue'
import type { FormkitMessageKey } from '../locale/messages'
import { formkitMessages } from '../locale/messages'
import { resolveFormkitLocale } from './localeSync'

/** The key Nuxt UI's `UApp` provides its locale under (`useLocale()` injects it). */
const nuxtUiLocaleKey = Symbol.for('nuxt-ui.locale-context')

// `messages` is Nuxt UI's closed `Messages` type; our namespace is read through a cast.
type NuxtUiLocale = { code?: string, messages?: object }

const builtIn = Object.keys(formkitMessages)

/** Looks `key` up for a Nuxt UI locale: the app's own `messages.formkit` first, then our table (exact code, base language), then English. */
export function translateFormkit(locale: NuxtUiLocale | undefined, key: FormkitMessageKey, params?: Record<string, string | number>): string {
  const language = resolveFormkitLocale(locale?.code, builtIn) as keyof typeof formkitMessages | undefined
  const text: string = (locale?.messages as { formkit?: Partial<Record<string, string>> } | undefined)?.formkit?.[key] ?? formkitMessages[language ?? 'en'][key] ?? formkitMessages.en[key]
  return text.replace(/\{(\w+)\}/g, (_, name: string) => String(params?.[name] ?? `{${name}}`))
}

/**
 * Translator for the strings this module renders, following the locale of the surrounding `UApp`. Call it in a
 * component's setup (or while FormKit creates a node there). Reactive: read `t(...)` in a computed or a template.
 * Without a `UApp` the locale is English, like Nuxt UI's own.
 */
export function useFormkitLocale(): { t: (key: FormkitMessageKey, params?: Record<string, string | number>) => string, code: ComputedRef<string | undefined> } {
  // A FormKit plugin can also run outside any component (a node created by hand): English then.
  const locale = hasInjectionContext() ? inject<{ value: NuxtUiLocale | undefined } | undefined>(nuxtUiLocaleKey, undefined) : undefined
  return {
    t: (key, params) => translateFormkit(locale?.value, key, params),
    code: computed(() => locale?.value?.code),
  }
}

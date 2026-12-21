import type { FormkitMessageKey } from './messages'

/**
 * Adds or changes this module's strings for a Nuxt UI locale object, under its `formkit` namespace:
 *
 *     <UApp :locale="extendFormkitLocale(es, { save: 'Guardar', cancel: 'Cancelar' })">
 *
 * Nuxt UI's own `extendLocale` takes only keys of its `Messages` type, which cannot be extended, hence this helper.
 */
export function extendFormkitLocale<L extends { messages?: object }>(
  locale: L,
  messages: Partial<Record<FormkitMessageKey, string>>,
): L {
  const current = (locale.messages as { formkit?: object } | undefined)?.formkit
  return { ...locale, messages: { ...locale.messages, formkit: { ...current, ...messages } } }
}

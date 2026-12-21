import type { FormKitNode } from '@formkit/core'
import { getCurrentInstance, inject, onScopeDispose, watch } from 'vue'
import { configSymbol } from '@formkit/vue'
import { warnOnce } from './diagnostics'

/** Provided by the runtime plugin: `false` (the `localeSync` module option) turns the sync off. */
export const localeSyncKey = Symbol.for('nuxt-ui-formkit.locale-sync')
/** The key Nuxt UI's `UApp` provides its locale under (`useLocale()` injects it). */
const nuxtUiLocaleKey = Symbol.for('nuxt-ui.locale-context')

/** The FormKit root config key the merged config lists its registered locales under. */
export const availableLocalesKey = 'nuxtUiFormkitLocales'

const squash = (code: string) => code.replace(/[-_]/g, '').toLowerCase()

/**
 * Picks the FormKit locale for a Nuxt UI locale code (`de`, `pt-BR`, `zh-CN`, `de_at`): the exact key, the same key
 * ignoring case and separators (`pt-BR` finds `ptBR` or `pt_br`), then the base language (`de-AT` finds `de`).
 * `undefined` when nothing matches, so the caller keeps the current locale.
 */
export function resolveFormkitLocale(code: string | undefined, available: readonly string[]): string | undefined {
  if (!code)
    return undefined
  const find = (wanted: string) => available.find(key => key === wanted)
    ?? available.find(key => squash(key) === squash(wanted))
  return find(code) ?? find(code.split(/[-_]/)[0]!)
}

type Reactive<T> = { value: T }
type FormkitRootConfig = Record<string, unknown> & { locale?: string }

/**
 * FormKit plugin (registered by the module's merged config): starts the sync from every root node, while the node
 * is created inside a component's setup. Doing it here, not in a wrapped input, means the locale is already right
 * when the first message is rendered, on the server too.
 */
export function localeSyncPlugin(node: FormKitNode) {
  if (node.parent || !getCurrentInstance())
    return
  useLocaleSync()
}

/**
 * Makes FormKit's locale follow Nuxt UI's (the `locale` of the surrounding `UApp`). Called by every wrapped input,
 * so it works wherever a nuxtUI input is rendered; the work is idempotent. A `locale` set in the consumer's own
 * FormKit config wins and turns the sync off for the app.
 */
export function useLocaleSync() {
  if (!inject<boolean>(localeSyncKey, false))
    return
  const config = inject<FormkitRootConfig | null>(configSymbol, null)
  const nuxtUi = inject<Reactive<{ code?: string } | undefined> | undefined>(nuxtUiLocaleKey, undefined)
  if (!config || !nuxtUi)
    return

  const explicit = explicitLocales.get(config) ?? explicitLocales.set(config, !!config.locale).get(config)
  const available = (config[availableLocalesKey] as string[] | undefined) ?? []

  const stop = watch(() => nuxtUi.value?.code, (code) => {
    const next = resolveFormkitLocale(code, available)
    if (explicit) {
      if (next && next !== config.locale)
        warnOnce(`locale-explicit:${next}`, `Nuxt UI's locale is "${code}" but FormKit's locale is fixed to "${config.locale}" by your formkit.config. Remove \`locale\` from it to let validation messages follow Nuxt UI, or set \`nuxtUiFormkit.localeSync: false\` to silence this.`)
      return
    }
    if (!next) {
      if (code && code !== 'en')
        warnOnce(`locale-missing:${code}`, `Nuxt UI's locale is "${code}" but FormKit has no matching locale, so validation messages keep "${config.locale ?? 'en'}". Register it in formkit.config: \`locales: { ${code.split(/[-_]/)[0]} }\` from '@formkit/i18n'.`)
      return
    }
    if (config.locale !== next)
      config.locale = next
  }, { immediate: true })
  onScopeDispose(stop)
}

/** Whether the app's FormKit config set `locale` itself, decided once per app by the first input that asks. */
const explicitLocales = new WeakMap<object, boolean>()

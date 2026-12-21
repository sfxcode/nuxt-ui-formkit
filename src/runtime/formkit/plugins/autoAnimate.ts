import type { FormKitNode, FormKitSchemaDefinition } from '@formkit/core'
import type { AutoAnimateOptions } from '@formkit/auto-animate'
import { isDOM } from '@formkit/core'
import autoAnimate from '@formkit/auto-animate'
import { eachSection } from '@formkit/inputs'

/** Sections to animate, per input type. `global` applies to every input. */
export type AutoAnimateTargets = Record<string, string[]>

// A targets entry keyed by the `nuxtUI` name of an input also applies to its `form` prefix name, and the
// other way round (`nuxtUIRepeater` / `formRepeater`), as both names are the same input. The `form`
// type of FormKit itself has no uppercase letter after the prefix and is not an alias.
function typeNames(type: string): string[] {
  const match = /^(?:nuxtUI|form)([A-Z].*)$/.exec(type)
  return match ? [`nuxtUI${match[1]}`, `form${match[1]}`] : [type]
}

// `@formkit/addons`' own plugin calls `autoAnimate()` again on EVERY marked element each
// time a new input is created. AutoAnimate does not dedupe: each call adds another
// MutationObserver to the element and leaves the old one running, so after the first
// insert/clone in a repeater every change is animated twice (then three times, ...) and
// the animation turns fast and glitchy. This plugin marks the same sections but attaches
// each element once.
//
// The attribute value is the key of the element's options: the id of the node that owns the section
// (so every plugin instance keeps its own options), the same on the server and in the browser (a
// counter would differ between them and fail hydration). A node deletes its keys when destroyed.
const optionsByKey = new Map<string, Partial<AutoAnimateOptions>>()
const attached = new WeakSet<Element>()
// Set while marked sections were created that have not been rendered yet. The rendered element is
// looked up by its marker attribute, not by an id: the sections of an input do not render the
// node id (the repeater renders `formkit-items-<id>`), so waiting for the id never resolved.
let pending = false
let observer: MutationObserver | null = null
let attachTimer: ReturnType<typeof setTimeout> | undefined
let giveUpTimer: ReturnType<typeof setTimeout> | undefined

// Marked elements that were created but never rendered (an input removed before it showed up)
// must not keep a document wide observer alive for the life of the app.
const GIVE_UP_MS = 10_000

function attachNewTargets(): void {
  if (typeof document === 'undefined')
    return
  document.querySelectorAll<HTMLElement>('[data-auto-animate]').forEach((target) => {
    if (attached.has(target))
      return
    attached.add(target)
    autoAnimate(target, optionsByKey.get(target.getAttribute('data-auto-animate') ?? '') ?? {})
  })
}

function stopObserving(): void {
  pending = false
  clearTimeout(giveUpTimer)
  observer?.disconnect()
  observer = null
}

function checkPending(): void {
  if (typeof document === 'undefined' || !pending)
    return
  const rendered = Array.from(document.querySelectorAll('[data-auto-animate]')).some(target => !attached.has(target))
  if (!rendered)
    return
  pending = false
  // Let the freshly rendered children settle first, so they are not animated in.
  clearTimeout(attachTimer)
  attachTimer = setTimeout(attachNewTargets, 250)
}

function observeUntilRendered(): void {
  if (typeof document === 'undefined')
    return
  pending = true
  checkPending()
  if (!pending) {
    stopObserving()
    return
  }
  clearTimeout(giveUpTimer)
  giveUpTimer = setTimeout(stopObserving, GIVE_UP_MS)
  if (observer)
    return
  observer = new MutationObserver(() => {
    checkPending()
    if (!pending)
      stopObserving()
  })
  observer.observe(document, { childList: true, subtree: true })
}

/**
 * Drop-in replacement for `createAutoAnimatePlugin` from `@formkit/addons` with the same
 * arguments, that does not stack animations on an element after inputs are added to it.
 */
export function createAutoAnimatePlugin(options: Partial<AutoAnimateOptions> = {}, targets: AutoAnimateTargets = {}) {
  // Named so `mergeFormkitConfig` can tell two of them apart from other plugins and keep the consumer's.
  return function autoAnimatePlugin(node: FormKitNode): void {
    const ownKeys = new Set<string>()
    const setOptions = (key: string, value: Partial<AutoAnimateOptions>) => {
      ownKeys.add(key)
      optionsByKey.set(key, value)
    }
    node.on('destroying', () => {
      ownKeys.forEach(key => optionsByKey.delete(key))
      ownKeys.clear()
    })
    node.on('created', () => {
      if (typeof node.props.definition?.schema !== 'function')
        return

      const typeTargets = typeNames(node.props.type).flatMap(type => targets[type] ?? [])
      const originalSchema = node.props.definition.schema
      node.props.definition.schema = (extensions) => {
        const schema = originalSchema(extensions)
        const finalSchema = (Array.isArray(schema) ? schema[0] : schema) as FormKitSchemaDefinition
        let marked = false

        eachSection(finalSchema, (section) => {
          if (!isDOM(section))
            return

          let key: string | undefined
          const defaultKey = `${node.props.id}-default`
          const meta = section.meta
          if (meta?.autoAnimate) {
            const sectionOptions = typeof meta.autoAnimate === 'object' ? meta.autoAnimate as Partial<AutoAnimateOptions> : undefined
            key = sectionOptions ? `${node.props.id}-${meta.section ?? 'section'}` : defaultKey
            setOptions(key, sectionOptions ? { ...options, ...sectionOptions } : options)
          }
          else {
            const sectionName = meta?.section
            if (typeof sectionName === 'string' && (targets.global?.includes(sectionName) || typeTargets.includes(sectionName))) {
              key = defaultKey
              setOptions(key, options)
            }
          }
          if (key === undefined)
            return

          section.attrs = { ...section.attrs, 'data-auto-animate': key }
          marked = true
        })

        if (marked && typeof window !== 'undefined')
          observeUntilRendered()
        return finalSchema
      }
    })
  }
}

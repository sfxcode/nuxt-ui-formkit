import type { ErrorMessages, FormKitFrameworkContext, FormKitNode } from '@formkit/core'
import type { StandardSchemaV1 } from '@standard-schema/spec'
import { clearErrors, getNode, setErrors, stopWatch, submitForm, watchRegistry } from '@formkit/core'
import { computed, onScopeDispose, ref, shallowRef } from 'vue'
import { diffFormValue } from '../utils/formValue'
import { useFormkitLocale } from '../utils/frameworkLocale'
import { resetForm } from '../utils/resetForm'
import { attachStandardSchema } from './useFormKitStandardSchema'

export interface UseFormKitFormOptions {
  standardSchema?: StandardSchemaV1
}

// `submitForm`/`reset`/`setErrors`/`clearErrors`/`getNode` all key off a
// FormKit node's registry `id`, not its `name` prop - this composable is
// meant to be called from arbitrary consumer code (e.g. a submit button
// outside the form), unlike `useFormKitInput`/`useFormKitOutput`, which take
// a `FormKitFrameworkContext` directly because they're always called from
// inside a `createInput`-rendered component.
export function useFormKitForm(id: string, options?: UseFormKitFormOptions) {
  const { t } = useFormkitLocale()
  let detachStandardSchema: (() => void) | undefined
  const context = shallowRef<FormKitFrameworkContext | undefined>()

  // Unlike `useFormKitContextById` (which stops watching after the first
  // node), keep following the registry for this scope's whole lifetime so a
  // form that unmounts and remounts under the same id (`v-if`, `:key`) is
  // re-adopted: state refs point at the new node and the Standard Schema is
  // moved over from the dead one.
  function adopt(node: FormKitNode | null | undefined): void {
    detachStandardSchema?.()
    detachStandardSchema = undefined
    context.value = node?.context
    if (node && options?.standardSchema)
      detachStandardSchema = attachStandardSchema(node, options.standardSchema, message => t('validationFailed', { message }))
  }

  adopt(getNode(id))
  const receipt = watchRegistry(id, ({ payload }) => adopt(payload as FormKitNode | null))
  onScopeDispose(() => {
    stopWatch(receipt)
    detachStandardSchema?.()
    detachStandardSchema = undefined
  })

  const isLoading = ref(false)

  const isValid = computed(() => context.value?.state.valid ?? false)
  const isSubmitted = computed(() => context.value?.state.submitted ?? false)
  // `state.dirty` compares the committed value against the form's initial
  // value. FormKit's default is *sticky* (stays true after a field is edited
  // back to its original value); render the form with `dirtyBehavior="compare"`
  // for a value that tracks the live difference.
  const isDirty = computed(() => context.value?.state.dirty ?? false)
  const hasErrors = computed(() => context.value?.state.errors ?? false)
  // What changed against the form's initial value, as dotted paths for a
  // partial update (see `diffFormValue`). Tracks the live value, independent
  // of `dirtyBehavior`.
  const changes = computed(() => {
    const value = context.value?.value
    const initial = context.value?.node.props._init
    return diffFormValue(
      (initial && typeof initial === 'object' ? initial : {}) as Record<string, unknown>,
      (value && typeof value === 'object' ? value : {}) as Record<string, unknown>,
    )
  })

  // The last `handler` failure, cleared when the next handler starts.
  const error = ref<unknown>(undefined)

  // Resolves with whether the form passed validation, once FormKit has run its
  // own submit pipeline. FormKit emits `submit-raw` after it has waited out any
  // in-flight validation and marked the form submitted, and only then decides
  // between `onSubmit` and `onSubmitInvalid` on the `blocking` ledger - so this
  // reads that same ledger at the same moment.
  // `cancel` detaches the listener on an exit path where it will never fire.
  function waitForSubmitted(node: FormKitNode): { promise: Promise<boolean>, cancel: () => void } {
    let cancel = () => {}
    const promise = new Promise<boolean>((resolve) => {
      const receipt = node.on('submit-raw', () => {
        node.off(receipt)
        resolve(!node.ledger.value('blocking'))
      })
      cancel = () => node.off(receipt)
    })
    return { promise, cancel }
  }

  let latestSubmit = 0

  // `submitForm` only triggers FormKit's own validation/submission lifecycle -
  // it has no way to signal when that eventually resolves. A `handler` here is
  // the caller's *own* async work (e.g. an API call): it runs once, and only if
  // the form passed validation, with `isLoading` toggled around it and a failure
  // recorded in `error` and re-thrown through the returned promise (so a caller
  // that doesn't `await` still sees an unhandled rejection, never silence).
  // Omit `handler` and set `isLoading` yourself if you need it tied to
  // something else entirely.
  async function submit(handler?: () => unknown | Promise<unknown>): Promise<void> {
    if (!handler) {
      submitForm(id)
      return
    }
    const node = getNode(id)
    if (!node)
      throw new Error(`[nuxt-ui-formkit] useFormKitForm: no form with id "${id}" is mounted`)

    // `submitForm` finds the <form> via `document.getElementById`; when it isn't
    // there (not attached yet, teleported out, or the node isn't a form) FormKit
    // only logs a warning and `submit-raw` never fires, which would leave the
    // promise below pending forever.
    if (import.meta.client && !(document.getElementById(id) instanceof HTMLFormElement))
      throw new Error(`[nuxt-ui-formkit] useFormKitForm: no <form> element with id "${id}" found in the document, so it cannot be submitted`)

    const thisSubmit = ++latestSubmit
    const { promise: passed, cancel } = waitForSubmitted(node)
    try {
      submitForm(id)
    }
    catch (submitError) {
      cancel()
      throw submitError
    }
    // A newer submit() supersedes this one: FormKit runs one pipeline for both,
    // so only the latest call runs its handler.
    if (!await passed || thisSubmit !== latestSubmit)
      return

    error.value = undefined
    isLoading.value = true
    try {
      await handler()
    }
    catch (handlerError) {
      error.value = handlerError
      throw handlerError
    }
    finally {
      isLoading.value = false
    }
  }

  function resetFormValue(resetTo?: unknown): void {
    resetForm(id, resetTo)
  }

  function setFormErrors(localErrors: ErrorMessages, childErrors?: ErrorMessages): void {
    setErrors(id, localErrors, childErrors)
  }

  function clearFormErrors(clearChildren?: boolean): void {
    clearErrors(id, clearChildren)
  }

  return {
    submit,
    reset: resetFormValue,
    setErrors: setFormErrors,
    clearErrors: clearFormErrors,
    isValid,
    isSubmitted,
    isDirty,
    changes,
    hasErrors,
    isLoading,
    error,
  }
}

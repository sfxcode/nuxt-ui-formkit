import { getNode, reset } from '@formkit/core'

/**
 * `reset()` that also restores fields inside a `nuxtUIRepeater` row.
 *
 * Plain `reset(id)` first inputs every child's own `props.initial`, which is
 * `undefined` for fields created inside a row (the row's value reached them
 * after creation), and the form-level re-input does not refill them - a row
 * comes back as `{ label: undefined }`. Passing the form's own initial value as
 * `resetTo` makes FormKit set every child's initial by address first.
 */
export function resetForm(id: string, resetTo?: unknown): void {
  reset(id, resetTo ?? getNode(id)?.props.initial)
}

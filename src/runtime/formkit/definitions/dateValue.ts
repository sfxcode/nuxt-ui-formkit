import type { FormKitNode } from '@formkit/core'
import { rehydrateDateValue } from '../../utils/dateValueConversion'

/**
 * FormKit hands a date or time field a prototype-less copy of its value in
 * three places - a form started through `:value`, the rows of a repeater, and
 * `reset()` (all `cloneAny`) - and the field then renders empty. This input
 * hook turns such a copy back into the instance before it is stored. FormKit's
 * `eq` treats the copy and the instance as equal, so this never makes a form
 * dirty.
 */
export function dateValueFeature(node: FormKitNode) {
  node.hook.input((value, next) => next(rehydrateDateValue(value)))
}

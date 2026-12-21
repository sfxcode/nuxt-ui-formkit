import type { FormKitNode } from '@formkit/core'

// A second own plugin, showing the two things plugins are for: adding a prop (`addProps`) and changing what
// happens to a value (`hook.input`). `<FormKit type="nuxtUIInput" trim />` strips surrounding spaces from what is typed.
export default function trimPlugin(node: FormKitNode): void {
  node.addProps(['trim'])
  node.hook.input((value, next) => {
    const trim = node.props.trim
    return next(typeof value === 'string' && trim !== undefined && trim !== false ? value.trim() : value)
  })
}

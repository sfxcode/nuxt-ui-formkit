import type { FormKitNode } from '@formkit/core'

// An own FormKit plugin, registered by path with `nuxtUiFormkit.plugins` (nuxt.config.ts). The default export is
// the plugin function: this one gives every `temperature` input a help text unless it has its own.
export default function helpPlugin(node: FormKitNode): void {
  if (node.props.type === 'temperature' && !node.props.help)
    node.props.help = 'Help text added by an own plugin.'
}

import type { NodeTransform } from 'comark'

/**
 * Elements rendered Markdown may contain. Everything else, including the Nuxt UI
 * components Comark would resolve from `::u-button{...}`, is dropped by the
 * security plugin. `input` stays for task-list checkboxes (see `markdownNodeTransform`).
 */
export const ALLOWED_MARKDOWN_TAGS = [
  'p', 'br', 'hr', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'strong', 'em', 'b', 'i', 'u', 's', 'del', 'ins', 'mark', 'sub', 'sup', 'kbd', 'abbr',
  'code', 'pre', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'span', 'div', 'details', 'summary',
  'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'input',
]

// `style` and `class` (Tailwind's `fixed inset-0 z-50`) can cover the page with a fake
// overlay, so authored Markdown gets neither.
const STRIPPED_PROPS = ['style', 'class']

/**
 * Last pass before rendering: strips styling props, and keeps `input` to what a task list
 * needs, a disabled checkbox. A hand-written `<input>` becomes an inert `span`.
 */
export const markdownNodeTransform: NodeTransform = ({ tag, props }) => {
  const next: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (!STRIPPED_PROPS.includes(key.toLowerCase()))
      next[key] = value
  }
  if (tag.toLowerCase() === 'input') {
    if (String(next.type).toLowerCase() !== 'checkbox')
      return { tag: 'span', props: {} }
    return { props: { type: 'checkbox', checked: next.checked, disabled: true } }
  }
  return { props: next }
}

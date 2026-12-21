<script setup lang='ts'>
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import { computed, ref, watch, watchEffect } from 'vue'
import { Markdown } from '@comark/vue'
import security from '@comark/vue/plugins/security'
import type { FormKitOutputUi } from '../../utils/useFormKitOutput'
import { warn } from '../../utils/log'
import { underlineToHtml } from '../../utils/markdownUnderline'
import { ALLOWED_MARKDOWN_TAGS, markdownNodeTransform } from '../../utils/markdownSafety'
import { sanitizeHtml } from '../../utils/sanitizeHtml'
import { useFormKitOutput } from '../../utils/useFormKitOutput'

export interface FormKitOutputEditorProps {
  /** Format of the stored value - same values as `nuxtUIEditor`'s `contentType`. */
  contentType?: 'json' | 'html' | 'markdown'
  /** Passed to `comark` (markdown only). */
  markdownOptions?: Record<string, unknown>
  /** Extra Comark plugins (markdown only). */
  markdownPlugins?: unknown[]
  /** Custom Comark component mappings (markdown only). */
  markdownComponents?: Record<string, unknown>
  /** DOMPurify options for the html output, merged over the safe defaults. */
  sanitizeOptions?: Record<string, unknown>
  /** Spaces used to indent the json output. */
  jsonIndent?: number
  ui?: FormKitOutputUi
}

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitOutputEditorProps>,
    required: true,
  },
})

const contentType = computed(() => props.context.contentType ?? 'markdown')

const jsonText = computed(() => {
  const value = props.context._value
  if (value === undefined || value === null || value === '')
    return ''
  try {
    // A string that already holds JSON is re-indented, anything else is stringified.
    const parsed = typeof value === 'string' ? JSON.parse(value) : value
    return JSON.stringify(parsed, null, props.context.jsonIndent ?? 2)
  }
  catch {
    return String(value)
  }
})

const textValue = computed(() => {
  const value = props.context._value
  return typeof value === 'string' ? value : ''
})

// Comark renders bare elements and Tailwind's preflight strips their default look.
const markdownClass = [
  'space-y-3',
  '[&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-semibold [&_h4]:font-semibold',
  '[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6',
  '[&_a]:text-primary [&_a]:underline',
  '[&_blockquote]:border-s-4 [&_blockquote]:border-accented [&_blockquote]:ps-4 [&_blockquote]:italic',
  '[&_code]:font-mono [&_code]:text-sm [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-elevated [&_pre]:p-3',
  '[&_hr]:border-default [&_table]:w-full [&_th]:text-start [&_th]:font-semibold [&_td]:border-t [&_td]:border-default',
].join(' ')

const markdownText = computed(() => underlineToHtml(textValue.value))

// Untrusted HTML is always sanitized first; the editor's schema filtering is a second layer.
const safeHtml = computed(() => sanitizeHtml(textValue.value, props.context.sanitizeOptions))

// Comark strips event handlers and `javascript:` URLs, but keeps `<script>`, `<iframe>`,
// `<form>`, `<base>` and the like, and resolves `::u-button{...}` to real Nuxt UI components.
// Only a prose whitelist gets through (see `markdownSafety`), next to Comark's own checks.
const markdownPlugins = computed(() => [
  security({ allowedTags: ALLOWED_MARKDOWN_TAGS }),
  ...(props.context.markdownPlugins ?? []),
])

// Comark builds its parser once, when `<Markdown>` is set up, so a change to its options,
// plugins or components only takes effect on a fresh instance.
const markdownKey = ref(0)
watch(
  () => [props.context.markdownOptions, props.context.markdownPlugins, props.context.markdownComponents],
  () => markdownKey.value++,
)

watchEffect(() => {
  const value = props.context._value
  if (contentType.value !== 'json' && value !== undefined && value !== null && value !== '' && typeof value !== 'string')
    warn(`nuxtUIOutputEditor expects a string for contentType "${contentType.value}", got ${typeof value}; nothing is shown.`)
})

const { containerClass } = useFormKitOutput(props.context)
</script>

<template>
  <div
    :id="context.id"
    :class="containerClass"
    :style="context?.attrs?.style"
  >
    <pre
      v-if="contentType === 'json'"
      class="whitespace-pre-wrap break-words font-mono text-sm"
    >{{ jsonText }}</pre>

    <!--
      HTML is sanitized with DOMPurify, then goes through a read-only UEditor instead
      of v-html: Tiptap only keeps what its schema knows, a second layer.
    -->
    <UEditor
      v-else-if="contentType === 'html'"
      :model-value="safeHtml"
      content-type="html"
      :editable="false"
    />

    <Markdown
      v-else
      :key="markdownKey"
      :class="markdownClass"
      :value="markdownText"
      :options="context.markdownOptions"
      :plugins="markdownPlugins as undefined"
      :components="context.markdownComponents"
      :transform-node="markdownNodeTransform"
    />
  </div>
</template>

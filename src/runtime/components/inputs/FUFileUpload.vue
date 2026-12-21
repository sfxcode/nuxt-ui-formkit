<script setup lang='ts'>
import { useFormkitLocale } from '../../utils/frameworkLocale'
import type { FormKitFrameworkContext } from '@formkit/core'
import type { PropType } from 'vue'
import type { FileUploader } from '../../utils/uploadFile'
import { createMessage } from '@formkit/core'
import { computed, onBeforeUnmount, reactive, watch } from 'vue'
import { formatFileSize } from '../../utils/fileRules'
import { error as logError } from '../../utils/log'
import { useFormKitInput } from '../../utils/useFormKitInput'

export interface FormKitFileUploadProps {
  multiple?: boolean
  accept?: string
  icon?: string | false
  label?: string
  description?: string
  color?: 'primary' | 'secondary' | 'success' | 'info' | 'warning' | 'error' | 'neutral'
  variant?: 'area' | 'button'
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  layout?: 'list' | 'grid'
  position?: 'inside' | 'outside'
  highlight?: boolean
  dropzone?: boolean
  interactive?: boolean
  required?: boolean
  reset?: boolean
  fileIcon?: string
  fileImage?: boolean
  fileDelete?: boolean | Record<string, unknown>
  fileDeleteIcon?: string
  preview?: boolean
  name?: string
  ui?: Record<string, unknown>
  /**
   * Uploads each selected file as soon as it is picked and shows a progress bar.
   * See `createXhrUploader`. The form value stays the `File`(s); the submit
   * waits for running uploads and is blocked by a failed one.
   */
  upload?: FileUploader
  /** Called with each file's server response once its upload succeeds. */
  uploadDone?: (file: File, result: unknown) => void
}

type UploadState = 'uploading' | 'done' | 'error'
interface UploadEntry { id: number, file: File, percent: number, state: UploadState, error?: string, controller: AbortController }

const props = defineProps({
  context: {
    type: Object as PropType<FormKitFrameworkContext & FormKitFileUploadProps>,
    required: true,
  },
})

const { handleBlur, isInvalid, styleClass, modelValue, validSlotNames, commonProps } = useFormKitInput(props.context)

const UPLOAD_KEY = 'validating'
const UPLOAD_SOURCE = 'file-upload'

// Keyed by File identity: re-picking the same file keeps its finished upload.
// Per instance, not module level: a module counter would differ between server and client.
let nextEntryId = 0
const entries = reactive(new Map<File, UploadEntry>())
const entryList = computed(() => [...entries.values()])

function selectedFiles(): File[] {
  const v = modelValue.value as unknown
  return (Array.isArray(v) ? v : [v]).filter((f): f is File => f instanceof File)
}

const isUploading = () => entryList.value.some(e => e.state === 'uploading')

function markUploading(): void {
  const node = props.context.node
  // One slot per node: if FormKit's own rule validation holds it right now, the
  // `message-removed` listener below puts ours back when that one goes.
  if (!node.store[UPLOAD_KEY])
    node.store.set(createMessage({ type: 'state', blocking: true, visible: false, value: true, key: UPLOAD_KEY, meta: { source: UPLOAD_SOURCE } }))
}

// FormKit's submit awaits the `validating` state message (see
// useFormKitStandardSchema), so setting it while uploads run makes submit wait.
//
// The key is shared with FormKit's rule validation, which sets it on every
// revalidation (picking a file triggers one whenever the input has a
// `validation` prop) and removes it unconditionally when the rules finish. That
// removal would drop ours too, so re-assert it while an upload is still running.
const removedReceipt = props.context.node.on('message-removed', ({ payload }) => {
  if (payload.key === UPLOAD_KEY && payload.meta.source !== UPLOAD_SOURCE && isUploading())
    markUploading()
})

function syncBlocking(): void {
  const node = props.context.node
  if (isUploading())
    markUploading()
  else if (node.store[UPLOAD_KEY]?.meta.source === UPLOAD_SOURCE)
    node.store.remove(UPLOAD_KEY)

  // Not `type: 'validation'`: FormKit drops every validation-type message when
  // the `validation` prop changes, which would let a failed file submit.
  const failed = entryList.value.find(e => e.state === 'error')
  if (failed)
    node.store.set(createMessage({ type: 'error', blocking: true, visible: true, value: `${failed.file.name}: ${failed.error}`, key: 'uploadFailed' }))
  else
    node.store.remove('uploadFailed')
}

async function start(file: File): Promise<void> {
  const upload = props.context.upload
  if (!upload || entries.has(file))
    return
  const entry = reactive<UploadEntry>({ id: nextEntryId++, file, percent: 0, state: 'uploading', controller: new AbortController() })
  entries.set(file, entry)
  syncBlocking()
  // The file was removed (or the input unmounted) while this upload ran, whether or
  // not the uploader honoured the signal: its outcome no longer counts.
  const isStale = () => entry.controller.signal.aborted || entries.get(file) !== entry
  let result: unknown
  try {
    result = await upload(file, { onProgress: p => entry.percent = p, signal: entry.controller.signal })
  }
  catch (e) {
    if (isStale())
      return
    entry.state = 'error'
    entry.error = e instanceof Error ? e.message : t('uploadFailed')
    syncBlocking()
    return
  }
  if (isStale())
    return
  entry.percent = 100
  entry.state = 'done'
  syncBlocking()
  // Outside the try above: a throwing consumer callback must not turn a
  // successful upload into a failed one.
  try {
    props.context.uploadDone?.(file, result)
  }
  catch (e) {
    logError('uploadDone threw:', e)
  }
}

watch(() => selectedFiles(), (files) => {
  for (const [file, entry] of entries) {
    if (!files.includes(file)) {
      entry.controller.abort()
      entries.delete(file)
    }
  }
  files.forEach(start)
  syncBlocking()
}, { immediate: true })

onBeforeUnmount(() => {
  props.context.node.off(removedReceipt)
  entries.forEach(e => e.controller.abort())
  entries.clear()
  syncBlocking()
})

// `UFileUpload` doesn't declare `blur` in its own emits - `@blur` below
// relies on its `inheritAttrs: false` + manual `$attrs` spread directly onto
// the hidden native `<input type="file">`, not a documented public
// contract. A future `@nuxt/ui` upgrade changing that internal detail is
// the expected failure mode if this ever silently regresses.
const { t } = useFormkitLocale()
</script>

<template>
  <UFileUpload
    :id="context.id"
    v-model="modelValue"
    v-bind="{ ...context?.attrs, ...commonProps }"
    :class="styleClass"
    :highlight="isInvalid || context.highlight"
    :multiple="context.multiple"
    :accept="context.accept"
    :icon="context.icon"
    :label="context.label"
    :description="context.description"
    :variant="context.variant ?? 'area'"
    :layout="context.layout ?? 'list'"
    :position="context.position ?? 'outside'"
    :dropzone="context.dropzone"
    :interactive="context.interactive"
    :required="context.required"
    :reset="context.reset"
    :file-icon="context.fileIcon"
    :file-image="context.fileImage"
    :file-delete="context.fileDelete"
    :file-delete-icon="context.fileDeleteIcon"
    :preview="context.preview"
    :name="context.node.name"
    @blur="handleBlur"
  >
    <template
      v-for="slotName in validSlotNames"
      :key="slotName"
      #[slotName]="slotProps"
    >
      <component
        :is="context?.slots[slotName]"
        v-bind="{ ...context, ...slotProps }"
      />
    </template>
  </UFileUpload>
  <ul
    v-if="entryList.length"
    class="mt-2 space-y-2"
  >
    <li
      v-for="entry in entryList"
      :key="entry.id"
    >
      <div class="flex justify-between text-xs">
        <span class="truncate">{{ entry.file.name }} ({{ formatFileSize(entry.file.size) }})</span>
        <span v-if="entry.state === 'error'">{{ entry.error }}</span>
        <span v-else>{{ entry.percent }}%</span>
      </div>
      <UProgress
        :model-value="entry.percent"
        size="xs"
        :color="entry.state === 'error' ? 'error' : entry.state === 'done' ? 'success' : 'primary'"
      />
    </li>
  </ul>
</template>

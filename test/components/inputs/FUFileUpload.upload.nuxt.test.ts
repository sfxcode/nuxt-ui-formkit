import type { VueWrapper } from '@vue/test-utils'
import type { FileUploader } from '../../../src/runtime/utils/uploadFile'
import { getNode, submitForm } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { nuxtUIFileUploadDefinition } from '../../../src/runtime/formkit/definitions/input'
import { settle } from '../../support/settle'
import { wait } from '../../support/wait'

// FormKit's submit only waits on the `validating` state message (see the
// standard-schema bridge), so an input that uploads in the background must set
// it, or a submit during an upload would go through with unfinished files.
// `submitForm(id)` looks the form up in the real document, hence `attachTo`.

let wrapper: VueWrapper | undefined

// UFileUpload previews each file via `URL.createObjectURL`, which Node rejects
// for the test DOM's `File` (a different realm's Blob).
const createObjectURL = URL.createObjectURL
beforeEach(() => {
  URL.createObjectURL = () => 'blob:test'
})
afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  URL.createObjectURL = createObjectURL
})

function deferred<T = unknown>() {
  let resolve!: (v: T) => void
  let reject!: (e: unknown) => void
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

async function mountForm(upload: FileUploader) {
  const onSubmit = vi.fn()
  const onSubmitInvalid = vi.fn()
  const Root = defineComponent({
    render: () => h(FormKit, { type: 'form' as const, id: 'upload-form', actions: false, onSubmit, onSubmitInvalid }, () =>
      h(FormKit, { type: 'nuxtUIFileUpload' as const, id: 'upload-input', name: 'doc', upload })),
  })
  wrapper = await mountSuspended(Root, {
    attachTo: document.body,
    global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIFileUpload: nuxtUIFileUploadDefinition } })]] },
  })
  await settle()
  return { onSubmit, onSubmitInvalid }
}

const file = () => new File(['hello'], 'a.txt', { type: 'text/plain' })

describe('FUFileUpload upload', () => {
  it('blocks submit until the running upload finishes', async () => {
    const gate = deferred()
    const upload = vi.fn<FileUploader>(() => gate.promise)
    const { onSubmit, onSubmitInvalid } = await mountForm(upload)

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()

    expect(upload).toHaveBeenCalledTimes(1)
    expect(input.store.validating).toBeTruthy()

    submitForm('upload-form')
    await settle()
    await wait(100)
    expect(onSubmit).not.toHaveBeenCalled()

    gate.resolve({ ok: true })
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmitInvalid).not.toHaveBeenCalled()
    expect(input.store.validating).toBeUndefined()
  })

  it('does not submit when the upload fails', async () => {
    const gate = deferred()
    const { onSubmit, onSubmitInvalid } = await mountForm(() => gate.promise)

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()

    submitForm('upload-form')
    await settle()
    gate.reject(new Error('Upload failed (500)'))

    await vi.waitFor(() => expect(onSubmitInvalid).toHaveBeenCalledTimes(1))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(input.store.uploadFailed?.value).toContain('Upload failed (500)')
  })

  it('aborts the upload when the file is removed', async () => {
    let signal!: AbortSignal
    await mountForm((_file, ctx) => {
      signal = ctx.signal
      return new Promise(() => {})
    })

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    expect(signal.aborted).toBe(false)

    input.input(undefined, false)
    await settle()
    expect(signal.aborted).toBe(true)
    expect(input.store.validating).toBeUndefined()
  })
})

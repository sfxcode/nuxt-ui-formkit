import type { VueWrapper } from '@vue/test-utils'
import type { FileUploader } from '../../../src/runtime/utils/uploadFile'
import { getNode, submitForm } from '@formkit/core'
import { defaultConfig, FormKit, plugin } from '@formkit/vue'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { nuxtUIFileUploadDefinition } from '../../../src/runtime/formkit/definitions/input'
import { fileRules } from '../../../src/runtime/utils/fileRules'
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

async function mountForm(upload: FileUploader, inputProps: Record<string, unknown> = {}) {
  const onSubmit = vi.fn()
  const onSubmitInvalid = vi.fn()
  const Root = defineComponent({
    render: () => h(FormKit, { type: 'form' as const, id: 'upload-form', actions: false, onSubmit, onSubmitInvalid }, () =>
      h(FormKit, { type: 'nuxtUIFileUpload' as const, id: 'upload-input', name: 'doc', upload, ...inputProps })),
  })
  wrapper = await mountSuspended(Root, {
    attachTo: document.body,
    global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIFileUpload: nuxtUIFileUploadDefinition }, rules: fileRules })]] },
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

  // FormKit's rule validation sets and then removes the same `validating` message on
  // every revalidation, which used to wipe the upload's own message.
  it.each([
    ['a size rule', { validation: 'maxFileSize:5MB' }],
    ['required', { validation: 'required' }],
  ])('blocks submit during an upload when the input has %s', async (_name, inputProps) => {
    const gate = deferred()
    const { onSubmit } = await mountForm(() => gate.promise, inputProps)

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    await wait(50) // let FormKit's own validation run and clear its message

    expect(input.store.validating).toBeTruthy()

    submitForm('upload-form')
    await settle()
    await wait(100)
    expect(onSubmit).not.toHaveBeenCalled()

    gate.resolve({ ok: true })
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
  })

  it('keeps the failed-upload error when the validation prop changes', async () => {
    const gate = deferred()
    const { onSubmit, onSubmitInvalid } = await mountForm(() => gate.promise, { validation: 'maxFileSize:5MB' })

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    gate.reject(new Error('Upload failed (500)'))
    await vi.waitFor(() => expect(input.store.uploadFailed).toBeTruthy())

    // A dynamic schema swapping rules reboots validation and drops validation-type messages.
    input.props.validation = 'required'
    await settle()
    await wait(50)
    expect(input.store.uploadFailed).toBeTruthy()

    submitForm('upload-form')
    await vi.waitFor(() => expect(onSubmitInvalid).toHaveBeenCalledTimes(1))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('ignores an upload that settles after its file was removed', async () => {
    const gate = deferred()
    const uploadDone = vi.fn()
    // Deliberately ignores the abort signal, like a custom uploader might.
    await mountForm(() => gate.promise, { uploadDone })

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    input.input(undefined, false)
    await settle()

    gate.resolve({ ok: true })
    await settle()
    await wait(50)
    expect(uploadDone).not.toHaveBeenCalled()
    expect(input.store.uploadFailed).toBeUndefined()
    expect(input.store.validating).toBeUndefined()
  })

  it('does not report a removed file\'s late failure', async () => {
    const gate = deferred()
    await mountForm(() => gate.promise)

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    input.input(undefined, false)
    await settle()

    gate.reject(new Error('boom'))
    await settle()
    await wait(50)
    expect(input.store.uploadFailed).toBeUndefined()
  })

  it('treats the upload as successful when the uploadDone callback throws', async () => {
    const gate = deferred()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const uploadDone = () => {
      throw new Error('consumer bug')
    }
    const { onSubmit } = await mountForm(() => gate.promise, { uploadDone })

    const input = getNode('upload-input')!
    input.input(file(), false)
    await settle()
    gate.resolve({ ok: true })
    await settle()
    await wait(50)

    expect(input.store.uploadFailed).toBeUndefined()
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('uploadDone threw'), expect.any(Error))
    submitForm('upload-form')
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    errorSpy.mockRestore()
  })
})

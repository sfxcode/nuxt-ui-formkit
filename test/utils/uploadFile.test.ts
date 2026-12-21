import { afterEach, describe, expect, it, vi } from 'vitest'
import { createXhrUploader } from '../../src/runtime/utils/uploadFile'

afterEach(() => vi.unstubAllGlobals())

describe('createXhrUploader', () => {
  it('rejects without opening a request when the signal is already aborted', async () => {
    const xhr = vi.fn()
    vi.stubGlobal('XMLHttpRequest', xhr)
    const controller = new AbortController()
    controller.abort()

    await expect(createXhrUploader('/up')(new File(['a'], 'a.txt'), { onProgress: () => {}, signal: controller.signal }))
      .rejects.toMatchObject({ name: 'AbortError' })
    expect(xhr).not.toHaveBeenCalled()
  })
})

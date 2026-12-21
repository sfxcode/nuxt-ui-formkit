export interface FileUploadContext {
  /** Report progress as a percentage, 0-100. */
  onProgress: (percent: number) => void
  signal: AbortSignal
}

/** Uploads one file. Resolve with the server response, reject to mark the file failed. */
export type FileUploader = (file: File, ctx: FileUploadContext) => Promise<unknown>

export interface XhrUploaderOptions {
  method?: string
  headers?: Record<string, string>
  /** Multipart field name. Default `file`. */
  fieldName?: string
  withCredentials?: boolean
}

/**
 * Ready-made `FileUploader` that POSTs multipart form data with `XMLHttpRequest`
 * (`fetch` can't report upload progress). Resolves with the parsed JSON body,
 * or the raw text when it isn't JSON.
 */
export function createXhrUploader(url: string, options: XhrUploaderOptions = {}): FileUploader {
  return (file, { onProgress, signal }) => new Promise((resolve, reject) => {
    // An abort that already happened never fires the listener below.
    if (signal.aborted)
      return reject(new DOMException('Upload aborted', 'AbortError'))
    const xhr = new XMLHttpRequest()
    xhr.open(options.method ?? 'POST', url)
    xhr.withCredentials = options.withCredentials ?? false
    for (const [k, v] of Object.entries(options.headers ?? {}))
      xhr.setRequestHeader(k, v)
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100))
    }
    xhr.onload = () => {
      if (xhr.status < 200 || xhr.status >= 300)
        return reject(new Error(`Upload failed (${xhr.status})`))
      try {
        resolve(JSON.parse(xhr.responseText))
      }
      catch {
        resolve(xhr.responseText)
      }
    }
    xhr.onerror = () => reject(new Error('Upload failed (network error)'))
    xhr.onabort = () => reject(new DOMException('Upload aborted', 'AbortError'))
    signal.addEventListener('abort', () => xhr.abort(), { once: true })
    const body = new FormData()
    body.append(options.fieldName ?? 'file', file)
    xhr.send(body)
  })
}

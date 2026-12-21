import DOMPurify from 'dompurify'
import type { Config } from 'dompurify'

/**
 * Strips scripts, event handlers and unsafe URLs from untrusted HTML.
 *
 * DOMPurify needs a DOM. Without one (SSR) it would hand the input back
 * unchanged, so this fails closed and returns an empty string instead; the
 * client sanitizes and renders after hydration.
 */
export function sanitizeHtml(html: string, options?: Config): string {
  if (!html || !DOMPurify.isSupported)
    return ''
  return String(DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, ...options }))
}

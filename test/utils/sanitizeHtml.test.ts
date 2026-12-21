import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from '../../src/runtime/utils/sanitizeHtml'

describe('sanitizeHtml without a DOM (SSR)', () => {
  it('fails closed instead of returning the input', () => {
    expect(typeof document).toBe('undefined')
    expect(sanitizeHtml('<p>hi</p><script>alert(1)</script>')).toBe('')
  })
})

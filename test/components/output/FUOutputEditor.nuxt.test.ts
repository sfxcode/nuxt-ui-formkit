import { describe, expect, it, vi } from 'vitest'
import { nuxtUIOutputEditorDefinition } from '../../../src/runtime/formkit/definitions/output'
import { sanitizeHtml } from '../../../src/runtime/utils/sanitizeHtml'
import { mountFormKit } from '../../support/mountFormKit'

async function mountOutput(value: unknown, props: Record<string, unknown>) {
  return mountFormKit({
    type: 'nuxtUIOutputEditor',
    value,
    inputs: { nuxtUIOutputEditor: nuxtUIOutputEditorDefinition },
    props,
  })
}

describe('sanitizeHtml with a DOM', () => {
  it('drops scripts, handlers and javascript: URLs but keeps formatting', () => {
    const out = sanitizeHtml('<p onclick="x()">a <strong>b</strong></p><script>x()</script><a href="javascript:x()">l</a><img src="a.png" onerror="x()">')
    expect(out).toContain('<strong>b</strong>')
    expect(out).not.toMatch(/script|onclick|onerror|javascript:/i)
  })

  it('accepts options on top of the defaults', () => {
    expect(sanitizeHtml('<p><em>a</em></p>', { FORBID_TAGS: ['em'] })).not.toContain('<em>')
  })
})

describe('FUOutputEditor json', () => {
  it('pretty prints objects and JSON strings', async () => {
    const fromObject = await mountOutput({ a: 1 }, { contentType: 'json' })
    expect(fromObject.find('pre').text()).toBe('{\n  "a": 1\n}')
    const fromString = await mountOutput('{"a":1}', { contentType: 'json', jsonIndent: 4 })
    expect(fromString.find('pre').text()).toBe('{\n    "a": 1\n}')
  })

  it('shows invalid JSON text as it is', async () => {
    const wrapper = await mountOutput('not json', { contentType: 'json' })
    expect(wrapper.find('pre').text()).toBe('not json')
  })
})

describe('FUOutputEditor markdown', () => {
  it('renders underline', async () => {
    const wrapper = await mountOutput('a ++b++ c', { contentType: 'markdown' })
    await vi.waitFor(() => expect(wrapper.find('.comark-content u').text()).toBe('b'))
  })

  it('warns when a markdown or html value is not a string', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await mountOutput({ not: 'a string' }, { contentType: 'html' })
    await vi.waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining('expects a string')))
    warn.mockRestore()
  })
})

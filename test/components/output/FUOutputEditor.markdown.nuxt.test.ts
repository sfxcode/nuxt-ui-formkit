import { describe, expect, it, vi } from 'vitest'
import { nuxtUIOutputEditorDefinition } from '../../../src/runtime/formkit/definitions/output'
import { mountFormKit } from '../../support/mountFormKit'

// Markdown output is rendered by Comark, which strips event handlers and
// `javascript:` URLs but leaves some elements in place. These tests pin what
// must never reach the DOM.
async function render(value: string) {
  const wrapper = await mountFormKit({
    type: 'nuxtUIOutputEditor',
    value,
    inputs: { nuxtUIOutputEditor: nuxtUIOutputEditorDefinition },
    props: { contentType: 'markdown' },
  })
  await vi.waitFor(() => expect(wrapper.html()).toContain('comark-content'))
  return wrapper
}

describe('FUOutputEditor markdown', () => {
  it.each([
    ['script', '<script>window.__xss = true</script>', 'script'],
    ['style', '<style>body{display:none}</style>', 'style'],
    ['iframe', '<iframe src="https://evil.example"></iframe>', 'iframe'],
    ['object', '<object data="https://evil.example"></object>', 'object'],
    ['embed', '<embed src="https://evil.example">', 'embed'],
    ['base', '<base href="https://evil.example/">', 'base'],
    ['meta refresh', '<meta http-equiv="refresh" content="0;url=https://evil.example">', 'meta'],
    ['link', '<link rel="stylesheet" href="https://evil.example/x.css">', 'link'],
    ['form', '<form action="https://evil.example"><button>go</button></form>', 'form'],
    ['svg', '<svg><circle/></svg>', 'svg'],
  ])('drops <%s>', async (_name, markdown, tag) => {
    const wrapper = await render(`before\n\n${markdown}\n\nafter`)
    expect(wrapper.find('.comark-content').element.querySelector(tag)).toBeNull()
    expect(wrapper.text()).toContain('before')
    expect(wrapper.text()).toContain('after')
    expect((window as unknown as { __xss?: boolean }).__xss).toBeUndefined()
  })

  it('strips style and class so Markdown cannot cover the page', async () => {
    const wrapper = await render('<div style="position:fixed;inset:0" class="fixed inset-0 z-50">overlay</div>')
    const div = wrapper.find('.comark-content').element.querySelector('div')
    expect(div?.textContent).toBe('overlay')
    expect(div?.hasAttribute('style')).toBe(false)
    expect(div?.hasAttribute('class')).toBe(false)
  })

  it.each(['button', 'textarea', 'select'])('drops <%s>', async (tag) => {
    const wrapper = await render(`before\n\n<${tag}>x</${tag}>\n\nafter`)
    expect(wrapper.find('.comark-content').element.querySelector(tag)).toBeNull()
  })

  it('turns a hand-written input into inert text, but keeps task-list checkboxes', async () => {
    const wrapper = await render('<input type="text" name="pw">\n\n- [x] done')
    const inputs = wrapper.find('.comark-content').element.querySelectorAll('input')
    expect(inputs).toHaveLength(1)
    expect(inputs[0]!.type).toBe('checkbox')
    expect(inputs[0]!.disabled).toBe(true)
  })

  it('does not resolve ::components to Nuxt UI components', async () => {
    const wrapper = await render('::u-button{label="Click"}\n::\n\nafter')
    expect(wrapper.find('.comark-content').element.querySelector('button, u-button')).toBeNull()
    expect(wrapper.text()).toContain('after')
  })

  it('removes event handlers and javascript: URLs', async () => {
    const wrapper = await render('<img src="javascript:window.__xss = true" onerror="window.__xss = true">\n\n<a href="javascript:window.__xss = true">x</a>')
    const html = wrapper.html()
    expect(html).not.toMatch(/onerror/i)
    expect(html).not.toMatch(/javascript:/i)
  })

  it('still renders ordinary markdown', async () => {
    const wrapper = await render('# Title\n\n**bold** and [a link](https://nuxt.com)\n\n- [x] done\n\n```ts\nconst a = 1\n```')
    const root = wrapper.find('.comark-content').element
    expect(root.querySelector('h1')?.textContent).toBe('Title')
    expect(root.querySelector('strong')?.textContent).toBe('bold')
    expect(root.querySelector('a')?.getAttribute('href')).toBe('https://nuxt.com')
    expect(root.querySelector('input[type="checkbox"]')).not.toBeNull()
    expect(root.querySelector('pre')).not.toBeNull()
  })
})

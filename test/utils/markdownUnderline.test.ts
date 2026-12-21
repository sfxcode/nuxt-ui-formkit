import { describe, expect, it } from 'vitest'
import { underlineToHtml } from '../../src/runtime/utils/markdownUnderline'

describe('underlineToHtml', () => {
  it('converts ++text++', () => {
    expect(underlineToHtml('a ++b c++ d')).toBe('a <u>b c</u> d')
    expect(underlineToHtml('++a++ and ++b++')).toBe('<u>a</u> and <u>b</u>')
  })

  it('allows a single plus inside', () => {
    expect(underlineToHtml('++a+b++')).toBe('<u>a+b</u>')
  })

  it('leaves C++ alone', () => {
    expect(underlineToHtml('C++11 vs C++14')).toBe('C++11 vs C++14')
    expect(underlineToHtml('i++ then j++')).toBe('i++ then j++')
  })

  it('leaves code and URLs alone', () => {
    for (const text of [
      '`++a++`',
      '``++a++``',
      '```\n++a++\n```',
      '~~~\n++a++\n~~~',
      '    ++a++',
      '[x](https://e.com/++a++)',
      '<https://e.com/++a++>',
    ])
      expect(underlineToHtml(text)).toBe(text)
  })

  it('still converts inside indented list items', () => {
    expect(underlineToHtml('- a\n    - ++b++')).toBe('- a\n    - <u>b</u>')
  })
})

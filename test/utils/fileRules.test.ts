import { describe, expect, it } from 'vitest'
import { fileRules, parseFileSize } from '../../src/runtime/utils/fileRules'

const node = (value: unknown) => ({ value }) as never
const file = (bytes: number) => new File([new Uint8Array(bytes)], 'a.bin')

describe('file rules', () => {
  it('parses sizes', () => {
    expect(parseFileSize('5MB')).toBe(5 * 1024 ** 2)
    expect(parseFileSize('512 kb')).toBe(512 * 1024)
    expect(parseFileSize('100')).toBe(100)
    expect(parseFileSize('x')).toBeNaN()
  })
  it('maxFileSize checks single and multiple files and ignores empty', () => {
    expect(fileRules.maxFileSize(node(file(10)), '1kb')).toBe(true)
    expect(fileRules.maxFileSize(node(file(2048)), '1kb')).toBe(false)
    expect(fileRules.maxFileSize(node([file(10), file(2048)]), '1kb')).toBe(false)
    expect(fileRules.maxFileSize(node(null), '1kb')).toBe(true)
  })
  it('minFileSize and maxFiles', () => {
    expect(fileRules.minFileSize(node(file(10)), '1kb')).toBe(false)
    expect(fileRules.maxFiles(node([file(1), file(1)]), '1')).toBe(false)
  })
})

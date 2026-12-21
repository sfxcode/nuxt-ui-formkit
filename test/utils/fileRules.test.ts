import { createNode } from '@formkit/core'
import { createValidationPlugin } from '@formkit/validation'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fileRuleMessages, fileRules, parseFileSize } from '../../src/runtime/utils/fileRules'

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

// Goes through FormKit's own rule parser (string arguments, comma splitting), which
// calling the rule functions directly with a fake node does not.
async function validate(validation: string, value: unknown) {
  const node = createNode({ type: 'input', value, props: { validation }, plugins: [createValidationPlugin(fileRules)] })
  await node.settled
  await vi.waitFor(() => expect(node.store.validating).toBeUndefined())
  return Object.keys(node.store).filter(k => k.startsWith('rule_'))
}

describe('file rules through FormKit', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  afterEach(() => warn.mockClear())

  it('accepts and rejects with a parsed limit', async () => {
    expect(await validate('maxFileSize:1kb', file(10))).toEqual([])
    expect(await validate('maxFileSize:1kb', file(2048))).toEqual(['rule_maxFileSize'])
    expect(await validate('maxFiles:1', [file(1), file(1)])).toEqual(['rule_maxFiles'])
    expect(await validate('maxFileSize:1kb|maxFiles:2', undefined)).toEqual([])
  })

  it.each(['maxFileSize:5M', 'maxFileSize:5MiB', 'maxFileSize:1TB', 'maxFileSize:1e6', 'maxFileSize:1,5MB', 'minFileSize:x', 'maxFileSize'])(
    'fails closed and warns for the unparsable limit in "%s"',
    async (validation) => {
      const name = validation.split(':')[0]!
      expect(await validate(validation, file(10))).toEqual([`rule_${name}`])
      expect(warn).toHaveBeenCalledWith(expect.stringContaining(`"${name}"`))
    },
  )

  it.each(['maxFiles:abc', 'maxFiles:-1', 'maxFiles:1.5', 'maxFiles'])('fails closed for the invalid count in "%s", even with no files', async (validation) => {
    expect(await validate(validation, undefined)).toEqual(['rule_maxFiles'])
  })

  it('warns once per distinct invalid limit', async () => {
    await validate('maxFileSize:once-only', file(1))
    await validate('maxFileSize:once-only', file(1))
    expect(warn.mock.calls.filter(([m]) => String(m).includes('once-only'))).toHaveLength(1)
  })
})

describe('file rule messages', () => {
  const ctx = (...args: string[]) => ({ args })
  it('are available in en and de and format the limit', () => {
    expect(fileRuleMessages.en.validation.maxFileSize(ctx('5MB'))).toBe('Files must be smaller than 5 MB.')
    expect(fileRuleMessages.de.validation.maxFileSize(ctx('5MB'))).toBe('Dateien dürfen höchstens 5 MB groß sein.')
    expect(fileRuleMessages.en.validation.maxFiles(ctx('3'))).toBe('Select at most 3 files.')
    expect(fileRuleMessages.fr.validation.maxFileSize(ctx('5MB'))).toBe('Les fichiers ne doivent pas dépasser 5 MB.')
    expect(fileRuleMessages.fr.validation.maxFiles(ctx('3'))).toBe('Sélectionnez au maximum 3 fichiers.')
  })
  it('do not print NaN for an invalid limit', () => {
    expect(fileRuleMessages.en.validation.minFileSize(ctx('5M'))).toBe('Files must be at least 5M.')
  })
})

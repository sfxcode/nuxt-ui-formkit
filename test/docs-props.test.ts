import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { definitionProps, pages, withAcceptedLines } from '../scripts/docs-props.mjs'

// The "Accepted props" line under each input and output section of the docs is generated from the definition's
// `props` whitelist (`node scripts/docs-props.mjs`). A prop outside it is silently dropped, so the list is the truth.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

describe.each(pages)('$file accepted props', ({ file, definitions }) => {
  const props = definitionProps(definitions)
  const markdown = readFileSync(resolve(root, file), 'utf-8')

  it('reads the definitions (sanity)', () => {
    expect(Object.keys(props).length).toBeGreaterThan(10)
  })

  it('has a section for every type', () => {
    const headings = new Set([...markdown.matchAll(/^### (nuxtUI\w+)\s*$/gm)].map(match => match[1]))
    expect(Object.keys(props).filter(type => !headings.has(type))).toEqual([])
  })

  it('is up to date (run `node scripts/docs-props.mjs`)', () => {
    expect(withAcceptedLines(markdown, props)).toBe(markdown)
  })
})

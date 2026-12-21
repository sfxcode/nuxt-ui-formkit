import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// A repeater prop that is documented but not in the definition's `props` list is a silent no-op for the reader
// (FormKit passes it on as a plain attribute), and one that is in the list but not documented cannot be found.
// This holds the two together: docs/components/repeater.md (and the drag reference page) against definitions/repeater.ts.
const here = dirname(fileURLToPath(import.meta.url))
const read = (path: string) => readFileSync(resolve(here, path), 'utf-8')

const definition = read('../src/runtime/formkit/definitions/repeater.ts')
const props = [...(definition.match(/props:\s*\[(.*?)\]/s)?.[1] ?? '').matchAll(/'(\w+)'/g)].map(match => match[1] as string)
const pages = ['../docs/components/repeater.md', '../docs/components/repeater-drag-configuration.md'].map(read)
const text = pages.join('\n')

const camelize = (name: string) => name.replace(/-(\w)/g, (_, c: string) => c.toUpperCase())

// Attributes every FormKit input takes, or that Vue/FormKit own.
const FORMKIT_ATTRIBUTES = new Set(['type', 'name', 'label', 'help', 'id', 'value', 'validation', 'validationVisibility', 'validationLabel', 'disabled', 'class', 'plugins', 'config', 'sectionsSchema', 'preserve', 'ignore', 'delay', 'key', 'ref', 'modelValue', 'onInput', 'onNode'])

describe('repeater docs match the definition', () => {
  it('finds the definition props (sanity)', () => {
    expect(props.length).toBeGreaterThan(20)
  })

  it('documents every prop', () => {
    const missing = props.filter(prop => !new RegExp(`\\b${prop}\\b|\\b${prop.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)}\\b`).test(text))
    expect(missing).toEqual([])
  })

  it('uses only props that exist on <FormKit type="nuxtUIRepeater"> examples', () => {
    const unknown: string[] = []
    const tags = text.split('<FormKit').slice(1).map(chunk => chunk.slice(0, chunk.indexOf('>'))).filter(tag => tag.includes('type="nuxtUIRepeater"'))
    for (const tag of tags) {
      const withoutValues = tag.replace(/="[^"]*"|='[^']*'/g, '=')
      for (const [, attribute] of withoutValues.matchAll(/(?:^|\s)(?:v-model:|v-bind:|:|@)?([a-zA-Z][\w-]*)(?:=|\s|$)/g)) {
        const name = camelize(attribute as string)
        if (!props.includes(name) && !FORMKIT_ATTRIBUTES.has(name) && !name.startsWith('v'))
          unknown.push(attribute as string)
      }
    }
    expect([...new Set(unknown)]).toEqual([])
  })

  it('lists only bold prop names that exist in the "Props:" bullet lists', () => {
    const unknown = [...text.matchAll(/^- \*\*(\w+)\*\* - /gm)].map(match => match[1] as string).filter(name => /^(?:drag|display|hide|button|insert|list|always|min|max|move|remove|clone|add)/.test(name) && !props.includes(name))
    expect(unknown).toEqual([])
  })
})

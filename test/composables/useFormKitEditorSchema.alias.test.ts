import { describe, expect, it } from 'vitest'
import { useFormKitEditorSchema } from '../../src/runtime/composables/useFormKitEditorSchema'

type Node = { name?: string, if?: string }

// Evaluates a node's `if:` expression for a given field type and section, the way FormKit would.
function visible(node: Node | undefined, type: string, section: string): boolean {
  if (!node?.if)
    return true
  const expression = node.if
    .replace(/\$get\(_dollar_formkit_\d+\)\.value/g, JSON.stringify(type))
    .replace(/\$get\(section_\d+\)\.value/g, JSON.stringify(section))
  return new Function(`return (${expression})`)() as boolean
}

describe('useFormKitEditorSchema field visibility for form* aliases', () => {
  const nodes = useFormKitEditorSchema().editorSchema() as unknown as Node[]
  const byName = (name: string) => nodes.find(node => node.name === name)

  it.each([['nuxtUIRadioGroup', 'formRadioGroup'], ['nuxtUICheckboxGroup', 'formCheckboxGroup']])('%s and %s show Legend, not Label', (nuxtName, formName) => {
    for (const type of [nuxtName, formName]) {
      expect(visible(byName('legend'), type, 'base')).toBe(true)
      expect(visible(byName('label'), type, 'base')).toBe(false)
    }
  })

  it('shows Label, not Legend, for non-group aliases', () => {
    expect(visible(byName('label'), 'formInput', 'base')).toBe(true)
    expect(visible(byName('legend'), 'formInput', 'base')).toBe(false)
  })

  it('treats alias nodes like their nuxtUI counterparts in the options section', () => {
    const optionNodes = nodes.filter(node => node.if?.includes('\'options\''))
    expect(optionNodes.length).toBeGreaterThan(0)
    const shown = (type: string) => optionNodes.filter(node => visible(node, type, 'options')).length
    expect(shown('formRadioGroup')).toBe(shown('nuxtUIRadioGroup'))
    expect(shown('formSelect')).toBe(shown('nuxtUISelect'))
    expect(shown('formInput')).toBe(shown('nuxtUIInput'))
  })
})

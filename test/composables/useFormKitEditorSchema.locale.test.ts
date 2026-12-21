import { describe, expect, it } from 'vitest'
import { createApp, ref } from 'vue'
import { useFormKitEditorSchema } from '../../src/runtime/composables/useFormKitEditorSchema'

// Built under a Nuxt UI locale: the labels follow it (English without one).
function labels(code?: string) {
  const app = createApp({})
  if (code)
    app.provide(Symbol.for('nuxt-ui.locale-context'), ref({ code }))
  const nodes = app.runWithContext(() => useFormKitEditorSchema().editorSchema()) as unknown as { name?: string, label?: string }[]
  return nodes.map(node => node.label).filter(Boolean)
}

describe('useFormKitEditorSchema labels', () => {
  it('are English by default', () => {
    expect(labels()).toContain('Field Type')
  })

  it('follow the Nuxt UI locale', () => {
    expect(labels('de')).toContain('Feldtyp')
    expect(labels('de')).not.toContain('Field Type')
    expect(labels('fr')).toContain('Type de champ')
  })
})

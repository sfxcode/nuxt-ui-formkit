import { describe, expect, it } from 'vitest'
import { formkitMessages } from '../../src/runtime/locale/messages'
import { extendFormkitLocale } from '../../src/runtime/locale/extendFormkitLocale'
import { translateFormkit } from '../../src/runtime/utils/frameworkLocale'

describe('translateFormkit', () => {
  it('has the same keys in every built-in language', () => {
    const keys = Object.keys(formkitMessages.en).sort()
    expect(Object.keys(formkitMessages.de).sort()).toEqual(keys)
    expect(Object.keys(formkitMessages.fr).sort()).toEqual(keys)
  })

  it('translates by the Nuxt UI locale code, regional codes by their base language', () => {
    expect(translateFormkit({ code: 'de' }, 'save')).toBe('Speichern')
    expect(translateFormkit({ code: 'fr-CA' }, 'cancel')).toBe('Annuler')
    expect(translateFormkit({ code: 'de-AT' }, 'yes')).toBe('Ja')
  })

  it('falls back to English for a language it does not have, and without a locale', () => {
    expect(translateFormkit({ code: 'ja' }, 'save')).toBe('Save')
    expect(translateFormkit(undefined, 'save')).toBe('Save')
  })

  it('lets the app extend a language through messages.formkit', () => {
    const es = { code: 'es', messages: { formkit: { save: 'Guardar' } } }
    expect(translateFormkit(es, 'save')).toBe('Guardar')
    expect(translateFormkit(es, 'cancel')).toBe('Cancel')
    expect(translateFormkit({ code: 'de', messages: { formkit: { save: 'Sichern' } } }, 'save')).toBe('Sichern')
  })

  it('fills the placeholders and leaves unknown ones visible', () => {
    expect(translateFormkit({ code: 'de' }, 'movedTo', { position: 2, total: 5 })).toBe('Auf Position 2 von 5 verschoben')
    expect(translateFormkit({ code: 'en' }, 'movedTo', { position: 2 })).toBe('Moved to position 2 of {total}')
  })
})

describe('extendFormkitLocale', () => {
  const es = { code: 'es', name: 'Español', messages: { alert: { close: 'Cerrar' } } }

  it('adds the formkit namespace and keeps the rest of the locale', () => {
    const extended = extendFormkitLocale(es, { save: 'Guardar' })
    expect(extended.messages.alert.close).toBe('Cerrar')
    expect(translateFormkit(extended, 'save')).toBe('Guardar')
    expect(translateFormkit(extended, 'cancel')).toBe('Cancel')
  })

  it('merges over an earlier extension without mutating the input', () => {
    const once = extendFormkitLocale(es, { save: 'Guardar' })
    const twice = extendFormkitLocale(once, { cancel: 'Cancelar' })
    expect(translateFormkit(twice, 'save')).toBe('Guardar')
    expect(translateFormkit(twice, 'cancel')).toBe('Cancelar')
    expect(es.messages).toEqual({ alert: { close: 'Cerrar' } })
  })
})

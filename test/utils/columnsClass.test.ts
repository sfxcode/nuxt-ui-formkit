import { describe, expect, it } from 'vitest'
import { COLUMNS_CLASS, columnsFormClass, columnsSpanClass } from '../../src/runtime/utils/columnsClass'

describe('columnsClass', () => {
  it('is empty when no columns are requested', () => {
    expect(columnsFormClass(undefined)).toBe('')
    expect(columnsSpanClass(undefined)).toBe('')
  })

  it('builds a container-query grid per column count', () => {
    expect(columnsFormClass(1)).toBe('grid grid-cols-1 gap-x-6 gap-y-3')
    expect(columnsFormClass(2)).toContain('@xl:grid-cols-2')
    expect(columnsFormClass(3)).toContain('@4xl:grid-cols-3')
    expect(columnsFormClass(4)).toContain('@4xl:grid-cols-4')
  })

  it('spans actions and messages full width when columns are set', () => {
    expect(columnsSpanClass(2)).toBe('col-span-full')
  })

  it('keeps every class a verbatim literal for Tailwind', () => {
    for (const value of Object.values(COLUMNS_CLASS))
      expect(value).not.toMatch(/[${}]/)
  })
})

import { describe, expect, it } from 'vitest'
import { formkitConfigPassthroughSource, formkitConfigSource } from '../src/formkit-config-source'

const paths = { helperPath: '/pkg/createNuxtUiFormkitConfig', mergePath: '/pkg/mergeConfig' }

describe('formkitConfigSource', () => {
  it('merges nothing over this module\'s config when the consumer has no config', () => {
    const source = formkitConfigSource({ ...paths, options: { multiStep: false, formPrefix: true } })
    expect(source).toContain('import { createNuxtUiFormkitConfig } from "/pkg/createNuxtUiFormkitConfig"')
    expect(source).toContain('createNuxtUiFormkitConfig({"multiStep":false,"formPrefix":true}),')
    expect(source).toContain('  {},')
    expect(source).not.toContain('userConfig')
  })

  it('imports the consumer\'s config and accepts a function or an object', () => {
    const source = formkitConfigSource({ ...paths, userConfig: '/app/formkit.config.ts', options: {} })
    expect(source).toContain('import userConfig from "/app/formkit.config.ts"')
    expect(source).toContain('typeof userConfig === \'function\' ? userConfig() : userConfig')
  })

  it('quotes paths safely', () => {
    const source = formkitConfigSource({ ...paths, userConfig: '/my "app"/formkit.config.ts', options: {} })
    expect(source).toContain('"/my \\"app\\"/formkit.config.ts"')
  })

  it('is valid module code', () => {
    const source = formkitConfigSource({ ...paths, userConfig: '/app/formkit.config.ts', options: { multiStep: true } })
    expect(() => new Function(source.replace(/^import .*$/gm, '').replace('export default', 'return'))).not.toThrow()
  })
})

describe('formkitConfigPassthroughSource', () => {
  it('hands the consumer config straight through, or an empty one', () => {
    expect(formkitConfigPassthroughSource('/app/formkit.config.ts')).toBe('import userConfig from "/app/formkit.config.ts"\nexport default userConfig\n')
    expect(formkitConfigPassthroughSource()).toBe('export default {}\n')
  })

  it('writes import specifiers with forward slashes (Windows paths)', () => {
    const source = formkitConfigSource({ helperPath: 'C:\\p\\h.mjs', mergePath: 'C:\\p\\m.mjs', userConfig: 'C:\\app\\formkit.config.ts', options: {} })
    expect(source).toContain('from "C:/app/formkit.config.ts"')
    expect(source).not.toContain('\\\\')
  })
})

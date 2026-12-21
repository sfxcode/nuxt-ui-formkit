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

describe('formkitConfigSource module options', () => {
  const extra = {
    i18n: { path: '/pkg/i18n.mjs', locales: ['en', 'de', 'zh-CN'] },
    autoAnimate: { path: '/pkg/autoAnimate', options: { duration: 250 }, targets: { form: ['form'] } },
    noIconLoader: true,
  }

  it('registers the listed locales (en is built in), a loader-less icon setup and the auto-animate plugin', () => {
    const source = formkitConfigSource({ ...paths, options: {}, ...extra })
    expect(source).toContain('import { locales as i18nLocales } from "/pkg/i18n.mjs"')
    expect(source).toContain('["de","zh-CN"].map(name => [name, i18nLocales[name]])')
    expect(source).not.toContain('"en"')
    expect(source).toContain('iconLoader: () => undefined')
    expect(source).toContain('createAutoAnimatePlugin({"duration":250}, {"form":["form"]})')
  })

  it('imports your own definitions and registers them over the module\'s', () => {
    const source = formkitConfigSource({ ...paths, options: {}, inputs: { 'temperature': '/app/formkit/temperature.ts', 'my-out': '/app/o.ts' } })
    expect(source).toContain('import ownInput0 from "/app/formkit/temperature.ts"')
    expect(source).toContain('import ownInput1 from "/app/o.ts"')
    expect(source).toContain('inputs: { ...ours.inputs, "temperature": ownInput0, "my-out": ownInput1 }')
    expect(() => new Function(source.replace(/^import .*$/gm, '').replace('export default', 'return'))).not.toThrow()
  })

  it('appends your own plugins after the module\'s, with auto-animate', () => {
    const source = formkitConfigSource({ ...paths, options: {}, plugins: ['/app/a.ts', '/app/b.ts'], autoAnimate: extra.autoAnimate })
    expect(source).toContain('import ownPlugin0 from "/app/a.ts"')
    expect(source).toContain('plugins: [...(ours.plugins ?? []), createAutoAnimatePlugin({"duration":250}, {"form":["form"]}), ownPlugin0, ownPlugin1]')
    expect(() => new Function(source.replace(/^import .*$/gm, '').replace('export default', 'return'))).not.toThrow()
  })

  it('adds nothing when no option asks for it', () => {
    const source = formkitConfigSource({ ...paths, options: {}, i18n: { path: '/pkg/i18n.mjs', locales: ['en'] } })
    expect(source).not.toContain('i18n')
    expect(source).not.toContain('iconLoader')
    expect(source).not.toContain('AutoAnimate')
  })

  it('is valid module code with everything on', () => {
    const source = formkitConfigSource({ ...paths, userConfig: '/app/c.ts', options: {}, ...extra })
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

// The file `@formkit/nuxt` is pointed at (`formkit.configFile`) when `autoRegister` is on: this module's config
// (`createNuxtUiFormkitConfig`) with the consumer's own `formkit.config` laid over it, if they have one.
export interface FormkitConfigSourceOptions {
  /** Absolute path of `createNuxtUiFormkitConfig`'s module. */
  helperPath: string
  /** Absolute path of `mergeConfig`'s module. */
  mergePath: string
  /** Absolute path of the consumer's own FormKit config, when they have one. */
  userConfig?: string
  /** Passed to `createNuxtUiFormkitConfig`. */
  options: { multiStep?: boolean, formPrefix?: boolean }
  /** Absolute path of `@formkit/i18n`, and the locale names (its `locales` keys, e.g. `de`, `zh-CN`) to register. */
  i18n?: { path: string, locales: string[] }
  /** This module's `createAutoAnimatePlugin` (absolute path) with the arguments to call it with, when the module option asks for it. */
  autoAnimate?: { path: string, options: Record<string, unknown>, targets: Record<string, string[]> }
  /** Your own input and output definitions: type name -> absolute path of a module whose default export is the definition. */
  inputs?: Record<string, string>
  /** Your own FormKit plugins: absolute paths of modules whose default export is the plugin function. */
  plugins?: string[]
  /** Turn FormKit's own icon loader off (this module uses Nuxt UI icons). */
  noIconLoader?: boolean
}

// Import specifiers use forward slashes on every platform.
const specifier = (path: string) => JSON.stringify(path.replaceAll('\\', '/'))

/** The same file for a consumer who turned `autoRegister` off but whose `configFile` override is already in place. */
export function formkitConfigPassthroughSource(userConfig?: string): string {
  return userConfig ? `import userConfig from ${specifier(userConfig)}\nexport default userConfig\n` : 'export default {}\n'
}

export function formkitConfigSource({ helperPath, mergePath, userConfig, options, i18n, autoAnimate, noIconLoader, inputs, plugins }: FormkitConfigSourceOptions): string {
  const locales = i18n?.locales.filter(name => name !== 'en') ?? []
  const base = `createNuxtUiFormkitConfig(${JSON.stringify(options)})`
  const inputEntries = Object.entries(inputs ?? {})
  const extras = [
    inputEntries.length ? `inputs: { ...ours.inputs, ${inputEntries.map(([name], index) => `${JSON.stringify(name)}: ownInput${index}`).join(', ')} }` : '',
    locales.length ? `locales: Object.fromEntries(${JSON.stringify(locales)}.map(name => [name, i18nLocales[name]]).filter(([, locale]) => locale))` : '',
    noIconLoader ? 'iconLoader: () => undefined' : '',
  ].filter(Boolean)
  const pluginExpressions = [
    autoAnimate ? `createAutoAnimatePlugin(${JSON.stringify(autoAnimate.options)}, ${JSON.stringify(autoAnimate.targets)})` : '',
    ...(plugins ?? []).map((_, index) => `ownPlugin${index}`),
  ].filter(Boolean)
  const ours = extras.length || pluginExpressions.length
    ? `(() => {\n    const ours = ${base}\n    return { ...ours, ${[...extras, pluginExpressions.length ? `plugins: [...(ours.plugins ?? []), ${pluginExpressions.join(', ')}]` : ''].filter(Boolean).join(', ')} }\n  })()`
    : base
  return [
    ...inputEntries.map(([, path], index) => `import ownInput${index} from ${specifier(path)}`),
    ...(plugins ?? []).map((path, index) => `import ownPlugin${index} from ${specifier(path)}`),
    locales.length && i18n ? `import { locales as i18nLocales } from ${specifier(i18n.path)}` : '',
    autoAnimate ? `import { createAutoAnimatePlugin } from ${specifier(autoAnimate.path)}` : '',
    `import { createNuxtUiFormkitConfig } from ${specifier(helperPath)}`,
    `import { mergeFormkitConfig } from ${specifier(mergePath)}`,
    userConfig ? `import userConfig from ${specifier(userConfig)}` : '',
    'export default () => mergeFormkitConfig(',
    `  ${ours},`,
    userConfig ? '  typeof userConfig === \'function\' ? userConfig() : userConfig,' : '  {},',
    ')',
    '',
  ].filter(line => line !== '' || false).join('\n') + '\n'
}

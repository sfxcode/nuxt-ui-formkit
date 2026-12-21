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
}

// Import specifiers use forward slashes on every platform.
const specifier = (path: string) => JSON.stringify(path.replaceAll('\\', '/'))

/** The same file for a consumer who turned `autoRegister` off but whose `configFile` override is already in place. */
export function formkitConfigPassthroughSource(userConfig?: string): string {
  return userConfig ? `import userConfig from ${specifier(userConfig)}\nexport default userConfig\n` : 'export default {}\n'
}

export function formkitConfigSource({ helperPath, mergePath, userConfig, options }: FormkitConfigSourceOptions): string {
  return [
    `import { createNuxtUiFormkitConfig } from ${specifier(helperPath)}`,
    `import { mergeFormkitConfig } from ${specifier(mergePath)}`,
    userConfig ? `import userConfig from ${specifier(userConfig)}` : '',
    'export default () => mergeFormkitConfig(',
    `  createNuxtUiFormkitConfig(${JSON.stringify(options)}),`,
    userConfig ? '  typeof userConfig === \'function\' ? userConfig() : userConfig,' : '  {},',
    ')',
    '',
  ].join('\n')
}

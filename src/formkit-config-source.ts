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

export function formkitConfigSource({ helperPath, mergePath, userConfig, options }: FormkitConfigSourceOptions): string {
  return [
    `import { createNuxtUiFormkitConfig } from ${JSON.stringify(helperPath)}`,
    `import { mergeFormkitConfig } from ${JSON.stringify(mergePath)}`,
    userConfig ? `import userConfig from ${JSON.stringify(userConfig)}` : '',
    'export default () => mergeFormkitConfig(',
    `  createNuxtUiFormkitConfig(${JSON.stringify(options)}),`,
    userConfig ? '  typeof userConfig === \'function\' ? userConfig() : userConfig,' : '  {},',
    ')',
    '',
  ].join('\n')
}

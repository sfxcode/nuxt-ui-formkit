import { defineNuxtModule, addPlugin, createResolver, addComponent, addImportsDir } from '@nuxt/kit'

import { runtimeSourceDirective } from './tailwind-source'

// Module options TypeScript interface definition
export interface ModuleOptions {
  /**
   * Register the module's runtime components as a Tailwind `@source` (on Nuxt UI's
   * generated `ui.css`) so their utility classes end up in your CSS. Turn off if
   * you add the `@source` yourself.
   * @default true
   */
  tailwindSource?: boolean
}

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-ui-formkit',
    configKey: 'nuxtUiFormkit',
    compatibility: {
      nuxt: '>=4.0.0',
    },
  },
  // Default configuration options of the Nuxt module
  defaults: {
    tailwindSource: true,
  },
  setup(options, _nuxt) {
    const resolver = createResolver(import.meta.url)

    // Do not add the extension since the `.ts` will be transpiled to `.mjs` after `npm run prepack`
    addPlugin(resolver.resolve('./runtime/plugin'))

    addImportsDir(resolver.resolve('./runtime/composables'))

    // Tailwind v4 does not scan node_modules, and Nuxt UI only adds the app dirs of the
    // Nuxt layers as sources, so utilities used by the runtime components (`min-h-32`,
    // `w-fit`, ...) would be missing from a consumer's CSS. Append our runtime dir as a
    // `@source` to Nuxt UI's generated `ui.css`, which the consumer's CSS already imports.
    const runtimeDir = resolver.resolve('./runtime')
    if (options.tailwindSource) _nuxt.hook('app:templates', (app) => {
      const uiCss = app.templates.find(t => t.filename === 'ui.css')
      const getContents = uiCss?.getContents
      if (!uiCss || !getContents) return
      uiCss.getContents = async (data) => {
        const contents = await getContents(data)
        return `${runtimeSourceDirective(runtimeDir)}\n${contents}`
      }
    })

    const NPM_PCK_FORMKIT_NUXT_UI = '@sfxcode/nuxt-ui-formkit'

    const componentNames = ['FUDataView', 'FUDataEdit', 'FUDataDebug', 'FUAutoForm']
    componentNames.forEach(name =>
      addComponent({
        name,
        filePath: resolver.resolve('./runtime/components/' + name + '.vue'),
        chunkName: NPM_PCK_FORMKIT_NUXT_UI,
      }),
    )
  },
})

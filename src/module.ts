import { defineNuxtModule, addPlugin, createResolver, addComponent, addImportsDir } from '@nuxt/kit'

// Module options TypeScript interface definition
export type ModuleOptions = Record<string, never>

export default defineNuxtModule<ModuleOptions>({
  meta: {
    name: 'nuxt-ui-formkit',
    configKey: 'nuxtUiFormkit',
    compatibility: {
      nuxt: '>=4.0.0',
    },
  },
  // Default configuration options of the Nuxt module
  defaults: {},
  setup(_options, _nuxt) {
    const resolver = createResolver(import.meta.url)

    // Do not add the extension since the `.ts` will be transpiled to `.mjs` after `npm run prepack`
    addPlugin(resolver.resolve('./runtime/plugin'))

    addImportsDir(resolver.resolve('./runtime/composables'))

    // Tailwind v4 does not scan node_modules, and Nuxt UI only adds the app dirs of the
    // Nuxt layers as sources, so utilities used by the runtime components (`min-h-32`,
    // `w-fit`, ...) would be missing from a consumer's CSS. Append our runtime dir as a
    // `@source` to Nuxt UI's generated `ui.css`, which the consumer's CSS already imports.
    const runtimeDir = resolver.resolve('./runtime')
    _nuxt.hook('app:templates', (app) => {
      const uiCss = app.templates.find(t => t.filename === 'ui.css')
      const getContents = uiCss?.getContents
      if (!uiCss || !getContents) return
      uiCss.getContents = async (data) => {
        const contents = await getContents(data)
        return `@source "${runtimeDir}/**/*.vue";\n${contents}`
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

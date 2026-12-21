import { defineNuxtModule, addPlugin, createResolver, addComponent, addImports } from '@nuxt/kit'

import { publicImports } from './public-api'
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
  /**
   * Development-only warnings for failures that are otherwise silent (a mistyped prop, `required`
   * on a checkbox, an unregistered `$cmp`, a native `Date` given to a date input...). Never active in
   * a production build. Set to `false` to silence them.
   * @default true
   */
  diagnostics?: boolean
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
    diagnostics: true,
  },
  setup(options, _nuxt) {
    const resolver = createResolver(import.meta.url)

    // Read by the runtime plugin; the public config is the one place a module option reaches the client.
    _nuxt.options.runtimeConfig.public.nuxtUiFormkit = { ...(_nuxt.options.runtimeConfig.public.nuxtUiFormkit as Record<string, unknown> | undefined), diagnostics: options.diagnostics ?? true }

    // Do not add the extension since the `.ts` will be transpiled to `.mjs` after `npm run prepack`
    addPlugin(resolver.resolve('./runtime/plugin'))

    // Only the public composables (see public-api.ts), not the whole directory: the rest are internals of the components.
    addImports(publicImports.flatMap(({ file, names, types = [] }) => [
      ...names.map(name => ({ name, from: resolver.resolve(`./runtime/composables/${file}`) })),
      ...types.map(name => ({ name, type: true, from: resolver.resolve(`./runtime/composables/${file}`) })),
    ]))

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

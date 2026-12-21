import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import type { Nuxt } from '@nuxt/schema'
import { fileURLToPath } from 'node:url'
import { defineNuxtModule, addPlugin, createResolver, addComponent, addImports, useLogger, resolvePath } from '@nuxt/kit'

import { formkitConfigPassthroughSource, formkitConfigSource } from './formkit-config-source'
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
  /**
   * Register the nuxtUI inputs and outputs, the asterisk plugin and the file rules with FormKit, merged
   * under your own `formkit.config.ts` (if you have one): your inputs, plugins, rules and messages are added
   * to ours and win on a name clash. Turn off to wire it up yourself with `createNuxtUiFormkitConfig()`.
   * @default true
   */
  autoRegister?: boolean
  /**
   * The languages FormKit knows, by their `@formkit/i18n` name (`['en', 'de', 'fr']`, `'zh-CN'`). English is always
   * there. Your own `formkit.config.ts` can add more (`locales`), and they are merged. Needs `autoRegister`.
   * @default ['en']
   */
  locales?: string[]
  /**
   * Your own input and output definitions, by type name: the path of a module (aliases like `~` work) whose
   * default export is the `createInput()` definition. Functions cannot live in `nuxt.config.ts`, so it is a path.
   * Registered next to the module's own; a name that is also one of theirs replaces it. Needs `autoRegister`.
   * @example { inputs: { myOutput: '~/formkit/myOutput' } }
   * @default {}
   */
  inputs?: Record<string, string>
  /**
   * Your own FormKit plugins: paths of modules (aliases like `~` work) whose default export is the plugin function,
   * `export default createAutoAnimatePlugin(...)` or `export default (node) => { ... }`. They run after the module's
   * own plugins. Needs `autoRegister`.
   * @example { plugins: ['~/formkit/myPlugin'] }
   * @default []
   */
  plugins?: string[]
  /**
   * Register `createAutoAnimatePlugin()`: `true` animates the outer and inner sections of every input, forms and the
   * repeater list (250ms, ease-in-out); pass `{ options, targets }` for your own arguments (as for the function).
   * Needs `autoRegister`; a `createAutoAnimatePlugin(...)` in your own `formkit.config.ts` replaces it.
   * @default false
   */
  autoAnimate?: boolean | { options?: Record<string, unknown>, targets?: Record<string, string[]> }
  /**
   * Keep FormKit's own icon loader (it fetches its icons from a CDN). Off by default: this module renders Nuxt UI
   * icons. Needs `autoRegister`.
   * @default false
   */
  iconLoader?: boolean
  /**
   * Make FormKit's locale follow Nuxt UI's (the `locale` of `UApp`), so validation messages change language with
   * the rest of the UI. The matching locale must be registered in your FormKit config (`locales`); a `locale` set
   * there yourself wins. Needs `autoRegister`.
   * @default true
   */
  localeSync?: boolean
  /**
   * Register `createMultiStepPlugin()` so `nuxtUIMultiStep`/`nuxtUIStep` work. Only with `autoRegister`.
   * @default false
   */
  multiStep?: boolean
  /**
   * Also register every input and output under the `form` prefix (`formInput`, `formSelect`, ...).
   * Only with `autoRegister`.
   * @default true
   */
  formPrefix?: boolean
}

type ModuleNuxt = Nuxt & { options: Nuxt['options'] & { nuxtUiFormkit?: ModuleOptions, formkit?: { configFile?: string } } }

// Where the consumer's own FormKit config lives, if it exists (the lookup `@formkit/nuxt` itself does).
function findUserFormkitConfig(nuxt: ModuleNuxt): string | undefined {
  const base = resolve(nuxt.options.rootDir, nuxt.options.formkit?.configFile || 'formkit.config')
  // The extensions and their order `@formkit/nuxt` resolves with (Nuxt's own list).
  const candidates = /\.[cm]?[jt]sx?$/.test(base) ? [base] : ['mjs', 'js', 'cjs', 'mts', 'ts', 'cts', 'tsx', 'jsx'].map(ext => `${base}.${ext}`)
  return candidates.find(path => existsSync(path))
}

// The consumer's config path, read in `moduleDependencies` before our override replaces `formkit.configFile`.
const userConfigPaths = new WeakMap<object, string | undefined>()

// The config `@formkit/nuxt` is pointed at: ours, with the consumer's laid over it.
function generatedConfigPath(nuxt: ModuleNuxt): string {
  return join(nuxt.options.buildDir, 'nuxt-ui-formkit', 'formkit.config.mjs')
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
    autoRegister: true,
    localeSync: true,
    locales: ['en'],
    autoAnimate: false,
    inputs: {},
    plugins: [],
    iconLoader: false,
    multiStep: false,
    formPrefix: true,
  },
  // `@formkit/nuxt` has no hook for extending its config, only a `configFile` option, so point it at a
  // generated file that imports the consumer's config (if any) and merges ours underneath. Declared as a
  // dependency override so it is in place whichever order the two modules are listed in.
  moduleDependencies: (nuxt: Nuxt): Record<string, { overrides?: Record<string, unknown> }> => {
    const nuxtWithOptions = nuxt as ModuleNuxt
    if (nuxtWithOptions.options.nuxtUiFormkit?.autoRegister === false)
      return {}
    userConfigPaths.set(nuxt, findUserFormkitConfig(nuxtWithOptions))
    return { '@formkit/nuxt': { overrides: { configFile: generatedConfigPath(nuxtWithOptions) } } }
  },
  async setup(options, _nuxt) {
    const resolver = createResolver(import.meta.url)

    // `@formkit/nuxt` reads this file while it analyses and generates its own plugin template, and Nuxt empties
    // the build directory in between, so it is written again at each of those points.
    if (!options.autoRegister && userConfigPaths.has(_nuxt)) {
      // `autoRegister: false` came in as an inline module option, which `moduleDependencies` cannot see, so the
      // `configFile` override is already in place: give it a file that hands the consumer's config straight through.
      const passthrough = () => {
        const file = generatedConfigPath(_nuxt as ModuleNuxt)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, formkitConfigPassthroughSource(userConfigPaths.get(_nuxt)))
      }
      passthrough()
      _nuxt.hook('modules:done', passthrough)
      _nuxt.hook('build:before', passthrough)
      _nuxt.hook('app:templates', passthrough)
    }
    if (options.autoRegister) {
      // `@formkit/i18n` is a dependency of this module, so it resolves from here whatever the consumer hoists.
      const i18nPath = fileURLToPath(import.meta.resolve('@formkit/i18n'))
      const wanted = (options.locales ?? []).filter(name => name !== 'en')
      if (wanted.length) {
        void import(i18nPath).then(({ locales }: { locales: Record<string, unknown> }) => {
          const unknown = wanted.filter(name => !(name in locales))
          if (unknown.length)
            useLogger('nuxt-ui-formkit').warn(`nuxtUiFormkit.locales: unknown @formkit/i18n locale(s) ${unknown.map(name => `"${name}"`).join(', ')}, skipped. Known: ${Object.keys(locales).join(', ')}.`)
        })
      }
      const ownInputs = Object.fromEntries(await Promise.all(Object.entries(options.inputs ?? {}).map(async ([name, path]) => [name, await resolvePath(path)])))
      const ownPlugins = await Promise.all((options.plugins ?? []).map(path => resolvePath(path)))
      const write = () => {
        const file = generatedConfigPath(_nuxt as ModuleNuxt)
        mkdirSync(dirname(file), { recursive: true })
        writeFileSync(file, formkitConfigSource({
          helperPath: resolver.resolve('./runtime/formkit/createNuxtUiFormkitConfig'),
          mergePath: resolver.resolve('./runtime/formkit/mergeConfig'),
          userConfig: userConfigPaths.get(_nuxt),
          options: { multiStep: options.multiStep, formPrefix: options.formPrefix },
          i18n: { path: i18nPath, locales: options.locales ?? [] },
          autoAnimate: options.autoAnimate
            ? {
                path: resolver.resolve('./runtime/formkit/plugins/autoAnimate'),
                options: { duration: 250, easing: 'ease-in-out', ...(typeof options.autoAnimate === 'object' ? options.autoAnimate.options : {}) },
                targets: typeof options.autoAnimate === 'object' && options.autoAnimate.targets
                  ? options.autoAnimate.targets
                  : { global: ['outer', 'inner'], form: ['form'], nuxtUIRepeater: ['input'] },
              }
            : undefined,
          noIconLoader: !options.iconLoader,
          inputs: ownInputs,
          plugins: ownPlugins,
        }))
      }
      write()
      _nuxt.hook('modules:done', write)
      _nuxt.hook('build:before', write)
      _nuxt.hook('app:templates', write)
    }

    // Read by the runtime plugin; the public config is the one place a module option reaches the client.
    _nuxt.options.runtimeConfig.public.nuxtUiFormkit = { ...(_nuxt.options.runtimeConfig.public.nuxtUiFormkit as Record<string, unknown> | undefined), diagnostics: options.diagnostics ?? true, localeSync: !!(options.autoRegister && options.localeSync) }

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

    // `@formkit/nuxt` generates `defineNuxtPlugin((nuxtApp) => { ... })`, a bare function Nuxt cannot analyse
    // statically, which logs NUXT_B2010 on every start. Rewrite it to the equivalent object form; if the
    // upstream template changes shape the pattern no longer matches and it is left untouched. Nuxt analyses plugins
    // before it has generated this one and then falls back to reading it from disk (ENOENT, same warning), so the
    // rewritten file is also written up front.
    _nuxt.hook('app:templates', async (app) => {
      const plugin = app.templates.find(t => t.filename === 'formkitPlugin.mjs')
      const getContents = plugin?.getContents
      if (!plugin || !getContents) return
      plugin.getContents = async (data) => {
        const contents = await getContents(data)
        return contents.replace(
          /defineNuxtPlugin\(\((\w+)\) => \{([\s\S]*)\}\)(\s*)$/,
          (_match, arg: string, body: string, tail: string) => `defineNuxtPlugin({ name: 'formkit', setup(${arg}) {${body}} })${tail}`,
        )
      }
      const file = join((_nuxt as ModuleNuxt).options.buildDir, 'formkitPlugin.mjs')
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, await plugin.getContents({ nuxt: _nuxt, app, options: {} }))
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

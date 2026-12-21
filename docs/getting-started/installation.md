# Installation

Get started with Nuxt UI FormKit by installing the module in your Nuxt application.

## Prerequisites

Before you begin, make sure you have the following installed:

- **Node.js** 22.12 or newer
- **Nuxt** 4.x
- **pnpm**, **npm**, or **yarn** package manager

## Install Package

Install the `@sfxcode/nuxt-ui-formkit` module using your preferred package manager:

::: code-group

```bash [pnpm]
pnpm add @sfxcode/nuxt-ui-formkit
```

```bash [npm]
npm install @sfxcode/nuxt-ui-formkit
```

```bash [yarn]
yarn add @sfxcode/nuxt-ui-formkit
```

:::

## Module Configuration

Add the module to your `nuxt.config.ts`:

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@formkit/nuxt',
    '@sfxcode/nuxt-ui-formkit'
  ]
})
```

::: info
**Note:** Make sure to add `@nuxt/ui` before `@sfxcode/nuxt-ui-formkit` in the modules array.
:::

::: info `@formkit/nuxt`
Keep `@formkit/nuxt` in `modules`, in either order relative to this module. If you leave it out the module still loads it. The package itself must be installed in your project (it is a peer dependency).
:::

### Module options

All optional, under `nuxtUiFormkit` in `nuxt.config.ts`:

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  nuxtUiFormkit: {
    localeSync: true, // validation messages follow Nuxt UI's locale (see Localization)
    locales: ['en', 'de', 'fr'], // the languages FormKit knows (@formkit/i18n names; 'en' is always there)
    autoAnimate: false, // true registers createAutoAnimatePlugin() (or { options, targets } for your own arguments)
    inputs: { myOutput: '~/formkit/myOutput' }, // your own definitions, by path (see below)
    plugins: ['~/formkit/myPlugin'], // your own FormKit plugins, by path (see below)
    iconLoader: false, // true keeps FormKit's own icon loader (it fetches icons from a CDN)
    autoRegister: true, // register the nuxtUI inputs and outputs with FormKit (see below)
    multiStep: false, // also register createMultiStepPlugin() for nuxtUIMultiStep / nuxtUIStep
    formPrefix: true, // also register every type under the `form` prefix (formInput, formSelect, ...)
    diagnostics: true, // development-only warnings, see Known Limitations
    tailwindSource: true, // see Styling
  },
})
```

## FormKit Configuration

**You do not need a `formkit.config.ts` in most projects.** Nothing is required: the module registers every `nuxtUIXxx` input and output (and its `form` name), the asterisk plugin for required fields and the file rules with FormKit. The common settings are module options (above): `locales`, `autoAnimate` and `iconLoader`. Add a `formkit.config.ts` in your project root only for what is yours - your own inputs, plugins, rules and messages, or locales that are not in `@formkit/i18n`. It is merged over the module's, so you add to it instead of replacing it:

```typescript [formkit.config.ts]
import type { DefaultConfigOptions } from '@formkit/vue'
const config: DefaultConfigOptions = {
  // Messages per locale and section, merged over the module's (and over FormKit's own).
  messages: { de: { validation: { required: ({ name }) => `${name} ist ein Pflichtfeld.` } } },
  // Rules merge by name too.
  rules: { even: ({ value }) => Number(value) % 2 === 0 },
  // Do not set `locale`: it pins FormKit to that language and turns the Nuxt UI locale sync off.
}

export default config
```

Everything else you would put here has a module option: `nuxtUiFormkit.inputs` for your own definitions, `nuxtUiFormkit.plugins` for your own plugins, `nuxtUiFormkit.locales` for languages (below). Anything else in this file is yours (`config`, ...): your keys win over the module's. If you import `@formkit/i18n` in it yourself, install it in your app (with a strict package manager like pnpm it is not importable otherwise); the `locales` module option needs no install.

### Your own inputs, outputs and plugins

Functions cannot live in `nuxt.config.ts`, so an own definition is registered by **path**: a module whose default export is the `createInput()` definition. Aliases like `~` work.

```typescript [formkit/temperature.ts]
import { createInput } from '@formkit/vue'
import Temperature from './Temperature.vue'

export default createInput(Temperature, { props: ['unit', 'warnAbove'] })
```

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  nuxtUiFormkit: { inputs: { temperature: '~/formkit/temperature' } },
})
```

Now `<FormKit type="temperature" />` works, in schemas too. A name that is also one of the module's (`nuxtUIOutputText`) replaces it. The playground has a working example for both (`/form/custom-output`). For TypeScript, give the new `type` its props by augmenting `FormKitInputProps`, so `<FormKit type="temperature" :warn-above="100" />` type-checks:

```typescript [formkit/temperature.ts]
import type { FormKitInputs } from '@formkit/inputs'

declare module '@formkit/inputs' {
  interface FormKitInputProps<Props extends FormKitInputs<Props>> {
    temperature: { type: 'temperature', value?: number, unit?: string, warnAbove?: number }
  }
}
```

The full walkthrough, with the playground's custom input, output and two plugins, is in [Custom Inputs and Plugins](/getting-started/customizing).

### The `form` prefix

Every input and output is also available under the library-neutral `form` prefix: `formInput` next to `nuxtUIInput`, `formSelect` next to `nuxtUISelect`, `formRepeater` next to `nuxtUIRepeater`, `formOutputText` next to `nuxtUIOutputText`, and so on. The `form` names are the same definitions, so both names behave identically. Use them when a schema should keep its type names across UI libraries that offer the same prefix, such as [FormKit PrimeVue](https://github.com/sfxcode/formkit-primevue).

The module registers the `form` names next to the `nuxtUI` names, which are unchanged. An input of your own called `formSelect` wins over ours, so a clash needs no action; set `formPrefix: false` only if you do not want the `form` names registered at all:

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  nuxtUiFormkit: { formPrefix: false },
})
```

```typescript
const schema = [
  { $formkit: 'formInput', name: 'name', label: 'Name', validation: 'required' },
  { $formkit: 'formSelect', name: 'role', label: 'Role', options: ['Tank', 'Healer'] },
]
```

The asterisk plugin, `createMultiStepPlugin`, the TypeScript types and the animation targets of `createAutoAnimatePlugin` treat the `form` names like the `nuxtUI` names: a target keyed `nuxtUIRepeater` also applies to `formRepeater`, and the other way round.

::: details Escape hatch: wire it up yourself
Set `autoRegister: false` to take over the registration, for example to register only a subset of the inputs. Then your `formkit.config.ts` is the only config, and `createNuxtUiFormkitConfig()` does what the module otherwise does for you:

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  nuxtUiFormkit: { autoRegister: false },
})
```

```typescript [formkit.config.ts]
import type { DefaultConfigOptions } from '@formkit/vue'
import { en } from '@formkit/i18n'
import { createNuxtUiFormkitConfig } from '@sfxcode/nuxt-ui-formkit/formkit'

// `multiStep: true` registers createMultiStepPlugin(); `formPrefix: false` skips the `form` names.
// Pass your own inputs and plugins through the `inputs` and `plugins` options: they are merged with
// the module's. A `plugins` key added after the spread replaces the array and drops the asterisk plugin.
const nuxtUiFormkitConfig = createNuxtUiFormkitConfig({ multiStep: true })

const config: DefaultConfigOptions = {
  locales: { en },
  locale: 'en',
  inputs: nuxtUiFormkitConfig.inputs,
  rules: nuxtUiFormkitConfig.rules,
  messages: nuxtUiFormkitConfig.messages,
  plugins: nuxtUiFormkitConfig.plugins,
}

export default config
```

Or register individual definitions from `@sfxcode/nuxt-ui-formkit/definitions` and plugins from `@sfxcode/nuxt-ui-formkit/plugins` yourself.
:::

## Localization

FormKit's validation messages follow Nuxt UI's locale: set `locale` on `UApp` (or switch it at runtime) and the messages change language with the rest of the UI.

```vue [app.vue]
<script setup lang="ts">
import { de } from '@nuxt/ui/locale'
const locale = ref(de)
</script>

<template>
  <UApp :locale="locale">
    <NuxtPage />
  </UApp>
</template>
```

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  // The languages your app switches between (`@formkit/i18n` names; English is always there).
  nuxtUiFormkit: { locales: ['de', 'fr'] },
})
```

Do not set `locale` in a `formkit.config.ts`: it pins FormKit to that language.
- **How a locale is picked:** the Nuxt UI locale code is matched against the `locales` you registered: exact (`de`), then ignoring case and separators (`pt-BR` finds `ptBR` or `pt_br`), then the base language (`de-AT` finds `de`). If nothing matches, FormKit keeps its current locale and, in development, a console warning says which locale to register.
- **Your own `locale` wins.** If `formkit.config.ts` sets `locale`, FormKit stays on it and the sync does nothing (a development warning tells you when Nuxt UI's locale differs). `en` is always registered; `locale: 'en'` pins English.
- **Unknown names:** a name in `nuxtUiFormkit.locales` that `@formkit/i18n` does not have is skipped, with a warning at build time that lists the valid ones.
- **Opt out** with `nuxtUiFormkit: { localeSync: false }`. The sync needs `autoRegister`, and it starts from every FormKit form or input rendered under `UApp` (not from a FormKit tree outside it).
- **The rule messages of this module** (`maxFileSize`, `minFileSize`, `maxFiles`) exist in English, German and French. For another language add them to `messages` in `formkit.config.ts`, per locale, like FormKit's own.
- **The module's own strings** (Save, Cancel, Reset, the discard prompt, Yes/No, the repeater's buttons) follow the same Nuxt UI locale in English, German and French. Add a language or change a string with `extendFormkitLocale` from `@sfxcode/nuxt-ui-formkit/utils`; see [Known Limitations](/getting-started/known-limitations#localization).

## Verify Installation

Create a test page to verify the installation:

```vue [app.vue]
<script setup lang="ts">
  const handleSubmit = (data: any) => {
    console.log('Form submitted:', data)
  }
</script>

<template>
  <div class="p-8">
    <FormKit
      type="form"
      @submit="handleSubmit"
    >
      <FormKit
        type="nuxtUIInput"
        name="email"
        label="Email Address"
        placeholder="your.email@example.com"
        validation="required|email"
      />
      <template #submit>
        <UButton
          type="submit"
          class="mt-4"
        >
          Submit
        </UButton>
      </template>
    </FormKit>
  </div>
</template>
```

Start your development server:

```bash
pnpm dev
```

Navigate to your application and you should see a fully functional form with Nuxt UI styling! ✨

## Next Steps

### 🚀 Quick Start
Learn the basics and create your first form  
[Go to Quick Start →](/getting-started/quick-start)

### 🧩 Components
Explore all available input and output components  
[Browse Components →](/components/inputs)

### 💡 Examples
View real-world form examples and use cases  
[See Examples →](/examples/)

### 🖥️ Server-Side Rendering
What is rendered on the server, what appears after hydration, and the one thing to avoid in a page's dates  
[Read about SSR →](/getting-started/ssr)

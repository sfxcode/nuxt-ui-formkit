---
title: Migrating to 2.0
description: What changes from 1.x to 2.0, with before and after for each breaking change and how to opt out.
---

# Migrating to 2.0

2.0 is an evolution: your forms, schemas and components keep working. The breaking changes are about setup and about what is public, and each one that changes behavior has an opt-out.

## Checklist

1. Node.js 22.12 or newer.
2. Delete the `formkit.config.ts` boilerplate (optional, but it is what 2.0 is for). In most projects you need no `formkit.config.ts` at all now: languages, auto-animate, your own inputs and plugins are [module options](/getting-started/customizing).
3. If you import a composable that was auto-imported but is internal now, import it explicitly or stop using it.
4. Know that validation messages and the module's own labels now follow Nuxt UI's locale.

## Node.js 22.12 or newer

`engines.node` is `>=22.12.0` (Node 20 is end of life). CI runs the suite on Node 22 and 24, and against the lowest supported `@nuxt/ui` (4.13.1).

## Inputs are registered by the module

**Before (1.x):** `@formkit/nuxt` in `modules` and a `formkit.config.ts` that registered everything.

```typescript [formkit.config.ts]
import { createNuxtUiFormkitConfig } from '@sfxcode/nuxt-ui-formkit/formkit'

const nuxtUiFormkitConfig = createNuxtUiFormkitConfig({ multiStep: true })

export default {
  inputs: nuxtUiFormkitConfig.inputs,
  plugins: nuxtUiFormkitConfig.plugins,
  rules: nuxtUiFormkitConfig.rules,
  messages: nuxtUiFormkitConfig.messages,
}
```

**After (2.0):** nothing is needed. The module registers the inputs and outputs, the asterisk plugin and the file rules. What was an argument of the helper is a module option:

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ['@nuxt/ui', '@formkit/nuxt', '@sfxcode/nuxt-ui-formkit'],
  nuxtUiFormkit: { multiStep: true },
})
```

`locales`, `autoAnimate`, `iconLoader` and your own definitions (`inputs` and `plugins`, by path) are module options too. FormKit's own icon loader (which fetches icons from a CDN) is **off** by default now, since the module renders Nuxt UI icons: set `iconLoader: true` to keep it. Keep a `formkit.config.ts` only for what is yours (locales, your own inputs, plugins, rules, messages): it is merged over the module's, so your entries are added and win on a name clash. See [Installation](/getting-started/installation#formkit-configuration).

**Existing configs keep working.** A config that still calls `createNuxtUiFormkitConfig()` gets the same inputs and the asterisk plugin once, not twice, and a `createMultiStepPlugin()` in your config replaces the module's (so use either `multiStep: true` or your own plugin, with your options). What does change: a config that registered only a **subset** of the inputs now has all of them.

**Opt out** with `nuxtUiFormkit: { autoRegister: false }`: nothing is generated and your `formkit.config.ts` is the only config, exactly as in 1.x. Set it under `nuxtUiFormkit` in `nuxt.config.ts`. As an inline module option it also works for your `formkit.config.ts`, but an inline `configFile` of `@formkit/nuxt` itself is not seen: set that one in `nuxt.config.ts` (`formkit: { configFile }`).

Things to know: adding or removing `formkit.config.ts` while the dev server runs needs a restart, and your config file is found with the extensions Nuxt resolves (`.mjs .js .cjs .mts .ts .cts .tsx .jsx`), and keep `@formkit/nuxt` in `modules` (the module loads it if you forget).

## A defined public API

Only what [Public API](/api/public-api) lists is covered by semantic versioning. The auto-imports shrank to the public composables (`useFormKitForm`, `useFormKitOverlay`, `useFormKitAutoForm` with its `inferFormSchema*` helpers, `useFormKitEditor`, `useFormKitEditorSchema`, `useFormKitSchema`). These are no longer auto-imported:

`useFormKitRepeater`, `useFormKitMultiStep`, `useFormKitListboxTransfer`, `attachStandardSchema`, `inferFormSchemaFromSamples`, and the Valibot/Zod duck-type interfaces.

They are implementation details of the components and have no import path (the package only exports the subpaths listed in [Public API](/api/public-api)); in 1.x they were reachable only through auto-import. If you relied on one, open an issue describing what you needed so it can be made public. `nuxtUIRepeaterDefinition` is now exported from `@sfxcode/nuxt-ui-formkit/definitions` like the other definitions.

## Locale

**Validation messages follow Nuxt UI's locale.** Set `locale` on `UApp` and FormKit's messages switch with it, provided the language is listed in `nuxtUiFormkit.locales`. If your `formkit.config.ts` sets `locale`, FormKit stays on it and the sync does nothing, so remove that line to opt in. Opt out with `nuxtUiFormkit: { localeSync: false }`. Details: [Localization](/getting-started/installation#localization).

**The module's own strings are translated** (English, German, French): Save, Cancel, Reset, the discard prompt, Yes/No, the repeater buttons, the editor schema labels. If your app runs under a German or French Nuxt UI locale and showed the English words before, they change now. Props such as `submitLabel` still win; to add a language or change a string, use `extendFormkitLocale(locale, { save: '…' })` from `@sfxcode/nuxt-ui-formkit/utils`.

**File rule messages** (`maxFileSize`, `minFileSize`, `maxFiles`) gain French.

## Smaller visible changes

- The repeater's insert button shows the label "Add Item" when `insertButtonLabel` is not set (it was an icon-only button although the docs described the label).
- In development the module now logs `[nuxt-ui-formkit]` warnings for failures that used to be silent (a mistyped prop, `required` on a checkbox, an unregistered `$cmp`, a native `Date` given to a date input). Never active in production; silence with `nuxtUiFormkit: { diagnostics: false }`.
- `docs/api/utilities.md` and the README no longer list helpers that were never exported.

## Not changing

Component and input names, props, the `nuxtUI*` and `form*` type names, the repeater's props, the `/utils`, `/formkit`, `/definitions` and `/plugins` entry points.

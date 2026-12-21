---
title: Public API
description: What Nuxt UI FormKit guarantees under semantic versioning, and what is an implementation detail.
---

# Public API

From 2.0 the module follows semantic versioning for the surface listed on this page: a **patch** or **minor** release never removes or changes the behavior of anything here; a **major** one may. Everything not listed is internal and can change in any release, even if you can technically reach it.

A test (`test/public-api.test.ts`) holds the lists below, so a name cannot become public or disappear by accident.

## Module options

Set under `nuxtUiFormkit` in `nuxt.config.ts`. Names, defaults and meaning are covered by semantic versioning; see [Installation](/getting-started/installation#module-options) for each.

| Option | Default |
| --- | --- |
| `autoRegister` | `true` |
| `localeSync` | `true` |
| `locales` | `['en']` |
| `inputs` | `{}` |
| `plugins` | `[]` |
| `autoAnimate` | `false` |
| `iconLoader` | `false` |
| `multiStep` | `false` |
| `formPrefix` | `true` |
| `tailwindSource` | `true` (see [Styling](/getting-started/styling)) |
| `diagnostics` | `true` (see [Known Limitations](/getting-started/known-limitations)) |

## Components

Registered globally by the module: `FUDataEdit`, `FUDataView`, `FUDataDebug`, `FUAutoForm`.

## FormKit types

The `nuxtUI*` input and output types (and their `form*` aliases), with the props documented on the [Inputs](/components/inputs), [Outputs](/components/outputs), [Repeater](/components/repeater) and [Multi-Step](/components/multi-step) pages. The `FU*` input and output components behind them are not imported directly; use the FormKit types.

## Auto-imported composables

Available in your app without an import:

| Composable | Types |
| --- | --- |
| `useFormKitForm` | `UseFormKitFormOptions` |
| `useFormKitOverlay` | `FormKitOverlayEditOptions`, `FormKitOverlayAutoOptions` |
| `useFormKitAutoForm`, `inferFormSchema`, `inferFormSchemaFromValibot`, `inferFormSchemaFromZod` | `AutoFormOverride`, `AutoFormOverrides` |
| `useFormKitEditor` | |
| `useFormKitEditorSchema` | |
| `useFormKitSchema` | |

The other composables in the source (`useFormKitRepeater`, `useFormKitMultiStep`, `useFormKitListboxTransfer`, ...) belong to the repeater, multi-step and transfer-list implementations and are not auto-imported.

## Package subpaths

| Import | Exports |
| --- | --- |
| `@sfxcode/nuxt-ui-formkit/formkit` | everything from `/definitions` and `/plugins`, plus `createNuxtUiFormkitConfig` |
| `@sfxcode/nuxt-ui-formkit/definitions` | `nuxtUIInputs`, `nuxtUIOutputs`, `formInputs`, `formOutputs`, and one `nuxtUI<Type>Definition` for every registered type |
| `@sfxcode/nuxt-ui-formkit/plugins` | `addNuxtAsteriskPlugin`, `createAutoAnimatePlugin`, `createAutosavePlugin`, `createMultiStepPlugin` |
| `@sfxcode/nuxt-ui-formkit/utils` | `mergeFormValue`, `diffFormValue`, `isSameFormValue`, `nullGroupsToObjects`, `emptyGroupsToNull`, `schemaGroupPaths`, `createXhrUploader`, `extendFormkitLocale`, `fileRules`, `fileRuleMessages`, `formatFileSize`, `parseFileSize` |

The package root exports only the Nuxt module. Types exported next to these: `NullGroupPaths`, `FormValueChanges`, `FileUploader`, `FileUploadContext`, `XhrUploaderOptions` (`/utils`), `AutoAnimateTargets`, `AutosaveOptions` (`/plugins`).

## Not public

Reachable or visible, but not covered: `useFormKitInput` and `useFormKitOutput` (the shared helpers of the wrapped components), the color and duration converters, the schema inference internals, the CSS classes and DOM structure the components render, and the messages the module prints. Building your own input on top of these is not supported yet; if you need one of them, open an issue so it can be made public deliberately.

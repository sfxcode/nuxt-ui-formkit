---
title: Known Limitations
description: Behaviors and gaps worth knowing before building on Nuxt UI FormKit - silent no-ops, validation timing, and what isn't supported.
---

# Known Limitations

Most of these fail **silently** - no error, no warning, just a missing label or a validation message that never appears - so they're worth reading once.

In development the module warns (once each, prefixed `[nuxt-ui-formkit]`) about the ones it can detect:

- a plain attribute that looks like a mistyped prop (`placeholdr` -> "did you mean `placeholder`?"; props FormKit routes by name, such as `*Icon` and `*Class`, are not checked),
- `required` on `nuxtUICheckbox`/`nuxtUISwitch` (use `accepted`),
- a native `Date` or string given to `nuxtUIInputDate`/`nuxtUICalendar` without `valueType`,
- a `$cmp` in a schema shown by `FUDataEdit`/`FUDataView` (or built with `useFormKitSchema().addComponent`) that is not registered globally,
- a `nuxtUIMultiStep` without its plugin,
- a nuxtUI input running without the asterisk plugin (typically `plugins` overridden after spreading the helper).

They never run in a production build. Silence them with `nuxtUiFormkit: { diagnostics: false }`.

## Setup

- **Inputs are registered by the module (`autoRegister`).** A `formkit.config.ts` is optional and is merged over the module's config. With `autoRegister: false` they exist only once your config registers them via [`createNuxtUiFormkitConfig()`](/getting-started/installation#formkit-configuration), and that file is only picked up if `@formkit/nuxt` is loaded. Set the option under `nuxtUiFormkit` in `nuxt.config.ts` (an inline module option works for your own config too, but not for an inline `configFile` of `@formkit/nuxt`). Adding or removing `formkit.config.ts` needs a dev-server restart.
- **Multi-step needs its plugin.** `nuxtUIMultiStep`/`nuxtUIStep` do nothing unless the plugin is registered: set `nuxtUiFormkit: { multiStep: true }` (or, with `autoRegister: false`, `createNuxtUiFormkitConfig({ multiStep: true })` or your own `createMultiStepPlugin()`). In development a `nuxtUIMultiStep` without the plugin logs a console warning saying so. See [Multi-Step](/components/multi-step).
- **Don't override `plugins` after spreading the helper** (only with `autoRegister: false`). `defaultConfig({ ...createNuxtUiFormkitConfig(), plugins: [x] })` replaces the whole array and silently drops the asterisk plugin (required fields lose their `*`). Pass yours as `createNuxtUiFormkitConfig({ plugins: [x] })`, which appends them. With `autoRegister` on, the module's plugins are always kept.
- **Schemas can only use globally registered Nuxt UI components.** The module registers `UButton`, `UIcon`, `UTabs`, `UStepper`, `UUser` and `UTooltip`. Any other `$cmp: 'UXxx'` in a schema renders as an unstyled custom element.
- **Server rendering has a few things that only appear after hydration.** The editor is built in the browser (the content below it moves down by about 73px when it mounts), a multi-step's tab strip (or stepper) appears after hydration, and a date field without an explicit `timeZone` shows the server's day until the page mounts. None of this is a hydration mismatch. See [Server-Side Rendering](/getting-started/ssr).

## Validation timing

FormKit reveals validation messages on `blur` by default, and Nuxt UI components don't all emit one.

- **`nuxtUIColorPicker` is pointer-only.** Nothing inside `UColorPicker` is focusable, so "blur" means releasing the pointer after picking a color; keyboard users can't operate it at all.
- **`nuxtUISelect` reveals on dropdown close only.** Tabbing through without opening it shows nothing. Use `'live'`, or `nuxtUISelectMenu`, which has no such gap. See [Selection Components](/components/inputs#nuxtuiselect).
- **`required` passes for a boolean `false`.** On `nuxtUICheckbox`/`nuxtUISwitch`, use the `accepted` rule instead.

## Forms and composables

- **`useFormKitForm(id)` is keyed on the form's `id`, not its `name`**, and the form must be mounted in the DOM. `submit()` can't report when FormKit's own submission finishes; `isLoading` only wraps the `handler` you pass.
- **`hasErrors` is not `!isValid`.** `hasErrors` counts only error *messages* (e.g. from `setErrors`); a form with failed validation rules reports `hasErrors: false`. Use `isValid` for rule failures.
- **`isDirty` is sticky by default** - it stays `true` after a field is edited back to its original value. Set `dirty-behavior="compare"` (`FUDataEdit` has a `dirtyBehavior` prop) to track the live difference.
- **Overlays aren't concurrent.** `useFormKitOverlay().edit()`/`auto()` share one overlay instance; a second call before the first resolves takes it over. See [One Overlay Instance at a Time](/components/overlay).
- **Autosave attaches at form creation only.** It needs a stable form `name`, covers the root form (not nested groups), and can't be added later from `useFormKitForm`. See [`createAutosavePlugin`](/api/utilities#createautosaveplugin).

## Repeaters and schemas

- **`node.at('items.0.email')` can't reach into `nuxtUIRepeater`.** The repeater's outer and inner nodes share a name, so FormKit's address lookup fails silently. The Standard Schema bridge works around this; your own code addressing repeater rows has to as well.
- **Inside repeater rows, read sibling values with `$node.value.<field>`.** `$get(name)` resolves by `id`, not by `name`.
- **FormKit's own `reset(id)` empties a repeater's rows.** Called directly from `@formkit/core` it leaves the rows but clears their fields (fields in a row have no initial value of their own); other fields reset correctly. The Reset button of `FUDataEdit` and `useFormKitForm().reset()` restore rows and values, so use those.
- **The schema expression language has no unary `!`.** `if: '!$value'` is silently ignored; compare explicitly instead.

## Inputs

- **Date inputs emit `@internationalized/date` objects by default** (`CalendarDate` etc.), which aren't JSON-serializable. Set `valueType: 'date'` or `'iso'` for plain values - see [`nuxtUIInputDate`](/components/inputs#nuxtuiinputdate).
- **`color` is overridden while a field is invalid** - the wrapped component is switched to its `error` color.
- **FormKit's own label/help/messages chrome always surrounds the Nuxt UI component**, so you won't get Nuxt UI's `UFormField` layout.
- **`@formkit/addons` plugins that assume native FormKit types silently no-op.** `createMaxLengthCountdownPlugin` and `createFloatingLabelsPlugin` don't work with `nuxtUI*` types.

## FUAutoForm

- **Fields it can't map are dropped, not errored.** `null`, `undefined`, functions and other non-plain values never become inputs; with Zod, only string, number, boolean, date, array and object schemas map - enums, unions and literals are skipped.
- **Schema introspection is by duck-typing**, tested against Valibot 1.x and Zod 4. Zod 3 isn't supported, and other Standard Schema libraries (e.g. ArkType) get no inference - they work for [validation](/components/standard-schema), not for building the form.

## Localization

Validation messages follow Nuxt UI's locale (see [Localization](/getting-started/installation#localization) for how, and for the limits: the language must be listed in `nuxtUiFormkit.locales`, a `locale` set there yourself wins, and it needs `autoRegister`).

The strings the module renders itself (Save/Cancel/Reset, the discard prompt, Yes/No, the repeater's Add Item and button labels, the upload error) come in English, German and French and follow Nuxt UI's locale. Props still win (`submitLabel`, `insertButtonLabel`, `removeLabel`, ...). Add a language or change a string with `extendFormkitLocale` from `@sfxcode/nuxt-ui-formkit/utils`: `<UApp :locale="extendFormkitLocale(es, { save: 'Guardar' })">` (Nuxt UI's own `extendLocale` cannot take the keys, its message type is closed). The keys are in `src/runtime/locale/messages.ts`. The form builder's editor schema (`useFormKitEditorSchema`) is translated too, when it is created: a locale switch after that applies the next time you call it. Its `e.g. ...` hints stay English. Multi-step's Previous/Next resolve through FormKit's `$ui.prev`/`$ui.next` i18n keys, so they follow FormKit's locale.

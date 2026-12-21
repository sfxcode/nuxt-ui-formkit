---
title: Troubleshooting
description: The common ways a Nuxt UI FormKit setup fails quietly, and what to check.
---

# Troubleshooting

In development the module prints `[nuxt-ui-formkit]` warnings for several of these (a mistyped prop, `required` on a checkbox, an unregistered `$cmp`, a native `Date` given to a date input). Read the browser console first. They are never active in a production build, and `nuxtUiFormkit: { diagnostics: false }` silences them.

## `Unknown input type "nuxtUIInput"`

The input is not registered with FormKit. Check, in this order:

1. **The dev server predates a module change.** Options under `nuxtUiFormkit` and adding or removing `formkit.config.ts` are read when the server starts: restart it.
2. **`autoRegister: false`** is set. Then your `formkit.config.ts` must register the inputs with [`createNuxtUiFormkitConfig()`](/getting-started/installation#your-own-inputs-outputs-and-plugins).
3. **`@formkit/nuxt` is not installed** in your app (it is a peer dependency). It is also best listed in `modules`.
4. A custom type of your own: it must be in `nuxtUiFormkit.inputs` (a path, default export = the definition) or in the `inputs` of your `formkit.config.ts`.

## A required field has no asterisk

The asterisk comes from a plugin the module registers. It is missing when you wire FormKit by hand (`autoRegister: false`) and set `plugins` after spreading `createNuxtUiFormkitConfig()`, which replaces the array. Pass your plugins to the helper (`createNuxtUiFormkitConfig({ plugins })`) or use the default `autoRegister: true`, where this cannot happen. In development a warning names the cause.

## A prop does nothing

Each input passes only its **accepted props** to the Nuxt UI component (the list is in its section of [Inputs](/components/inputs) and [Outputs](/components/outputs)). Anything else becomes a plain HTML attribute and is ignored. A development warning suggests the prop when it looks like a typo (`placeholdr` for `placeholder`). Prop names are camelCase in schemas and either case in templates.

## Validation messages are in English

Validation messages follow Nuxt UI's locale ([Localization](/getting-started/installation#localization)). When they do not:

- The language is not in `nuxtUiFormkit.locales` (a development warning names it).
- Your `formkit.config.ts` sets `locale`, which pins FormKit (remove it).
- `localeSync` or `autoRegister` is off.
- The form is rendered outside `UApp`, which is where Nuxt UI's locale comes from.

## A message only shows after leaving the field

That is FormKit's default `validation-visibility="blur"`, and not every Nuxt UI component emits a blur. Use `validation-visibility="live"` (or `dirty`) on the field or the form. See [Known Limitations](/getting-started/known-limitations).

## `required` never fails on a checkbox or switch

`required` accepts `false`. Use `validation="accepted"` for "must be checked". A development warning points at this.

## A date input is empty or shows the wrong day

`nuxtUIInputDate` and `nuxtUICalendar` speak `@internationalized/date`. Give a native `Date` or a string and the field stays empty unless you set `valueType: 'date'` or `'iso'`. A development warning points at this.

## A repeater does not animate

Animation is off by default. Set `nuxtUiFormkit: { autoAnimate: true }` ([Repeater](/components/repeater#configure-animation)).

## `NUXT_B2010 Failed to parse static properties from plugin #build/formkitPlugin.mjs`

A harmless Nuxt warning, printed when `@formkit/nuxt` is not listed in `modules` (this module then loads it itself). Add it to `modules` to silence it.

## A `$cmp` in my schema does nothing

Schemas resolve components from the **global** registration. The module registers `UButton`, `UIcon`, `UTabs`, `UStepper`, `UUser` and `UTooltip`; any other component must be registered globally by you. A development warning names the missing one.

## Still stuck

[Known Limitations](/getting-started/known-limitations) lists the behaviors worth knowing. The [playground](https://github.com/sfxcode/nuxt-ui-formkit/tree/main/playground) has a working page for every component.

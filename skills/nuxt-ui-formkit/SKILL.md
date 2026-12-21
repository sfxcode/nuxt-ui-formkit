---
name: nuxt-ui-formkit
description: Build forms in a Nuxt app with @sfxcode/nuxt-ui-formkit (FormKit schemas rendered with Nuxt UI). Use when setting it up, writing or generating a form schema (nuxtUI* types, FUDataEdit, FUDataView, FUAutoForm), or fixing a form that renders wrong or silently does nothing.
---

# nuxt-ui-formkit

FormKit inputs (`nuxtUIInput`, `nuxtUISelect`, ...) that render Nuxt UI components, driven by a plain JSON schema. `FUDataEdit` renders a schema as an editable form, `FUDataView` as read-only output, `FUAutoForm` infers a form from data.

Read the docs instead of guessing: https://sfxcode.github.io/nuxt-ui-formkit/llms.txt is an index with a Markdown copy of every page. Start with Input Components, Schema-Based Forms and Known Limitations.

## Setup

- The module registers the inputs and outputs, the asterisk plugin and the file rules with FormKit itself (`autoRegister`, on by default). No `formkit.config.ts` is needed. Keep `@formkit/nuxt` in `modules` (either order); if you leave it out the module still loads it.
- Settings are module options under `nuxtUiFormkit` in `nuxt.config.ts`: `locales: ['en', 'de', 'fr']` (languages, `@formkit/i18n` names), `autoAnimate: true`, `inputs: { myType: '~/formkit/myType' }` and `plugins: ['~/formkit/myPlugin']` (own definitions and plugins **by path**, default export; functions cannot live in nuxt.config), `iconLoader` (off by default), `diagnostics` (dev warnings, on by default), `localeSync`.
- A `formkit.config.ts` is only for what cannot be a module option: your own `rules` and `messages` (merged per locale over the module's). It is merged over the module's config, so own plugins never drop the asterisk plugin. **Do not set `locale` in it**: that pins FormKit and turns the Nuxt UI locale sync off.
- **Localization:** FormKit's validation messages and the module's own strings (Save, Cancel, Add Item, ...) follow the locale of the surrounding `UApp` in English, German and French; the language must be in `nuxtUiFormkit.locales`. Change or add module strings with `extendFormkitLocale(locale, { save: '...' })` from `@sfxcode/nuxt-ui-formkit/utils`.
- Adding or removing `formkit.config.ts`, or changing the path options, needs a dev-server restart. In development the module logs `[nuxt-ui-formkit]` warnings for silent no-ops (mistyped prop, `required` on a checkbox, unregistered `$cmp`, a `Date` without `valueType`): read them.
- `nuxtUiFormkit: { multiStep: true }` in `nuxt.config.ts` is required for `nuxtUIMultiStep` / `nuxtUIStep`.
- `nuxtUiFormkit: { autoRegister: false }` turns it off; then `formkit.config.ts` must use `createNuxtUiFormkitConfig({ multiStep: true, plugins: [...] })` from `@sfxcode/nuxt-ui-formkit/formkit` and its `inputs` and `plugins`. Setting `plugins` after spreading it drops the asterisk plugin.
- Every type is also registered under the library-neutral `form` prefix (`formSelect` for `nuxtUISelect`). Same definitions, both names work. `nuxtUiFormkit: { formPrefix: false }` turns the `form` names off.

## Schemas

A field is `{ $formkit: 'nuxtUIInput', name, label, validation, ...props }`; headings and layout are `{ $el: 'h2', attrs: { class }, children: [...] }`. Props go on the schema node; unknown props may be silently ignored, so check the docs for the type.

- **Conditional fields** use `if: "$get(plan).value === 'pro'"`. `$get()` finds a field by its **`id`**, not its `name`, so the field it reads needs an `id`. Without one the field never shows, with no error. `&&`, `||`, `===`, `!==` work; there is no unary `!`. An untouched checkbox or switch is `undefined`, not `false`: to react to "off" write `!== true`, or set `value: false`.
- **Inside a repeater row** read a sibling with `$node.value.<field>`.
- **`required` passes for `false`.** Use `accepted` on `nuxtUICheckbox`, `nuxtUISwitch` and `nuxtUIToggle`.
- **Toggles:** `nuxtUIToggle`'s button text is `toggleLabel` (`label` is the field label). `nuxtUIToggleGroup` holds one value, or an array with `multiple: true`.
- **Dates:** `nuxtUIInputDate` and `nuxtUICalendar` emit `CalendarDate` objects (not JSON). Set `valueType: 'iso'` or `'date'`.
- **Options** are strings or `{ label, value }`. A `nuxtUISelectMenu` bound to a string needs `valueKey: 'value'` (with it, a starting value saved as the whole item becomes its key). Remote search: `'onUpdate:searchTerm': fn` on the node plus `ignoreFilter: true`; set the results with `getNode(id).props.options`.
- **Validation messages** appear on blur. `nuxtUISelect` only reveals after its dropdown closes; use `'live'` or `nuxtUISelectMenu`.

## Real-world data

- `FUAutoForm` with `data` as an **array of records** infers from all of them plus the edited `v-model` value: a field is required only if every record fills it, nothing inside a sometimes-`null` sub-object is required, and a `null` sub-object opens as an empty group and saves as `null` while left empty.
- Override `'readonly'` (or `{ readonly: true, help }`) disables a field only where the data has it; a plain object override for a missing path *adds* a field.
- Saving a form that covers part of a record: `mergeFormValue(record, value)` (full replace) or `diffFormValue(record, value)` → `{ set, unset }` dotted paths, from `@sfxcode/nuxt-ui-formkit/utils`; `useFormKitForm(id).changes` gives the same live.

## Repeaters

`nuxtUIRepeater` is bare by default: without these the insert button disappears after the first row, the row buttons stack, and delete and copy are missing.

`newItem` (every child name, empty), `alwaysDisplayInsertButton: true`, `displayDeleteButton: true`, `displayCloneButton: true`, `listItemClass: 'flex items-start gap-2'`, `buttonGroupClass: 'mt-6 flex gap-1'`, and `minItems` / `maxItems`.

For animations set `nuxtUiFormkit: { autoAnimate: true }`, or use `createAutoAnimatePlugin` from `@sfxcode/nuxt-ui-formkit/plugins`, not the one in `@formkit/addons` (that one stacks animations after the first insert), with `nuxtUIRepeater: ['input']` as the target.

## Styling

Nuxt UI inputs size to their content and do not fill their wrapper. Set `outerClass` (width) and `class: 'w-full'` per field, or add the global rule from the Styling page. Prefer theme tokens (`border-default`, `bg-elevated/30`) to fixed grays. Details: https://sfxcode.github.io/nuxt-ui-formkit/getting-started/styling

## Other things that fail quietly

- `node.at('items.0.field')` cannot reach into a repeater.
- `useFormKitForm(id)` is keyed on the form's `id`, and the form must be mounted.
- A prop that is not in a type's accepted list (see its docs section) is not passed to the Nuxt UI component, it silently becomes a plain attribute.
- Server rendering works; the editor and a multi-step's tab strip only appear after hydration.
- Only `UButton`, `UIcon`, `UTabs`, `UStepper`, `UUser` and `UTooltip` are available as `$cmp` in a schema.

## Check your work

Render the form and use it: change every field a condition depends on, add and remove repeater rows, submit it empty. `FUDataEdit` takes `debug-data` to show the live data.

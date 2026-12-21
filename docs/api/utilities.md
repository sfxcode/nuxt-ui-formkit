---
title: Utilities
description: Composables and utility functions for building forms with Nuxt UI FormKit.
---

## Composables

The composables below are **auto-imported** by the module (see [Public API](/api/public-api#auto-imported-composables)): use them in components, pages and composables without an import. The package root exports only the module itself.

### useFormKitForm

Helper composable for driving a `<FormKit type="form">` from outside code - submit, reset, errors, and (optionally) [Standard Schema](/components/standard-schema) validation.

```typescript
const { submit, reset, isValid, isSubmitted, isDirty, changes, hasErrors, isLoading, error } = useFormKitForm('my-form', {
  standardSchema: registrationSchema, // optional - see /components/standard-schema
})
```

**Parameters:**
- `id` - the FormKit form node's registry id (its `id` prop)
- `options.standardSchema` *(optional)* - a Standard Schema instance to validate the form against

**Returns:** `submit`, `reset`, `setErrors`, `clearErrors`, `isValid`, `isSubmitted`, `isDirty`, `changes`, `hasErrors`, `isLoading`, `error`

`submit(handler?)` triggers the form's own submission. A `handler` is your own async work (an API call, say): it runs once, and only if the form passed validation, with `isLoading` set while it runs. If it throws or rejects, `isLoading` is reset, the failure is stored in `error`, and the returned promise rejects - `await` it (or `.catch`) to handle it. `error` clears when the next handler starts. `submit()` with a handler rejects if no form with that `id` is mounted. Calling `submit` again before the first has been validated supersedes it, so only the latest call's handler runs.

`isDirty` is `true` once the form's value differs from its initial value, and `reset()` clears it. By default FormKit's dirty state is *sticky*: it stays `true` after a field is edited back to its original value. Set `dirty-behavior="compare"` on the form (`FUDataEdit` has a `dirtyBehavior` prop) to make it track the live difference instead.

`changes` is what changed against the initial value, ready for a partial update: `{ set, unset, unaddressable, hasChanges }` with dotted paths (see [`diffFormValue`](#form-values)). It always tracks the live value, whatever `dirtyBehavior` is.

### createAutosavePlugin

Persists a form's value to `localStorage` and restores it on the next mount - draft recovery for long forms. `FUDataEdit` and `FUAutoForm` expose it as the [`autosave` prop](/components/data-edit#autosave); use the plugin directly for a hand-written `<FormKit type="form">`:

```vue
<FormKit
  type="form"
  name="profile"
  :plugins="[createAutosavePlugin({ key: 'profile-draft' })]"
>
```

```typescript
import { createAutosavePlugin } from '@sfxcode/nuxt-ui-formkit/plugins'
```

**Options:** `key` (required), `debounce` (ms, default 200), `maxAge` (ms, default 1 hour), `clearOnSubmit` (default `true`).

- Give the form a stable `name` - the stored entry is keyed on it, and FormKit's auto-generated names (`form_1`) are not stable across mounts.
- It attaches to the form root only; nested groups and repeater rows are saved as part of the form's value.
- The plugin has to be on the form from the start - it loads the saved draft when the form node is created, so it cannot be bolted on later from `useFormKitForm`.
- A restored draft is reported as dirty (`isDirty` is `true` right after a restore), since it differs from the form's initial value.
- Internal keys FormKit adds to the bound data (such as `slots`) are not saved.

### useFormKitOverlay

Opens [`FUDataEdit`](/components/data-edit) or [`FUAutoForm`](/components/auto-form) in a `UModal`/`USlideover` via Nuxt UI's `useOverlay` - see [the full guide](/components/overlay) for details.

```typescript
const overlay = useFormKitOverlay()

const result = await overlay.edit({ data, schema, title }) // hand-written schema
const inferred = await overlay.auto({ data, title }) // schema inferred via FUAutoForm
```

**Parameters (`edit`):** `data`, `schema`, `title` *(optional)*, `as` *(optional, `'modal' | 'slideover'`, default `'modal'`)*, `confirmDiscard` *(optional, default `false`: ask before unsaved edits are discarded on Cancel/Esc/backdrop/X)*

**Parameters (`auto`):** `data`/`valibotSchema`/`zodSchema`/`overrides` *(optional)*, `title` *(optional)*, `as` *(optional)*

**Returns:** `{ edit, auto }`, each resolving to the saved data or `null` on cancel/dismiss

### useFormKitSchema

Schema builder utilities for creating FormKit schemas programmatically.

```typescript
const { addList, addElement, addListGroup, addComponent } = useFormKitSchema()

const schema = [
  addElement('div', [
    addList('items', [
      addListGroup([
        addComponent('UButton', { label: 'Click Me' })
      ])
    ])
  ])
]
```

**Methods:**
- `addComponent(component, props, render, formKitAttrs)` - Add a Vue component
- `addElement(element, children, attrs, render, formKitAttrs)` - Add an HTML element
- `addGroup(name, children, render, formKitAttrs)` - Add a FormKit group
- `addList(name, children, dynamic, render, formKitAttrs)` - Add a FormKit list
- `addListGroup(children, render, formKitAttrs)` - Add a repeating list group
- `addElementsInOuterDiv(children, innerClass, outerClass, label, help, render)` - Wrap elements in FormKit's outer/label/help chrome, for a hand-built section that should look like an input

### useFormKitEditor / useFormKitEditorSchema

Builds a form that edits the properties of another FormKit schema node (type, label, validation, options, ...) and converts its data back into a real `{ $formkit: ... }` node - see [the full guide](/components/input-editor) for details.

```typescript
const { schemaToEditorData, editorDataToSchema } = useFormKitEditor()
const { editorSchema } = useFormKitEditorSchema() // pass `false` to lock the field type

const formData = ref(schemaToEditorData({ $formkit: 'nuxtUIInput', name: 'field' }))
const generatedField = computed(() => editorDataToSchema(formData.value))
```

**Parameters (`useFormKitEditorSchema`):** `isChangeTypePossible` *(optional, `boolean`, default `true`)*

**Returns (`useFormKitEditor`):** `inputNames`, `outputNames`, `inputNamesWithOptions`, `inputNamesWithLegend`, `schemaToEditorData`, `editorDataToSchema`, `editorDataToJson`, `editorDataToCode`

**Returns (`useFormKitEditorSchema`):** `editorSchema`, `fieldTypeOptions`, `typeOptions`

## Components

### FUDataEdit

Form component for editing data with schema-based configuration.

```vue
<FUDataEdit
  :data="formData"
  :schema="schema"
  :debug-data="false"
  @data-saved="handleSubmit"
/>
```

**Props:**
- `data` - Reactive data object to edit
- `schema` - FormKit schema definition
- `debugData` - Show debug panel (default: false)

**Events:**
- `data-saved` - Emitted when form is submitted with valid data

### FUDataView

Display component for read-only data presentation.

```vue
<FUDataView
  :data="displayData"
  :schema="schema"
/>
```

**Props:**
- `data` - Data object to display
- `schema` - Schema definition using output components

### FUDataDebug

Development tool for debugging form data and state.

```vue
<FUDataDebug :data="formData" header="Form data" />
```

**Props:**
- `data` - Data object to show as formatted JSON (a "no data" text when empty, translated)
- `header` - Title of the collapsible (default `'Debug Data'`)
- `textClass` - Classes of the `<pre>` (default `'text-xs'`)

The default slot renders above the JSON, for extra debug output.

## Utilities

### Form Values

Pure helpers for saving forms that cover only part of a record, from `@sfxcode/nuxt-ui-formkit/utils`:

```typescript
import { diffFormValue, mergeFormValue } from '@sfxcode/nuxt-ui-formkit/utils'

// Full replace: the form's value over the stored record, so fields the form
// did not render survive.
await save(mergeFormValue(record, formValue))

// Partial update: only what changed, as dotted paths.
const { set, unset, unaddressable, hasChanges } = diffFormValue(record, formValue)
if (unaddressable.length)
  await save(mergeFormValue(record, formValue)) // a key like 'a.b' cannot be addressed
else if (hasChanges)
  await patch({ $set: set, $unset: Object.fromEntries(unset.map(path => [path, ''])) })
```

- A key the edited value lacks was not in the form and is left alone; a key with `undefined` is a cleared field (`unset`); `null` is a value.
- Nested objects are compared leaf by leaf (`address.city`), arrays are replaced whole, and dates compare by value (`Date`, ISO timestamps of the same instant, `CalendarDate`). `isSameFormValue` is that comparison on its own.

`nullGroupsToObjects(value, schema)` / `emptyGroupsToNull(value, paths)` are the [null-group mapping](/components/data-edit#null-groups) `FUDataEdit` applies, for forms you build yourself:

```typescript
import { emptyGroupsToNull, nullGroupsToObjects } from '@sfxcode/nuxt-ui-formkit/utils'

const { value, paths } = nullGroupsToObjects(record, schema) // null groups become {}
// ...bind `value` to <FormKit type="form">, then on save:
const saved = emptyGroupsToNull(formValue, paths) // still-empty groups become null again
```

### Localization: `extendFormkitLocale`

Adds or changes this module's own strings (Save, Cancel, the repeater buttons, ...) for a Nuxt UI locale object. Nuxt UI's `extendLocale` cannot take them, because its message type is closed.

```typescript
import { extendFormkitLocale } from '@sfxcode/nuxt-ui-formkit/utils'
import { es } from '@nuxt/ui/locale'

const locale = extendFormkitLocale(es, { save: 'Guardar', cancel: 'Cancelar' })
```

```vue
<UApp :locale="locale"><NuxtPage /></UApp>
```

Signature: `extendFormkitLocale(locale, messages)` returns a copy of `locale` with `messages.formkit` merged (earlier extensions are kept, the input is not changed). The built-in languages are English, German and French. All keys, with their English text (`{name}` is a placeholder):

| Key | English |
| --- | --- |
| `save`, `cancel`, `reset` | Save, Cancel, Reset |
| `discardPrompt`, `keepEditing`, `discard` | Discard unsaved changes?, Keep editing, Discard |
| `yes`, `no` | Yes, No |
| `noData`, `uploadFailed` | No data available, Upload failed |
| `validationFailed` | Validation failed: {message} |
| `addItem`, `moveUp`, `moveDown`, `removeItem`, `duplicateItem`, `addItemBelow` | Add Item, Move up, Move down, Remove item, Duplicate item, Add item below |
| `dragToReorder`, `dragHandleHint`, `movedTo` | Drag to reorder, Use the up and down arrow keys to reorder, Moved to position {position} of {total} |
| `moveSelectedToTarget`, `moveAllToTarget`, `moveSelectedToSource`, `moveAllToSource` | Move selected to target, Move all to target, Move selected to source, Move all to source |
| `editor*` | the labels of the form builder's editor schema (`editorFieldType`, `editorValidationRules`, ...) |

A prop such as `submitLabel` or `removeLabel` still wins over the translated default.

### File rules

`fileRules` are FormKit validation rules for file inputs; the module registers them (with `fileRuleMessages` in English, German and French) when `autoRegister` is on. Use them in `validation`:

```vue
<FormKit type="nuxtUIFileUpload" name="docs" validation="maxFileSize:5MB|minFileSize:10kb|maxFiles:3" />
```

| Rule | Meaning |
| --- | --- |
| `maxFileSize:5MB` | every file is at most this big (`b`, `kb`, `mb`, `gb` suffix, or plain bytes) |
| `minFileSize:10kb` | every file is at least this big |
| `maxFiles:3` | at most this many files |

Helpers from `@sfxcode/nuxt-ui-formkit/utils`: `parseFileSize('5MB')` returns the bytes (`NaN` when invalid), `formatFileSize(5242880)` returns `'5 MB'`, `fileRules` and `fileRuleMessages` are the objects to merge into your own `rules` and `messages` when you wire FormKit by hand (`autoRegister: false`). An invalid limit does not disable a rule: it rejects every file and logs one warning.

### Uploading: `createXhrUploader`

A ready-made uploader for `nuxtUIFileUpload`'s `upload` prop: it POSTs each file as multipart form data with `XMLHttpRequest` (`fetch` cannot report upload progress).

```typescript
import { createXhrUploader } from '@sfxcode/nuxt-ui-formkit/utils'

const upload = createXhrUploader('/api/files', {
  method: 'POST', // default
  fieldName: 'file', // multipart field name, default 'file'
  headers: { Authorization: `Bearer ${token}` },
  withCredentials: false, // default
})
```

It resolves with the parsed JSON body (or the raw text when it is not JSON) and rejects on a network error, a non-2xx status or an abort. Write your own `FileUploader` for anything else: `(file, { onProgress, signal }) => Promise<unknown>`; call `onProgress(0-100)` and stop when `signal` aborts. See [FileUpload](/components/inputs#nuxtuifileupload).

## External Module Usage

::: info Only with `autoRegister: false`
With the default (`autoRegister: true`) the module registers everything below for you; see [Installation](/getting-started/installation#formkit-configuration). The following is for wiring FormKit by hand. Prefer `createNuxtUiFormkitConfig()`, which also adds the asterisk plugin, the file rules and the `form` names.
:::

### Import Definitions

Import FormKit definitions in your own modules:

```typescript
// Import all definitions
import { nuxtUIInputs, nuxtUIOutputs } from '@sfxcode/nuxt-ui-formkit/formkit'

export default defineFormKitConfig({
  inputs: {
    ...nuxtUIInputs,
    ...nuxtUIOutputs
  }
})
```

```typescript
// Import specific definitions
import {
  nuxtUIInputDefinition,
  nuxtUISelectDefinition
} from '@sfxcode/nuxt-ui-formkit/definitions'

export default defineFormKitConfig({
  inputs: {
    nuxtUIInput: nuxtUIInputDefinition,
    nuxtUISelect: nuxtUISelectDefinition
  }
})
```

### Available Exports

**From `@sfxcode/nuxt-ui-formkit/formkit`:**
- `nuxtUIInputs` - All input component definitions
- `nuxtUIOutputs` - All output component definitions
- `formInputs` - The same input definitions under the `form` prefix (`formInput`, `formSelect`, ...)
- `formOutputs` - The same output definitions under the `form` prefix (`formOutputText`, ...)

`createNuxtUiFormkitConfig()` registers the `form` names unless you pass `{ formPrefix: false }`. When you wire the inputs yourself, spread `formInputs` and `formOutputs` next to `nuxtUIInputs` and `nuxtUIOutputs`.

**From `@sfxcode/nuxt-ui-formkit/definitions`:**
- Individual component definitions (e.g., `nuxtUIInputDefinition`, `nuxtUISelectDefinition`, `nuxtUIRepeaterDefinition`)

**From `@sfxcode/nuxt-ui-formkit/utils`:**
- `mergeFormValue`, `diffFormValue`, `isSameFormValue` - see [Form Values](#form-values)
- `nullGroupsToObjects`, `emptyGroupsToNull`, `schemaGroupPaths` - the null-group mapping
- `extendFormkitLocale` - see [Localization](#localization-extendformkitlocale)
- `fileRules`, `fileRuleMessages`, `parseFileSize`, `formatFileSize` - see [File rules](#file-rules)
- `createXhrUploader` - see [Uploading](#uploading-createxhruploader)

**From `@sfxcode/nuxt-ui-formkit/plugins`:**
- FormKit plugins (e.g., `addNuxtAsteriskPlugin`, `createAutosavePlugin`)

## Best Practices

- ✅
- Use `useFormKitInput` for consistent prop binding
- Leverage schema builders for complex forms
- Utilize TypeScript types for better IDE support
- Import only needed definitions in external modules
- Use `FUDataDebug` during development
:::

The full list of what is public, and what is not, is on [Public API](/api/public-api).

## Next Steps

<CardGrid>
  <Card title="Components" icon="i-lucide-layers" to="/components/inputs">
    Explore all available components
  </Card>

  <Card title="Examples" icon="i-lucide-code" to="/examples">
    See utilities in action
  </Card>

  <Card title="FormKit Docs" icon="i-lucide-book-open" to="https://formkit.com" target="_blank">
    Official FormKit documentation
  </Card>
</CardGrid>


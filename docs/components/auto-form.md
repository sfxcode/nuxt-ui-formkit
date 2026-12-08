---
title: FUAutoForm Component
description: Render a complete form without writing a schema - inputs are inferred from your data's value shapes, or from a Valibot or Zod schema, with an override map for fine-tuning.
---

## Overview

`FUAutoForm` infers a `FUDataEdit` schema instead of requiring you to write one. Pass a plain data object and every field gets a matching input based on its value type; or pass a Valibot or Zod schema and inputs, labels, and validation rules are derived from the schema's own structure. The inferred schema is handed to `FUDataEdit` unchanged, so everything you know about `FUDataEdit` (props, events, slots) applies as-is.

```vue
<template>
  <FUAutoForm
    :data="user"
    @data-saved="handleSave"
  />
</template>

<script setup lang="ts">
const user = ref({
  firstName: 'Ada',
  age: 36,
  newsletter: true,
  tags: ['vue', 'nuxt'],
  address: { city: 'London' },
  contacts: [{ email: 'ada@example.com' }],
})

function handleSave(data: any) {
  console.log('Saved:', data)
}
</script>
```

## Inference Rules

| Value shape | Inferred input |
| --- | --- |
| `string` | `nuxtUIInput` |
| string containing a line break | `nuxtUITextarea` |
| ISO date string (`2024-01-15`) | `nuxtUIInputDate` with `valueType: 'iso'` (round-trips as string) |
| ISO-8601 datetime (`2024-01-15T09:30:00Z`) | `nuxtUIInputDate` with `valueType: 'iso'` and `granularity: 'minute'` (`'second'` when the string has seconds), so the time of day survives a day change |
| `Date` instance | `nuxtUIInputDate` with `valueType: 'date'` |
| `@internationalized/date` `CalendarDate`/`CalendarDateTime`/`ZonedDateTime` instance | `nuxtUIInputDate` with `valueType: 'calendar'` (round-trips as the native `DateValue`) |
| `number` | `nuxtUIInputNumber` |
| `boolean` | `nuxtUISwitch` |
| array of primitives (or empty array) | `nuxtUIInputTags` |
| array of objects | `nuxtUIRepeater` (item fields inferred from the first element; `newItem` derived by blanking it) |
| nested plain object | FormKit `group` with inferred children |
| `null` / `undefined` / functions / other object types | skipped (use an override to add the field explicitly; with samples, see [Irregular Samples](#irregular-samples)) |

Labels are humanized from key names: `firstName` becomes `First Name`, `email_address` becomes `Email Address`.

An inferred `nuxtUIRepeater` ships usable out of the box: `displayCloneButton`/`displayDeleteButton` are enabled (both are opt-in on `nuxtUIRepeater` itself, hidden unless explicitly turned on) and `buttonGroupClass` is set to `'flex gap-2 justify-end'` so the per-row action buttons lay out horizontally, right-aligned. Override any of the three per field to change this:

```ts
overrides: {
  contacts: { displayCloneButton: false, buttonGroupClass: 'flex gap-1' },
}
```

## Irregular Samples

Records from a document store rarely share one shape: a sub-document is `null` in one record and filled in the next, a field only some records have. Pass a page of them as `data` (an array) and edit one through `v-model`:

```vue
<FUAutoForm v-model="cart" :data="carts" />
```

```ts
const carts = [
  { customer: 'Ann', shippingAddress: null },
  { customer: 'Bob', shippingAddress: { line1: 'Main St 1', city: 'Berlin' } },
]
const cart = ref(carts[0])
```

- **A field is required only if every sample fills it.** A group that is `null` or missing in some samples makes everything inside it optional, however deep - the whole group may be absent. (Repeater rows keep their rules: a `null` array has no rows to validate.) Valibot `nullable`/`optional` objects and Zod `.optional()`/`.nullable()` objects behave the same.
- **`null` where the schema has a group works.** FormKit cannot hold `null` for a group, so [`FUDataEdit`](/components/data-edit#null-groups) maps it to `{}` going in and back to `null` coming out while the group stays empty. Ann's cart opens, saves with `shippingAddress: null`, and saves an object once a field of it is filled in.
- **The edited value is a sample too.** Every field the `v-model` value has gets an input, even when all other samples have it `null` or missing. A field that is `null` everywhere, the edited value included, has no known type and gets no input - add it with an override.

## Overrides

The `overrides` prop adjusts, replaces, adds, or removes inferred fields. Keys are dot-paths into your data; values are either a partial schema node or `false`.

```vue
<FUAutoForm
  :data="user"
  :overrides="{
    'firstName': { validation: 'required' },
    'bio': { $formkit: 'nuxtUITextarea' },
    'internalId': false,
    'contacts.email': { validation: 'required|email' },
    'nickname': { placeholder: 'Optional nickname' },
  }"
/>
```

- **Merge semantics are a per-node shallow merge**: `{ ...inferredNode, ...overrideNode }`. Override keys win wholesale — keep the inferred `$formkit`/`label` and add `validation`, or supply `$formkit` to swap the input type entirely. Supplying `children` replaces the inferred children completely (no deep merge).
- **`false` removes** an inferred field.
- **`'readonly'` disables** an inferred field but keeps its type - `{ readonly: true, help: 'Set by the server' }` adds a help text. Unlike a plain object override, a read-only override never adds a field: it applies only when the data has the path ("read-only if present"), so one map can cover records with and without `createdAt`.
- **Dot-paths reach nested fields**: `address.city` targets a group child; `contacts.email` targets a repeater's item template (no index segment — overrides apply to every row).
- **Unknown paths append new fields** at that level, defaulting to `$formkit: 'nuxtUIInput'` with a humanized label. This also un-skips fields whose value was `null`. Only plain object overrides do this - `'readonly'` and `false` never add a field.

## Valibot Schemas

If you already describe your data with [Valibot](https://valibot.dev), pass the schema instead — the inputs, `required`/`email`/`url`/`length`/`min`/`max` validation rules, and nesting come from the schema's own structure. Valibot is introspected structurally; this module does not depend on it.

```vue
<template>
  <FUAutoForm
    :data="user"
    :valibot-schema="schema"
  />
</template>

<script setup lang="ts">
import * as v from 'valibot'

const schema = v.object({
  name: v.pipe(v.string(), v.minLength(2)),
  email: v.pipe(v.string(), v.email()),
  age: v.optional(v.pipe(v.number(), v.minValue(18))),
  newsletter: v.boolean(),
  contacts: v.array(v.object({ email: v.pipe(v.string(), v.email()) })),
})

const user = ref({ name: '', email: '', age: 18, newsletter: false, contacts: [] })
</script>
```

- Non-optional entries get `required` (except booleans — a plain `v.boolean()` must stay switchable to `false`).
- `v.optional`/`v.nullable`/`v.nullish` entries are not required; an optional's default value seeds new repeater rows.
- Unsupported constructs (`picklist`, `union`, `record`, ...) are skipped — add them via `overrides`.
- When `valibot-schema` is set it drives the schema; `data` remains the value source.

## Zod Schemas

If you already describe your data with [Zod](https://zod.dev), pass the schema instead — same rules apply as Valibot above (required/email/url/length/min/max, nesting, skipped constructs). Zod is introspected via its own public schema getters (`.type`, `.shape`, `.unwrap()`, `.minLength`, `.format`, ...); the one exception is array `.min()`/`.max()`/`.nonempty()`, which zod only records in its `checks` and which are read from there. An exact length - zod `.length(n)`, valibot `v.length(n)` - becomes `length:n,n`, for strings and arrays. This module does not depend on zod.

```vue
<template>
  <FUAutoForm
    :data="user"
    :zod-schema="schema"
  />
</template>

<script setup lang="ts">
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  age: z.number().min(18).optional(),
  newsletter: z.boolean(),
  contacts: z.array(z.object({ email: z.string().email() })),
})

const user = ref({ name: '', email: '', age: 18, newsletter: false, contacts: [] })
</script>
```

- Non-optional entries get `required` (except booleans, same reasoning as Valibot).
- `.optional()`/`.nullable()`/`.nullish()` entries are not required; a `.default(...)` seeds new repeater rows regardless of where it sits in an `.optional()`/`.default()` chain.
- Both `.string().email()` chains and the v4 top-level `z.email()` shorthand are recognized.
- Unsupported constructs (`enum`, `union`, `record`, ...) are skipped — add them via `overrides`.
- When `zod-schema` is set it drives the schema; `data` remains the value source. If both `valibot-schema` and `zod-schema` are passed, Valibot wins.

## Re-Inference Contract

The schema is re-inferred only when the `data`, `overrides`, `valibot-schema`, or `zod-schema` prop **references** change — never while typing. Mutating the bound object does not rebuild the form (rebuilding would re-render the schema and drop input focus); replace the object to re-infer.

With samples (`data` is an array), assigning another value to the `v-model` - the next record to edit - re-infers too, since that value is a sample. The form's own updates while typing never do.

## Props

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `data` | `Object` | `null` | Data object to infer from; also seeds the form value (v-model supported) |
| `overrides` | `AutoFormOverrides` | `undefined` | Dot-path keyed map of partial schema nodes, `false`, or `'readonly'` |
| `valibotSchema` | `Object` | `undefined` | Valibot object schema to derive inputs/validation from |
| `zodSchema` | `Object` | `undefined` | Zod object schema to derive inputs/validation from |

All other props, events (`@data-saved`, `@on-reset`), and slots are passed through to [`FUDataEdit`](/components/data-edit) unchanged — `submit-label`, `show-reset`, `debug-data`, `debug-schema`, and so on.

## Programmatic Use

The inference utilities are auto-imported and usable standalone — for example to tweak the inferred schema before handing it to `FUDataEdit` yourself:

```ts
const { inferFormSchema, inferFormSchemaFromValibot, inferFormSchemaFromZod } = useFormKitAutoForm()

const schema = inferFormSchema(user, { email: { validation: 'required|email' } })
```

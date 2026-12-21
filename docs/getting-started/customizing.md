---
title: Custom Inputs and Plugins
description: How to add your own FormKit input definitions and plugins, register them from nuxt.config.ts, and where each kind of configuration lives.
---

# Custom Inputs and Plugins

The module registers its own inputs, outputs and plugins with FormKit. Yours go next to them. Every sample on this page is a working file of the [playground](https://github.com/sfxcode/nuxt-ui-formkit/tree/main/playground) (`playground/app/formkit/`, registered in `playground/nuxt.config.ts`, shown on `/form/custom-output`).

## Where configuration lives

In most projects **everything is a module option and you need no `formkit.config.ts`**. The file is only for FormKit settings that cannot be written in `nuxt.config.ts`, mainly your own validation `rules` and `messages`.

| What | Where | Why |
| --- | --- | --- |
| Languages, auto-animate, locale sync, diagnostics | `nuxtUiFormkit` options in `nuxt.config.ts` | plain values |
| Your own **input definitions** | `nuxtUiFormkit.inputs`, a map from type name to a file path | a definition holds a component, and `nuxt.config.ts` cannot hold functions |
| Your own **plugins** | `nuxtUiFormkit.plugins`, a list of file paths | same reason |
| `rules`, `messages`, `config`, anything else FormKit knows | `formkit.config.ts` (optional) | merged over the module's config |

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  modules: ['@formkit/nuxt', '@sfxcode/nuxt-ui-formkit'],
  nuxtUiFormkit: {
    inputs: {
      temperature: '~/formkit/temperature',
      counter: '~/formkit/counter',
    },
    plugins: ['~/formkit/helpPlugin', '~/formkit/trimPlugin'],
  },
})
```

Paths accept the `~`, `@` and `#` aliases or relative paths. A file's **default export** is used (the definition, or the plugin function). Extensions `.ts`, `.js`, `.mjs` and the other usual ones work. Adding a path, or changing which files are listed, needs a dev-server restart.

If you register a type under one of the module's names (`nuxtUIInput`), yours replaces it.

## A custom input definition

A definition is a Vue component plus the list of FormKit props it receives. Two files.

### 1. The component

FormKit hands the component one prop, `context`. It reads the current value from `context._value` and writes a new one with `context.node.input(value)`. The playground's counter (`FUCounter.vue`) is a complete input:

```vue [formkit/FUCounter.vue]
<script setup lang="ts">
import type { FormKitFrameworkContext } from '@formkit/core'
import { computed } from 'vue'

const props = defineProps<{ context: FormKitFrameworkContext & { step?: number, min?: number, max?: number } }>()

const value = computed(() => Number(props.context._value ?? 0))
const step = computed(() => Number(props.context.step ?? 1))

function change(delta: number) {
  const { min, max } = props.context
  const next = Math.min(Number(max ?? Infinity), Math.max(Number(min ?? -Infinity), value.value + delta))
  props.context.node.input(next)
}
</script>

<template>
  <div class="flex items-center gap-2">
    <UButton icon="i-lucide-minus" aria-label="Decrease" :disabled="!!context.disabled" @click="change(-step)" @blur="context.handlers.blur" />
    <span class="min-w-8 text-center tabular-nums">{{ value }}</span>
    <UButton icon="i-lucide-plus" aria-label="Increase" :disabled="!!context.disabled" @click="change(step)" @blur="context.handlers.blur" />
  </div>
</template>
```

- **Write with `node.input()`**, not by mutating `_value`: it runs validation, the form's value and `v-model`.
- **Call `context.handlers.blur`** when the user leaves the control, so `validation-visibility="blur"` works.
- Honor `context.disabled`, and read `context.attrs` for attributes you want on your element.
- FormKit renders the label, help and validation messages around your component.

### 2. The definition

```typescript [formkit/counter.ts]
import type { FormKitInputs } from '@formkit/inputs'
import { createInput } from '@formkit/vue'
import FUCounter from './FUCounter.vue'

export default createInput(FUCounter, {
  props: ['step', 'min', 'max'],
})

declare module '@formkit/inputs' {
  interface FormKitInputProps<Props extends FormKitInputs<Props>> {
    counter: { type: 'counter', value?: number, step?: number, min?: number, max?: number }
  }
}
```

- **`props` is a whitelist.** A prop that is not listed never reaches `context`: it becomes a plain attribute and the component silently sees `undefined`. This is the number one reason a custom input "ignores" a setting. (The module's own inputs work the same way; see "Accepted props" in [Inputs](/components/inputs).)
- The `declare module` block is only for TypeScript: it makes `<FormKit type="counter" :step="2" />` type-check. Skip it in plain JavaScript.
- With the path registered, `counter` works in templates and in schemas:

```vue
<FormKit type="counter" name="seats" label="Seats" :min="0" :max="10" validation="min:1" />
```

```typescript
const schema = [{ $formkit: 'counter', name: 'seats', label: 'Seats', min: 0, max: 10, validation: 'min:1' }]
```

### Outputs (read-only types)

An output is the same thing with a read-only component. The playground's `temperature` renders a value as a colored badge, and passes `family: 'NuxtUIOutput'` so the module treats it like its own outputs (no input chrome around it):

```typescript [formkit/temperature.ts]
export default createInput(FUOutputTemperature, {
  props: ['unit', 'warnAbove'],
  family: 'NuxtUIOutput',
})
```

```vue [formkit/FUOutputTemperature.vue]
<script setup lang="ts">
const props = defineProps<{ context: FormKitFrameworkContext & { unit?: string, warnAbove?: number } }>()
const value = computed(() => Number(props.context._value))
const color = computed(() => value.value > (props.context.warnAbove ?? 30) ? 'error' : 'success')
</script>

<template>
  <UBadge :color="color" variant="subtle" :label="`${value} ${context.unit ?? '°C'}`" />
</template>
```

`<FormKit type="temperature" :value="38" warn-above="35" />` renders a red `38 °C`.

For the whole `createInput` API (sections, schema, features) see [FormKit's guide to custom inputs](https://formkit.com/essentials/custom-inputs).

## A custom plugin

A FormKit plugin is a function that FormKit calls once for **every node** (each field, group, list and the form itself) when it is created. It can add props, change defaults, and hook into the node's life cycle. Register it by path; the module keeps its own plugins (the asterisk for required fields, multi-step, auto-animate) and runs yours after them.

```typescript [formkit/helpPlugin.ts]
import type { FormKitNode } from '@formkit/core'

// Gives every `temperature` input a help text unless it has its own.
export default function helpPlugin(node: FormKitNode): void {
  if (node.props.type === 'temperature' && !node.props.help)
    node.props.help = 'Help text added by an own plugin.'
}
```

Always check what node you got (`node.props.type`, `node.type` is `'input'`, `'group'`, `'list'`), since the function runs for all of them.

### Adding a prop and hooking the value

A plugin that adds a prop of its own and changes values as they are entered (`formkit/trimPlugin.ts`):

```typescript [formkit/trimPlugin.ts]
import type { FormKitNode } from '@formkit/core'

export default function trimPlugin(node: FormKitNode): void {
  node.addProps(['trim'])
  node.hook.input((value, next) => {
    const trim = node.props.trim
    return next(typeof value === 'string' && trim !== undefined && trim !== false ? value.trim() : value)
  })
}
```

```vue
<FormKit type="nuxtUIInput" name="nickname" label="Nickname" trim />
```

Typing `"  Ada  "` and leaving the field commits `"Ada"`.

- **`node.addProps([...])`** declares props the plugin reads. Without it, a prop that no input lists is just an attribute.
- **`node.hook.input((value, next) => next(...))`** sees every value on its way into the node. Always call and return `next(...)`.
- Other hooks: `hook.commit`, `hook.submit`, `hook.prop`, `hook.schema`. Listen to changes with `node.on('commit', ...)`.
- A plugin can return `false` to stop FormKit from running further plugins on that node. Do not do that unless you mean it.
- Keep a plugin free of module-level state: one instance runs for every form, and server and client both load it.

### Plugin options

A plugin that takes options is a function that returns the plugin. Do the call in a file of its own and default-export the result:

```typescript [formkit/collapseSpaces.ts]
import type { FormKitNode } from '@formkit/core'

function createCollapsePlugin(options: { char: string }) {
  return (node: FormKitNode): void => {
    node.hook.input((value, next) => next(typeof value === 'string' ? value.replace(/\s+/g, options.char) : value))
  }
}

export default createCollapsePlugin({ char: ' ' })
```

### Scoping a plugin to one form

A plugin listed in the module option applies to every form. To apply one to a single form, pass it to that form's `plugins` prop instead; this needs no registration:

```vue
<FormKit type="form" :plugins="[trimPlugin]">...</FormKit>
```

The module ships plugins to use this way, such as `createAutosavePlugin` from `@sfxcode/nuxt-ui-formkit/plugins` (see [Utilities](/api/utilities#createautosaveplugin)).

## Rules and messages in `formkit.config.ts`

A validation rule is a function, so it also lives in `formkit.config.ts` (or in a plugin). Rules and messages merge over the module's (messages per locale and section):

```typescript [formkit.config.ts]
export default {
  rules: { even: ({ value }) => Number(value) % 2 === 0 },
  messages: {
    en: { validation: { even: ({ name }) => `${name} must be even.` } },
    de: { validation: { even: ({ name }) => `${name} muss gerade sein.` } },
  },
}
```

```vue
<FormKit type="nuxtUIInput" name="seats" validation="even" />
```

Do not set `locale` here; it pins FormKit's language and turns the Nuxt UI [locale sync](/getting-started/installation#localization) off.

## Checklist when your input or plugin does nothing

1. Restart the dev server after adding or removing a path.
2. The path's file has a **default export**.
3. Every prop the component reads is in the definition's `props` list.
4. A plugin checks `node.props.type` (or `node.type`) before acting.
5. Open the browser console: in development the module warns about unregistered types and mistyped props. More in [Troubleshooting](/getting-started/troubleshooting).

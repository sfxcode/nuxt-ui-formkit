---
title: Repeater Component
description: Create dynamic repeatable form sections with add, remove, clone, and drag-and-drop reordering functionality.
---

## Overview

The `nuxtUIRepeater` component is a special input component that allows you to create dynamic form sections where users can add, remove, clone, and reorder items. Perfect for managing lists like contacts, addresses, skills, or any repeatable data. Supports both button-based reordering and intuitive drag-and-drop functionality.

It is also imported and registered globally, so you can use it anywhere in your Nuxt app without additional imports.

## Basic Usage

```vue
<template>
  <FormKit type="form" @submit="handleSubmit">
    <FormKit
      type="nuxtUIRepeater"
      name="contacts"
      label="Contacts"
      :new-item="{ name: '', email: '' }"
    >
      <FormKit
        type="nuxtUIInput"
        name="name"
        label="Name"
        validation="required"
      />
      
      <FormKit
        type="nuxtUIInput"
        name="email"
        input-type="email"
        label="Email"
        validation="required|email"
      />
    </FormKit>
  </FormKit>
</template>

<script setup lang="ts">
const handleSubmit = (data: any) => {
  console.log('Contacts:', data.contacts)
}
</script>
```

## Schema-Based Repeater

Use repeaters in schema definitions:

```typescript
const schema = [
  {
    $formkit: 'nuxtUIRepeater',
    name: 'experiences',
    label: 'Work Experience',
    newItem: {
      company: '',
      position: '',
      years: 0
    },
    children: [
      {
        $formkit: 'nuxtUIInput',
        name: 'company',
        label: 'Company',
        validation: 'required'
      },
      {
        $formkit: 'nuxtUIInput',
        name: 'position',
        label: 'Position',
        validation: 'required'
      },
      {
        $formkit: 'nuxtUIInputNumber',
        name: 'years',
        label: 'Years',
        min: 0
      }
    ]
  }
]
```

## Props

Every prop of `nuxtUIRepeater`, by group (details in the sections below). A prop that is not on this list is not a repeater prop and has no effect; `test/repeater-docs.test.ts` keeps this page and the definition in step.

| Group | Props |
| --- | --- |
| Items | `newItem`, `minItems`, `maxItems` |
| Insert button | `insertButtonLabel`, `insertButtonClass`, `insertButtonSize`, `alwaysDisplayInsertButton` |
| Item buttons | `displayAddButton`, `displayCloneButton`, `displayDeleteButton`, `hideMoveButtons`, `hideButtonGroup`, `buttonSize`, `buttonVariant`, `buttonGroupClass`, `buttonGroupItemClass` |
| Layout | `listClass`, `listItemClass` |
| Drag and drop | `draggable`, `displayDragHandle`, `dragHandleClass`, `dragHandleIconName` |
| Accessible text | `moveUpLabel`, `moveDownLabel`, `removeLabel`, `cloneLabel`, `addBelowLabel`, `dragHandleLabel`, `dragHandleHint`, `movedAnnouncement` |

`displayAddButton`, `displayCloneButton` and `displayDeleteButton` are opt-in (the schema shows them only when set); `hideMoveButtons` and `hideButtonGroup` switch buttons off. Both vocabularies are kept so existing forms keep working.

### Resetting

Reset a form that contains a repeater with `useFormKitForm(id).reset()` or the Reset button of `FUDataEdit`: both restore the rows and the values in them, and remove rows added since. Calling FormKit's own `reset(id)` from `@formkit/core` directly leaves the rows but empties their fields.

### newItem

Default object for new items. Required.

```vue
<FormKit
  type="nuxtUIRepeater"
  :new-item="{ name: '', email: '', phone: '' }"
/>
```

### Button Configuration

Control which buttons are displayed:

```vue
<FormKit
  type="nuxtUIRepeater"
  name="items"
  :hide-button-group="false"
  :hide-move-buttons="false"
  :display-clone-button="true"
  :display-add-button="true"
  :display-delete-button="true"
/>
```

### Min/Max Items Constraints

Control the minimum and maximum number of items allowed:

```vue
<FormKit
  type="nuxtUIRepeater"
  name="contacts"
  :new-item="{ name: '', phone: '' }"
  :min-items="1"
  :max-items="5"
>
  <!-- form fields -->
</FormKit>
```

**Props:**

- **minItems** - Minimum number of items required (default: 0). When reached, the delete button is automatically disabled.
- **maxItems** - Maximum number of items allowed (default: unlimited). When reached, add/insert/clone buttons are automatically disabled.

### Insert Button

Customize the "Add Item" button:

```vue
<FormKit
  type="nuxtUIRepeater"
  name="skills"
  insert-button-label="Add Skill"
  insert-button-size="lg"
  insert-button-class="mb-4"
  :always-display-insert-button="true"
/>
```

### Defaults

Class props are applied only when unset; they replace the default rather than adding to it (plain strings, no tailwind-merge).

| Prop | Default |
|---|---|
| `list-class` | `flex flex-col gap-2` |
| `list-item-class` | `flex items-start gap-2` |
| `button-group-class` | `flex items-center gap-1 shrink-0` |

`button-group-item-class` is applied to each button itself. There is no wrapper element around the buttons, so a class that used to style the wrapper now styles the `UButton`.

### Button Styling

| Prop | Default | Description |
|---|---|---|
| `button-variant` | `ghost` | UButton variant of the move/remove/clone/add-below buttons. Set `solid` for the previous look. The colors (e.g. `error` for remove) are unchanged. |
| `button-size` | unset | UButton size of those buttons. Unset means the UButton / `app.config` default applies. |
| `insert-button-size` | unset | Same for the "Add Item" button, which keeps its solid variant. |

```vue
<FormKit
  type="nuxtUIRepeater"
  name="items"
  button-size="sm"
  button-group-class="flex gap-2"
  button-group-item-class="flex-shrink-0"
/>
```

### Accessible Labels

The icon-only buttons and the drag handle get an `aria-label`. Override them to localize:

| Prop | Default |
|---|---|
| `move-up-label` | `Move up` |
| `move-down-label` | `Move down` |
| `remove-label` | `Remove item` |
| `clone-label` | `Duplicate item` |
| `add-below-label` | `Add item below` |
| `drag-handle-label` | `Drag to reorder` |
| `drag-handle-hint` | `Use the up and down arrow keys to reorder` |
| `moved-announcement` | `Moved to position {position} of {total}` |

`drag-handle-hint` is a visually hidden text the drag handle references with `aria-describedby`. `moved-announcement` is announced through a polite live region after a keyboard move; `{position}` and `{total}` are replaced with the new 1-based position and the item count.

### Disabled State

When the repeater is `disabled`, the move, remove, duplicate, add-below and "Add Item" buttons are disabled, and the drag handle is no longer draggable or a tab stop.

### List Styling

```vue
<FormKit
  type="nuxtUIRepeater"
  name="items"
  list-class="space-y-4"
  list-item-class="p-4 border rounded-lg"
/>
```

### Drag and Drop Reordering

Enable drag-and-drop reordering with a drag handle:

```vue
<FormKit
  type="nuxtUIRepeater"
  name="tasks"
  :new-item="{ title: '', priority: 'medium' }"
  draggable
  display-drag-handle
  drag-handle-class="cursor-grab active:cursor-grabbing"
  drag-handle-icon-name="i-lucide-grip-vertical"
>
  <!-- form fields -->
</FormKit>
```

**Props:**

- **draggable** - Allow items to be dragged to reorder them (default: false)
- **displayDragHandle** - Show the drag handle; independent of `draggable` (default: false)
- **dragHandleClass** - CSS class for the drag handle container, added to 'formkit-repeater-drag-handle'
- **dragHandleIconName** - Icon for the drag handle (default: 'i-lucide-grip-vertical')

`draggable` and `displayDragHandle` are two switches: set both for the usual handle-based reordering. See [Drag & Drop Configuration](/components/repeater-drag-configuration) for every combination.

When drag-and-drop is enabled:
- Items can be reordered by dragging the handle icon
- A visual indicator shows the drop target during dragging
- Move up/down buttons can be hidden with `:hide-move-buttons="true"` if only drag-and-drop is desired

**Keyboard reordering:** the drag handle is focusable (`tabindex="0"`, `role="button"`, `aria-label="Drag to reorder"`). Press `ArrowUp` / `ArrowDown` while it is focused to move the item up or down. The first item cannot move up and the last cannot move down. Focus stays on the moved item's handle, so you can keep pressing the arrow keys. This works even when the move buttons are hidden. The handle has `aria-keyshortcuts="ArrowUp ArrowDown"` and `aria-describedby` pointing at a hidden hint, and each move is announced (e.g. "Moved to position 2 of 3") via a polite `role="status"` live region. `Enter` and `Space` do nothing on the handle (`Space` does not scroll the page).

## Auto-Animate

Repeaters can animate with `@formkit/auto-animate` when items are added, removed, or reordered. It is **off by default**: turn it on with the `autoAnimate` module option.

### Configure Animation

The module option registers the plugin with sensible targets (250ms ease-in-out on the sections of every input, forms and the repeater list):

```typescript [nuxt.config.ts]
export default defineNuxtConfig({
  nuxtUiFormkit: { autoAnimate: true },
  // or with your own arguments:
  // nuxtUiFormkit: { autoAnimate: { options: { duration: 400 }, targets: { nuxtUIRepeater: ['input'] } } },
})
```

Or register it yourself in `formkit.config.ts` (it replaces the module's):

```typescript
import { createAutoAnimatePlugin } from '@sfxcode/nuxt-ui-formkit/formkit'

export default {
  plugins: [
    createAutoAnimatePlugin(
      {
        /* optional AutoAnimate config */
        // default:
        duration: 250,
        easing: 'ease-in-out',
      },
      {
        /* optional animation targets object */
        // default:
        global: ['outer', 'inner'],
        form: ['form'],
        // for nuxtUIRepeater:
        nuxtUIRepeater: ['input'],
      },
    ),
  ]
}
```

::: warning Use this module's `createAutoAnimatePlugin`
`@formkit/addons` has a plugin with the same name and arguments, but it re-attaches auto-animate to the repeater list every time an item is added. After the first insert or clone, each change is then animated several times over, which looks fast and glitchy. The one exported here attaches each element once.
:::

## Examples

### Contact List

```vue
<FormKit
  type="nuxtUIRepeater"
  name="contacts"
  label="Emergency Contacts"
  :new-item="{ name: '', phone: '', relationship: '' }"
  insert-button-label="Add Contact"
>
  <FormKit
    type="nuxtUIInput"
    name="name"
    label="Name"
    validation="required"
  />
  
  <FormKit
    type="nuxtUIInput"
    name="phone"
    input-type="tel"
    label="Phone"
    validation="required"
  />
  
  <FormKit
    type="nuxtUISelect"
    name="relationship"
    label="Relationship"
    :options="['Family', 'Friend', 'Colleague', 'Other']"
  />
</FormKit>
```

### Product Variants

```vue
<FormKit
  type="nuxtUIRepeater"
  name="variants"
  label="Product Variants"
  :new-item="{ size: '', color: '', price: 0, stock: 0 }"
  list-item-class="grid grid-cols-4 gap-4"
>
  <FormKit
    type="nuxtUISelect"
    name="size"
    label="Size"
    :options="['XS', 'S', 'M', 'L', 'XL']"
  />
  
  <FormKit
    type="nuxtUIColorPicker"
    name="color"
    label="Color"
  />
  
  <FormKit
    type="nuxtUIInputNumber"
    name="price"
    label="Price"
    :min="0"
    :step="0.01"
  />
  
  <FormKit
    type="nuxtUIInputNumber"
    name="stock"
    label="Stock"
    :min="0"
  />
</FormKit>
```

### Skills with Tags

```vue
<FormKit
  type="nuxtUIRepeater"
  name="skillCategories"
  label="Skill Categories"
  :new-item="{ category: '', skills: [] }"
>
  <FormKit
    type="nuxtUIInput"
    name="category"
    label="Category"
    validation="required"
  />
  
  <FormKit
    type="nuxtUIInputTags"
    name="skills"
    label="Skills"
    placeholder="Add skills..."
  />
</FormKit>
```

### Drag-and-Drop Task List

```vue
<FormKit
  type="nuxtUIRepeater"
  name="tasks"
  label="Task List"
  :new-item="{ title: '', priority: 'medium', status: 'todo' }"
  :display-drag-handle="true"
  :hide-move-buttons="true"
  list-item-class="flex items-center gap-4 p-4 border rounded-lg hover:bg-gray-50"
>
  <FormKit
    type="nuxtUIInput"
    name="title"
    label="Task"
    validation="required"
  />
  
  <FormKit
    type="nuxtUISelect"
    name="priority"
    label="Priority"
    :options="['low', 'medium', 'high']"
  />
  
  <FormKit
    type="nuxtUISelect"
    name="status"
    label="Status"
    :options="['todo', 'in-progress', 'done']"
  />
</FormKit>
```

This example enables drag-and-drop reordering and hides the traditional up/down buttons, providing a modern UX for task management.

### Team Members with Constraints

```vue
<FormKit
  type="nuxtUIRepeater"
  name="teamMembers"
  label="Team Members"
  :new-item="{ name: '', role: '', email: '' }"
  :min-items="2"
  :max-items="10"
  insert-button-label="Add Team Member"
>
  <FormKit
    type="nuxtUIInput"
    name="name"
    label="Name"
    validation="required"
  />
  
  <FormKit
    type="nuxtUISelect"
    name="role"
    label="Role"
    :options="['Developer', 'Designer', 'Manager', 'QA']"
    validation="required"
  />
  
  <FormKit
    type="nuxtUIInput"
    name="email"
    input-type="email"
    label="Email"
    validation="required|email"
  />
</FormKit>
```

This example requires at least 2 team members and allows a maximum of 10. The delete button will be disabled when only 2 items remain, and add/clone buttons will be disabled when 10 items are reached.

### Nested Repeaters

A `nuxtUIRepeater` can be nested inside another repeater's item schema — each nesting level manages its own items, buttons, and `newItem` independently, so inserting/removing/cloning at one level never affects sibling items at another level:

```vue
<FormKit
  type="nuxtUIRepeater"
  name="employers"
  label="Work History"
  :new-item="{ company: '', references: [] }"
  insert-button-label="Add Employer"
>
  <FormKit
    type="nuxtUIInput"
    name="company"
    label="Company"
    validation="required"
  />

  <FormKit
    type="nuxtUIRepeater"
    name="references"
    label="References"
    :new-item="{ name: '' }"
    insert-button-label="Add Reference"
  >
    <FormKit
      type="nuxtUIInput"
      name="name"
      label="Reference Name"
      validation="required"
    />
  </FormKit>
</FormKit>
```

The same pattern works in schema-based repeaters — nest a second `nuxtUIRepeater` schema node inside the outer repeater's `children` array.

## Styling Best Practices

These come from the playground pages (`/form/repeater-sample`, `/form/repeater-nested` and `/form/repeater-drag`), which all use them.

### How an item is laid out

Each item is one element (`list-item-class`) that holds, in order: the drag handle (if shown), your field children, then the button group. Whatever `display` you give the item decides where those three end up, so `list-item-class` is where most of the layout happens.

| You want | `list-item-class` | `button-group-class` |
|---|---|---|
| Fields and buttons on one row | `flex items-start gap-2` | `mt-6 flex gap-1` |
| A card, buttons underneath | `flex flex-col gap-4 p-4 rounded-lg border border-default bg-elevated/30` | `flex gap-1 justify-end pt-3 border-t border-default` |

### Line the buttons up with the inputs

Labels sit above the inputs, so `items-center` centres the buttons on the label **and** the input, which leaves them too high. Use `items-start` and give the button group a top margin that skips the label (`mt-6` for the default label height). Do the same for a drag handle with `drag-handle-class` (`mt-8` puts it at the middle of an input).

### Give fields a width, and make them fill it

Nuxt UI inputs and selects size themselves to their content and do not stretch to their wrapper. A select also defaults to `w-fit min-w-48`, so inside a narrow wrapper it overflows and overlaps its neighbour. Size the wrapper with `outerClass` and make the field fill it with `class`:

```ts
children: [
  { $formkit: 'nuxtUIInput', name: 'title', label: 'Task', outerClass: 'flex-1 min-w-0', class: 'w-full' },
  { $formkit: 'nuxtUISelect', name: 'status', label: 'Status', items: ['todo', 'done'], outerClass: 'w-40', class: 'w-full' },
]
```

`flex-1 min-w-0` lets one field take the leftover space without pushing the buttons out of the row.

### Use theme tokens, not fixed colours

Classes such as `bg-gray-50 dark:bg-gray-800` look off against the Nuxt UI theme, especially in dark mode. Prefer the semantic tokens: `border-default`, `hover:border-accented`, `bg-elevated/30`, `text-muted`, `text-default`.

### Nested repeaters

- Make each outer item a card (table above) with its buttons at the bottom, so its buttons are not confused with the inner repeater's.
- Indent the inner repeater with its own `outerClass`, for example `pl-4 border-l-2 border-primary/40`, rather than `ml-*` on the list.
- Give the inner level the row layout and a smaller footprint (`button-size="xs"`, `max-items`; `md` is already the default) so it reads as the subordinate list.
- Don't also add margin to the fields inside a `flex flex-col gap-*` card; the gap already spaces them.

### Drop-target feedback

While dragging, the hovered item gets the class `formkit-repeater-drop-target`. The highlight (`ring-2 ring-primary bg-primary/10`) is built in and works in both colour modes. The ring is a `box-shadow`, so an override must reset it, otherwise the built-in ring stays. To change it, override that class with theme variables:

```css
:deep(.formkit-repeater-drop-target) {
  box-shadow: none;
  border-color: var(--ui-primary);
  background-color: color-mix(in oklab, var(--ui-primary) 12%, transparent);
}
```

Don't add a `.dark` variant inside `:deep()` in a scoped style. `.dark` is on `<html>`, so `:deep(.dark .x)` never matches and the light-mode colours stay in dark mode.

### Animations

- Use this module's `createAutoAnimatePlugin` (see [Auto-Animate](#auto-animate)), and target the repeater's `input` section.
- Auto-animate skips elements outside the viewport, so don't be surprised by a list that is scrolled out of view not animating.

## Migrating / Breaking changes

- `buttonGroupItemClass` is now applied to each `UButton` itself, not to a wrapper `div`.
- Default classes for the list, items and button group (`flex flex-col gap-2`, `flex items-start gap-2`, `flex items-center gap-1 shrink-0`) are now applied whenever the matching prop is unset. CSS that targets `.formkit-items` / `.formkit-item` may now compete with them; set the class prop to replace the default.
- Action buttons default to the `ghost` variant. Use `button-variant="solid"` to restore the old look.
- `button-size` and `insert-button-size` no longer force `md`; unset means the UButton / `app.config` default.

Accessibility: the drag handle's arrow keys announce each move to screen readers. The move up / down buttons remain a good alternative, since they are plain buttons that every assistive technology supports. Drag and drop itself is pointer-only.

## Features

- **Add Items** - Insert new items at the beginning or after specific items
- **Remove Items** - Delete items with confirmation
- **Clone Items** - Duplicate existing items
- **Reorder** - Move items up and down with buttons
- **Drag and Drop** - Intuitive drag-and-drop reordering with visual feedback
- **Min/Max Constraints** - Limit the minimum and maximum number of items
- **Smooth Animations** - Automatic animations for all operations
- **Custom Styling** - Full control over button and list appearance
- **Validation** - Built-in validation for repeated fields

## Best Practices

- Always provide a `newItem` prop with all required fields
- Use validation on repeated fields for data integrity
- Use `min-items` to enforce minimum requirements (e.g., at least one contact)
- Use `max-items` to prevent excessive data entry and improve UX
- Consider UX - buttons are automatically disabled when constraints are reached
- Use drag-and-drop for better UX when managing sortable lists
- Hide move buttons (`:hide-move-buttons="true"`) when using drag-and-drop only
- Use `list-item-class` for consistent spacing and layout (see [Styling Best Practices](#styling-best-practices))
- Provide clear labels for add/remove buttons

## Next Steps

<CardGrid>
  <Card title="View Examples" icon="i-lucide-code" to="/examples">
    See repeaters in real-world forms
  </Card>

  <Card title="Utilities" icon="i-lucide-wrench" to="/api/utilities">
    Learn about form utilities
  </Card>

  <Card title="API Reference" icon="i-lucide-book" to="/api/components">
    Complete API documentation
  </Card>
</CardGrid>


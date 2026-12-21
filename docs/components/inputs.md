# Input Components

Comprehensive list of all FormKit-wrapped Nuxt UI input components with schema-based examples.

## Overview

Nuxt UI FormKit provides fully-featured input components. All examples below show **schema-based usage** - the recommended approach for building forms.

::: info Schema-First
All components are designed to work seamlessly in schemas. Template usage is also supported but schemas are the recommended pattern.
:::

## Text Inputs

### nuxtUIInput

**Accepted props:** `inputType`, `size`, `autocomplete`, `autofocus`, `autofocusDelay`, `highlight`, `fixed`, `color`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `placeholder`, `list`, `max`, `maxLength`, `min`, `minLength`, `pattern`, `step`, `variant`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Text input component supporting various input types (text, email, password, url, tel, number, search).

📖 Nuxt UI reference: [Input](https://ui.nuxt.com/components/input)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInput',
    name: 'email',
    label: 'Email Address',
    inputType: 'email',
    placeholder: 'your.email@example.com',
    leadingIcon: 'i-lucide-mail',
    validation: 'required|email'
  }
]
```

**Full Example:**

```vue
<template>
  <FUDataEdit :data="data" :schema="schema" />
</template>

<script setup lang="ts">
const data = ref({ email: '' })

const schema = [
  {
    $formkit: 'nuxtUIInput',
    name: 'email',
    label: 'Email Address',
    inputType: 'email',
    placeholder: 'your.email@example.com',
    leadingIcon: 'i-lucide-mail',
    trailingIcon: 'i-lucide-check',
    size: 'lg',
    validation: 'required|email'
  }
]
</script>
```

**Key Props:**
- `inputType` - HTML input type (text, email, password, url, tel, search)
- `placeholder` - Placeholder text
- `leadingIcon` - Icon before input
- `trailingIcon` - Icon after input
- `size` - Input size (xs, sm, md, lg, xl)

### nuxtUITextarea

**Accepted props:** `color`, `size`, `variant`, `placeholder`, `autofocus`, `autofocusDelay`, `autoresize`, `autoresizeDelay`, `rows`, `maxrows`, `highlight`, `fixed`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `cols`, `dirname`, `maxlength`, `minlength`, `wrap`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Multi-line text input with auto-resize functionality.

📖 Nuxt UI reference: [Textarea](https://ui.nuxt.com/components/textarea)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUITextarea',
    name: 'message',
    label: 'Message',
    rows: 4,
    autoresize: true,
    placeholder: 'Enter your message...',
    validation: 'required|length:10'
  }
]
```

### nuxtUIInputNumber

**Accepted props:** `placeholder`, `color`, `variant`, `size`, `highlight`, `fixed`, `orientation`, `increment`, `incrementIcon`, `incrementDisabled`, `decrement`, `decrementIcon`, `decrementDisabled`, `autofocus`, `autofocusDelay`, `min`, `max`, `step`, `stepSnapping`, `formatOptions`, `disableWheelChange`, `invertWheelChange`, `focusOnChange`, `locale`, `list`, `autocomplete`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Number input with increment/decrement buttons and formatting options.

📖 Nuxt UI reference: [InputNumber](https://ui.nuxt.com/components/input-number)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputNumber',
    name: 'price',
    label: 'Price',
    min: 0,
    step: 0.01,
    formatOptions: {
      style: 'currency',
      currency: 'USD'
    },
    validation: 'required|min:0'
  }
]
```

**Key Props:**
- `locale` - BCP 47 locale used for number formatting (e.g. `'de-DE'`)
- `readonly` - Render as read-only

## Selection Components

### nuxtUISelect

**Accepted props:** `options`, `placeholder`, `color`, `variant`, `size`, `selectedIcon`, `arrow`, `portal`, `content`, `valueKey`, `labelKey`, `descriptionKey`, `defaultValue`, `multiple`, `highlight`, `fixed`, `autofocus`, `autofocusDelay`, `open`, `defaultOpen`, `autocomplete`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Dropdown select. It has no search - use [`nuxtUISelectMenu`](#nuxtuiselectmenu) for a searchable select.

📖 Nuxt UI reference: [Select](https://ui.nuxt.com/components/select)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUISelect',
    name: 'country',
    label: 'Country',
    options: ['USA', 'UK', 'Canada', 'Australia'],
    placeholder: 'Select a country',
    validation: 'required'
  }
]
```

**With Objects:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUISelect',
    name: 'role',
    label: 'User Role',
    options: [
      { label: 'Administrator', value: 'admin' },
      { label: 'Editor', value: 'editor' },
      { label: 'Viewer', value: 'viewer' }
    ]
  }
]
```

**Key Props:**
- `content` - Positioning/behavior config for the dropdown content

**Blur/validation behavior:** `validationVisibility: 'blur'` (FormKit's default) reveals validation messages once the dropdown has been opened and closed at least once — Nuxt UI's `USelect` only emits a `blur` event synthetically on that open→close transition, since its trigger has no native blur listener of its own. Tabbing through the trigger without ever opening the dropdown does not trigger this reveal. Set `validationVisibility: 'live'` on the field if messages need to appear without an open/close cycle.

**Slots:** all Nuxt UI slots are forwarded, together with the FormKit context. Since `@nuxt/ui` 4.13 the trigger slots (`leading`, `default`, `trailing`) of `nuxtUISelect`, `nuxtUISelectMenu` and `nuxtUIInputMenu` also receive the selected `item`, so you can render it without looking it up from `modelValue`:

```vue
<FormKit type="nuxtUISelect" name="status" :options="statuses">
  <template #leading="{ item, ui }">
    <UChip v-if="item" v-bind="item.chip" inset standalone :class="ui.itemLeadingChip()" />
  </template>
</FormKit>
```

### nuxtUISelectMenu

**Accepted props:** `options`, `placeholder`, `searchInput`, `color`, `variant`, `size`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `selectedIcon`, `clear`, `clearIcon`, `arrow`, `portal`, `virtualize`, `content`, `by`, `valueKey`, `labelKey`, `descriptionKey`, `defaultValue`, `multiple`, `highlight`, `fixed`, `createItem`, `filterFields`, `ignoreFilter`, `autofocus`, `autofocusDelay`, `open`, `defaultOpen`, `resetSearchTermOnBlur`, `resetSearchTermOnSelect`, `resetModelValueOnClear`, `highlightOnHover`, `searchTerm`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Advanced select with grouping and multiple selection support.

📖 Nuxt UI reference: [SelectMenu](https://ui.nuxt.com/components/select-menu)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUISelectMenu',
    name: 'technologies',
    label: 'Technologies',
    multiple: true,
    options: [
      {
        label: 'Frontend',
        children: [
          { label: 'Vue', value: 'vue' },
          { label: 'React', value: 'react' },
          { label: 'Svelte', value: 'svelte' }
        ]
      },
      {
        label: 'Backend',
        children: [
          { label: 'Node.js', value: 'node' },
          { label: 'Python', value: 'python' },
          { label: 'Go', value: 'go' }
        ]
      }
    ]
  }
]
```

**Key Props:**
- `size` - Component size
- `content` - Positioning/behavior config for the dropdown content
- `by` - Key or comparator used to match the selected value

- `valueKey` - Store the item's key instead of the whole item (see below)

**Blur/validation behavior:** `validationVisibility: 'blur'` (FormKit's default) reveals validation messages both when the dropdown is opened and closed, and when the trigger is simply focused and blurred without ever opening it — a real DOM blur listener is wired on the underlying trigger either way.

**Value shape:** without `valueKey` the field holds the whole selected item (`{ label: 'Berlin', value: 'ber' }`); with `valueKey: 'value'` it holds the key (`'ber'`). With `valueKey` set, a starting value saved as the whole item is turned into its key as well, so the field is never "a string or an object depending on where the value came from" (the same holds for `nuxtUIInputMenu`, and for `nuxtUISelect`, whose key defaults to `value`). The form does not count as changed by that.

**Remote search:** an `onUpdate:searchTerm` callback on the node receives what the user types. Load the options for it and set them on the node (give it an `id`), with `ignoreFilter: true` so the results are not filtered again:

```typescript
import { getNode } from '@formkit/core'

let controller: AbortController | undefined
let timer: ReturnType<typeof setTimeout> | undefined

function searchCities(term: string) {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    controller?.abort()
    const current = controller = new AbortController()
    const node = getNode('city')!
    node.props.loading = true
    try {
      node.props.options = await $fetch('/api/cities', { query: { q: term }, signal: current.signal })
    }
    catch (error) {
      if (!current.signal.aborted) // a newer search replaced this one
        throw error
    }
    finally {
      if (current === controller)
        node.props.loading = false
    }
  }, 250)
}

const schema = [
  {
    $formkit: 'nuxtUISelectMenu',
    id: 'city',
    name: 'city',
    label: 'City',
    options: [],
    valueKey: 'value',
    ignoreFilter: true,
    'onUpdate:searchTerm': searchCities,
  },
]
```

In a template it is `@update:search-term="searchCities"` on `<FormKit>`. To show the current value's label before any search, start `options` with that item.

### nuxtUIListbox

**Accepted props:** `options`, `as`, `color`, `size`, `by`, `orientation`, `selectionBehavior`, `disabled`, `defaultValue`, `multiple`, `valueKey`, `labelKey`, `descriptionKey`, `loading`, `loadingIcon`, `filter`, `filterFields`, `ignoreFilter`, `selectedIcon`, `virtualize`, `highlight`, `highlightOnHover`, `autofocus`, `autofocusDelay`, `searchTerm`, `name`, `ui`, `displayMode`, `transferLeftHeaderText`, `transferRightHeaderText`, `transferAll`, `transferHeaderClass`, `transferSortIcons`, `transferItemDraggable`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Listbox for single/multiple selection with filtering, plus a two-pane "transfer" mode for moving items between an available and a selected list.

📖 Nuxt UI reference: [Listbox](https://ui.nuxt.com/components/listbox)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIListbox',
    name: 'skills',
    label: 'Skills',
    multiple: true,
    options: ['TypeScript', 'Vue', 'Nuxt', 'FormKit', 'TailwindCSS']
  }
]
```

**Key Props:**
- `options` - Array of strings or `{ label, value, description, icon, avatar, chip, disabled }` objects (or nested arrays of these for grouped/labeled sections)
  With strings the field stores the picked string; with objects it stores the whole item unless `valueKey` is set (transfer mode always stores the moved items)
- `multiple` - Allow selecting more than one item
- `filter` - Show a search input to filter items (`true`, or an object of `UInput` props)
- `by` / `valueKey` - Key or comparator used to match the selected value against `options`
- `color` - Component color

**With Transfer Mode:**

Set `displayMode: 'transfer'` to render a two-pane UI instead: an "available" list on the left and a "selected" list on the right, with `v-model` bound to the array of items on the right.

```typescript
const schema = [
  {
    $formkit: 'nuxtUIListbox',
    name: 'teamMembers',
    label: 'Project Team',
    displayMode: 'transfer',
    options: employees,
    filter: true,
    transferLeftHeaderText: 'Available',
    transferRightHeaderText: 'Selected',
    transferAll: true,
    transferSortIcons: true,
    transferItemDraggable: true
  }
]
```

Items can be moved between the two panes either with the arrow buttons or by dragging — in **either direction** — and reordered within the "selected" pane by dragging or with the optional up/down icons. A precise insertion-line indicator (not a whole-row highlight) shows exactly where a dragged item will land.

**Transfer Mode Props:**
- `displayMode` - `'single'` (default) or `'transfer'`
- `transferLeftHeaderText` / `transferRightHeaderText` - Optional header labels above each pane
- `transferHeaderClass` - CSS classes applied to both header labels (defaults to `'text-sm font-medium text-highlighted'`)
- `transferAll` - Show "transfer all" / "remove all" buttons (the double-chevron buttons) in addition to the single-item transfer buttons
- `transferSortIcons` - Show up/down chevron buttons on each item in the "selected" pane for reordering without dragging (off by default)
- `transferItemDraggable` - Make the whole row draggable, not just its grip handle (off by default — the grip handle is always draggable)

::: tip
All the single-mode props above (`options`, `multiple`, `filter`, `by`/`valueKey`, `orientation`, `virtualize`, etc.) are also forwarded to both panes in transfer mode, except `color` (single-select mode only) and `valueKey`, which transfer mode uses only to match items between the panes (the field always stores the moved items, never keys).
:::

### nuxtUIInputMenu

**Accepted props:** `options`, `inputType`, `placeholder`, `color`, `variant`, `size`, `autofocus`, `autofocusDelay`, `trailingIcon`, `selectedIcon`, `deleteIcon`, `clear`, `clearIcon`, `arrow`, `portal`, `virtualize`, `content`, `mode`, `by`, `open`, `valueKey`, `labelKey`, `descriptionKey`, `multiple`, `highlight`, `fixed`, `createItem`, `filterFields`, `ignoreFilter`, `defaultOpen`, `resetSearchTermOnBlur`, `resetSearchTermOnSelect`, `resetModelValueOnClear`, `highlightOnHover`, `openOnClick`, `openOnFocus`, `icon`, `leading`, `leadingIcon`, `trailing`, `loading`, `loadingIcon`, `list`, `autocomplete`, `searchTerm`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Dropdown menu with searchable options.

📖 Nuxt UI reference: [InputMenu](https://ui.nuxt.com/components/input-menu)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputMenu',
    name: 'framework',
    label: 'Framework',
    options: ['Nuxt', 'Next.js', 'SvelteKit', 'Remix', 'Astro'],
    placeholder: 'Search frameworks...'
  }
]
```

**Key Props:**
- `mode` - `'combobox'` (default) or `'autocomplete'`
- `content` - Positioning/behavior config for the dropdown content
- `by` - Key or comparator used to match the selected value
- `open` - Controlled open state of the menu

### nuxtUITree

**Accepted props:** `color`, `size`, `disabled`, `multiple`, `nested`, `virtualize`, `labelKey`, `trailingIcon`, `expandedIcon`, `collapsedIcon`, `expanded`, `defaultExpanded`, `selectionBehavior`, `propagateSelect`, `bubbleSelect`, `ui`, `options`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Hierarchical selection input for nested data — categories, org charts, file trees, permission trees.

📖 Nuxt UI reference: [Tree](https://ui.nuxt.com/components/tree)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUITree',
    name: 'category',
    label: 'Category',
    options: [
      {
        label: 'Electronics',
        icon: 'i-lucide-cpu',
        defaultExpanded: true,
        children: [
          { label: 'Laptops' },
          { label: 'Phones' },
        ],
      },
      {
        label: 'Clothing',
        icon: 'i-lucide-shirt',
        children: [
          { label: 'Men' },
          { label: 'Women' },
        ],
      },
    ],
  },
]
```

::: info
The field's value is the **selected item only** — whatever shape you gave that item in `options` (e.g. `{ label: 'Laptops' }` above). Expanding/collapsing nodes is separate, uncontrolled UI state that never becomes part of the field's value, the same way `FUSelectMenu`'s `open`/`defaultOpen` are plain display props rather than part of `modelValue`. Selecting a node and toggling its expanded state are also independent interactions — clicking a row does both at once, but keyboard `ArrowLeft`/`ArrowRight` toggles expand without changing the selection.
:::

**Key Props:**
- `options` - Array of `{ label, icon, children, defaultExpanded, disabled, ... }` objects; `children` nests recursively to any depth
- `multiple` - Allow selecting more than one item (the value becomes an array)
- `labelKey` - Key used to read each item's label (defaults to `'label'`)
- `nested` - Render children inside their parent (`true`, default) vs. a flattened single-level list
- `virtualize` - Enable virtualization for large trees (`true`, or `{ overscan, estimateSize }`)
- `expandedIcon` / `collapsedIcon` / `trailingIcon` - Icons shown next to expandable parent nodes
- `selectionBehavior` - `'toggle'` or `'replace'` selection behavior

## Boolean Inputs

### nuxtUICheckbox

**Accepted props:** `label`, `description`, `color`, `variant`, `size`, `indicator`, `icon`, `indeterminateIcon`, `trueValue`, `falseValue`, `autofocus`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Single checkbox with label and description.

📖 Nuxt UI reference: [Checkbox](https://ui.nuxt.com/components/checkbox)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUICheckbox',
    name: 'terms',
    label: 'I agree to the terms and conditions',
    description: 'You must accept to continue',
    validation: 'accepted'
  }
]
```

**Key Props:**
- `trueValue` / `falseValue` - Custom values emitted for the checked / unchecked states

### nuxtUICheckboxGroup

**Accepted props:** `options`, `legend`, `valueKey`, `labelKey`, `descriptionKey`, `size`, `variant`, `orientation`, `loop`, `name`, `color`, `indicator`, `icon`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Multiple checkbox selection.

📖 Nuxt UI reference: [CheckboxGroup](https://ui.nuxt.com/components/checkbox-group)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUICheckboxGroup',
    name: 'interests',
    label: 'Interests',
    options: [
      { label: 'Technology', value: 'tech', description: 'Software and hardware' },
      { label: 'Design', value: 'design', description: 'UI/UX and graphics' },
      { label: 'Business', value: 'business', description: 'Strategy and growth' }
    ]
  }
]
```

**Key Props:**
- `name` - Shared form control name for the group

### nuxtUIRadioGroup

**Accepted props:** `options`, `legend`, `valueKey`, `labelKey`, `descriptionKey`, `size`, `variant`, `orientation`, `loop`, `name`, `color`, `indicator`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Radio button group for single selection.

📖 Nuxt UI reference: [RadioGroup](https://ui.nuxt.com/components/radio-group)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIRadioGroup',
    name: 'plan',
    label: 'Select Plan',
    options: [
      { 
        label: 'Free', 
        value: 'free', 
        description: 'Basic features for getting started' 
      },
      { 
        label: 'Pro', 
        value: 'pro', 
        description: 'Advanced features for professionals' 
      },
      { 
        label: 'Enterprise', 
        value: 'enterprise', 
        description: 'Full features with dedicated support' 
      }
    ],
    validation: 'required'
  }
]
```

### nuxtUISwitch

**Accepted props:** `color`, `size`, `loading`, `loadingIcon`, `checkedIcon`, `uncheckedIcon`, `label`, `description`, `defaultValue`, `trueValue`, `falseValue`, `autofocus`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Toggle switch for boolean values.

📖 Nuxt UI reference: [Switch](https://ui.nuxt.com/components/switch)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUISwitch',
    name: 'newsletter',
    label: 'Subscribe to newsletter',
    help: 'Get product updates and announcements'
  }
]
```

**Key Props:**
- `trueValue` / `falseValue` - Custom values emitted for the on / off states

### nuxtUIToggle

**Accepted props:** `toggleLabel`, `icon`, `leadingIcon`, `trailingIcon`, `color`, `variant`, `activeColor`, `activeVariant`, `size`, `square`, `block`, `defaultValue`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

A button that is pressed on or off, holding a boolean value. Requires `@nuxt/ui` 4.13+.

📖 Nuxt UI reference: [Toggle](https://ui.nuxt.com/docs/components/toggle)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIToggle',
    name: 'bold',
    label: 'Bold',
    icon: 'i-lucide-bold'
  },
  {
    $formkit: 'nuxtUIToggle',
    name: 'newsletter',
    label: 'Newsletter',
    toggleLabel: 'Subscribe',
    activeColor: 'success'
  }
]
```

**Key Props:**
- `toggleLabel` - Text inside the button. FormKit's `label` stays the field label above it
- `icon` / `leadingIcon` / `trailingIcon` - Button icons
- `color` / `variant` - Unpressed look (Nuxt UI defaults: `neutral` / `ghost`)
- `activeColor` / `activeVariant` - Pressed look (Nuxt UI defaults: `primary` / `soft`)

### nuxtUIToggleGroup

**Accepted props:** `options`, `multiple`, `valueKey`, `labelKey`, `orientation`, `attached`, `loop`, `rovingFocus`, `color`, `variant`, `activeColor`, `activeVariant`, `size`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

A bar of toggle buttons holding one value, or an array of values with `multiple`. Requires `@nuxt/ui` 4.13+.

📖 Nuxt UI reference: [ToggleGroup](https://ui.nuxt.com/docs/components/toggle-group)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIToggleGroup',
    name: 'align',
    label: 'Alignment',
    options: [
      { label: 'Left', value: 'left', icon: 'i-lucide-align-left' },
      { label: 'Center', value: 'center', icon: 'i-lucide-align-center' },
      { label: 'Right', value: 'right', icon: 'i-lucide-align-right' }
    ],
    validation: 'required'
  },
  {
    $formkit: 'nuxtUIToggleGroup',
    name: 'formatting',
    label: 'Formatting',
    multiple: true,
    options: [
      { value: 'bold', icon: 'i-lucide-bold', 'aria-label': 'Bold' },
      { value: 'italic', icon: 'i-lucide-italic', 'aria-label': 'Italic' }
    ]
  }
]
```

**Key Props:**
- `options` - Objects (`label`, `value`, `icon`, `disabled`, any Button prop) or primitives (`['S', 'M', 'L']` become `{ label, value }`)
- `multiple` - Several items can be pressed; the value is an array (maps to Nuxt UI's `type="multiple"`)
- `orientation` - `horizontal` (default) or `vertical`
- `attached` - Join the buttons into one bar
- `activeColor` / `activeVariant` - Pressed look

**Blur/validation behavior:** like `nuxtUIRadioGroup`, the field counts as blurred once focus leaves the whole group, not when it moves between its own buttons.

## Specialized Inputs

### nuxtUIInputDate

**Accepted props:** `defaultValue`, `color`, `variant`, `size`, `highlight`, `fixed`, `autofocus`, `autofocusDelay`, `range`, `separatorIcon`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `placeholder`, `defaultPlaceholder`, `hourCycle`, `step`, `granularity`, `hideTimeZone`, `maxValue`, `minValue`, `isDateUnavailable`, `ui`, `valueType`, `timeZone`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Date and time picker with range support.

📖 Nuxt UI reference: [InputDate](https://ui.nuxt.com/components/input-date)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputDate',
    name: 'eventDate',
    label: 'Event Date',
    granularity: 'day',
    validation: 'required'
  }
]
```

**With Time:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputDate',
    name: 'appointment',
    label: 'Appointment',
    granularity: 'minute'
  }
]
```

**Working with JS `Date` or ISO strings:**

By default the form value is a native `@internationalized/date` `CalendarDate` / `CalendarDateTime` / `ZonedDateTime` — the type `UInputDate` itself uses. If your form data instead holds a JS `Date` or an ISO 8601 string, set `valueType` to convert at the boundary in both directions. `defaultValue`, `placeholder`, `defaultPlaceholder`, `minValue` and `maxValue` accept the same types and are converted the same way.

FormKit copies some values in a way that drops the class (`<FormKit :value>`, the rows of a repeater, `reset()`); the date and time inputs turn such a copy back into the `CalendarDate`/`CalendarDateTime`/`ZonedDateTime`/`Time` it was, so a date in a repeater row's starting value shows up and stays a date.

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputDate',
    name: 'eventDate',
    label: 'Event Date',
    valueType: 'date', // 'calendar' (default) | 'date' | 'iso'
    defaultValue: new Date(2026, 6, 5)
  },
  {
    $formkit: 'nuxtUIInputDate',
    name: 'isoDate',
    label: 'ISO Date',
    valueType: 'iso',
    defaultValue: '2026-07-05'
  }
]
```

**Key Props:**
- `valueType` - `'calendar'` (default), `'date'`, or `'iso'` — the shape of the value read from and written to the form
- `timeZone` - Timezone used when converting to/from `'date'`/`'iso'`; defaults to the local timezone

### nuxtUIInputTime

**Accepted props:** `color`, `variant`, `size`, `highlight`, `fixed`, `autofocus`, `autofocusDelay`, `defaultValue`, `placeholder`, `defaultPlaceholder`, `hourCycle`, `step`, `stepSnapping`, `granularity`, `hideTimeZone`, `maxValue`, `minValue`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Time picker with 12/24-hour format.

📖 Nuxt UI reference: [InputTime](https://ui.nuxt.com/components/input-time)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputTime',
    name: 'meetingTime',
    label: 'Meeting Time',
    placeholder: 'Select time'
  }
]
```

### nuxtUIColorPicker

**Accepted props:** `size`, `format`, `throttle`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Color selection with multiple format support (`hex`, `rgb`, `hsl`, `cmyk`, `lab`).

📖 Nuxt UI reference: [ColorPicker](https://ui.nuxt.com/components/color-picker)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIColorPicker',
    name: 'themeColor',
    label: 'Theme Color',
    format: 'hex'
  }
]
```

::: info Blur/validation behavior
`UColorPicker` is pointer-only - nothing inside it is focusable - so there is no real blur. Instead, the end of a pointer interaction on the picker (releasing the mouse after picking a color) counts as the field being touched, and FormKit's default `validationVisibility: 'blur'` reveals validation messages at that moment. Keyboard users can't operate the picker at all (a Nuxt UI limitation).
:::

### nuxtUIInputTags

**Accepted props:** `placeholder`, `maxLength`, `color`, `variant`, `size`, `autofocus`, `autofocusDelay`, `deleteIcon`, `highlight`, `fixed`, `addOnPaste`, `addOnTab`, `addOnBlur`, `duplicate`, `delimiter`, `max`, `convertValue`, `displayValue`, `icon`, `avatar`, `leading`, `leadingIcon`, `trailing`, `trailingIcon`, `loading`, `loadingIcon`, `list`, `autocomplete`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Tag input component with a custom delimiter.

📖 Nuxt UI reference: [InputTags](https://ui.nuxt.com/components/input-tags)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputTags',
    name: 'tags',
    label: 'Tags',
    placeholder: 'Add tags...',
    delimiter: ',',
    help: 'Press comma to add a tag'
  }
]
```

**Key Props:**
- `delimiter` - Character or `RegExp` used to split tags (e.g. `','`)
- `convertValue` - `(value: string) => string` that maps each typed tag before it is added (trim, lowercase, strip a prefix, ...). Required when the tags are objects rather than strings.
- `displayValue` - `(value) => string` that sets the label shown for a tag

A function cannot be written in a JSON schema, so pass it as a prop on the component, or reference one from the schema data with `$`:

```vue
<FormKit
  type="nuxtUIInputTags"
  name="tags"
  :convert-value="(value: string) => value.trim().toLowerCase()"
/>
```

```typescript
const data = { normalize: (value: string) => value.trim().toLowerCase() }
const schema = [
  { $formkit: 'nuxtUIInputTags', name: 'tags', convertValue: '$normalize' },
]
// <FormKitSchema :schema="schema" :data="data" />
```

### nuxtUIPinInput

**Accepted props:** `color`, `variant`, `size`, `length`, `autofocus`, `autofocusDelay`, `highlight`, `fixed`, `defaultValue`, `mask`, `otp`, `separator`, `pinType`, `placeholder`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

PIN/OTP entry component.

📖 Nuxt UI reference: [PinInput](https://ui.nuxt.com/components/pin-input)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIPinInput',
    name: 'pin',
    label: 'Enter PIN',
    length: 6,
    pinType: 'number',
    validation: 'required|length:6'
  }
]
```

**Key Props:**
- `pinType` - `'text'` (default) or `'number'`
- `separator` - Insert a separator between inputs (index or list of indexes)

### nuxtUIInputRating

**Accepted props:** `color`, `size`, `orientation`, `icon`, `emptyIcon`, `readonly`, `clearable`, `hoverable`, `length`, `step`, `defaultValue`, `name`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Star-based rating input for numeric values.

📖 Nuxt UI reference: [InputRating](https://ui.nuxt.com/components/input-rating)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIInputRating',
    name: 'satisfaction',
    label: 'Satisfaction',
    length: 5,
    validation: 'required'
  }
]
```

**Key Props:**
- `length` - Number of rating items to render (default `5`)
- `step` - Granularity of each rating item (`1`, `0.5`, `0.25`, or `0.1`)
- `icon` / `emptyIcon` - Custom icons for filled/empty states
- `clearable` - Clicking the current value resets it to `0`
- `hoverable` - Preview the value under the pointer on hover
- `readonly` - Non-interactive display mode

### nuxtUISlider

**Accepted props:** `color`, `size`, `orientation`, `tooltip`, `defaultValue`, `name`, `inverted`, `min`, `max`, `step`, `minStepsBetweenThumbs`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Range slider for numeric values.

📖 Nuxt UI reference: [Slider](https://ui.nuxt.com/components/slider)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUISlider',
    name: 'volume',
    label: 'Volume',
    min: 0,
    max: 100,
    step: 1
  }
]
```

::: tip
The slider's thumb is taller than its track and overflows it, so it touches the label above and the help text below. Give the track vertical room with CSS: `.formkit-outer[data-type='nuxtUISlider'] .formkit-inner { padding-block: 0.5rem; }`.
:::

### nuxtUICalendar

**Accepted props:** `calendarType`, `range`, `multiple`, `color`, `variant`, `size`, `weekNumbers`, `monthControls`, `yearControls`, `viewControl`, `defaultValue`, `minValue`, `maxValue`, `isDateDisabled`, `isDateUnavailable`, `ui`, `valueType`, `timeZone`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Bare date-grid picker with day, month, and year views, supporting range and multiple selection.

📖 Nuxt UI reference: [Calendar](https://ui.nuxt.com/components/calendar)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUICalendar',
    name: 'appointmentDate',
    label: 'Appointment Date',
    validation: 'required'
  }
]
```

**With Range:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUICalendar',
    name: 'vacationRange',
    label: 'Vacation Dates',
    range: true
  }
]
```

**Working with JS `Date` or ISO strings:**

By default the form value is a native `@internationalized/date` `DateValue` (or `{ start, end }` / an array of those for range/multiple mode) — the type `UCalendar` itself uses. Set `valueType` to convert to/from a JS `Date` or an ISO 8601 string at the boundary, in both directions. Works the same for single, range, and multiple selection.

```typescript
const schema = [
  {
    $formkit: 'nuxtUICalendar',
    name: 'appointmentDate',
    label: 'Appointment Date',
    valueType: 'date', // 'calendar' (default) | 'date' | 'iso'
    defaultValue: new Date(2026, 6, 5)
  }
]
```

**Key Props:**
- `calendarType` - `'date'` (default), `'month'`, or `'year'` picker view
- `range` - Enable selecting a start/end date range
- `multiple` - Enable selecting multiple individual dates
- `color` - Theme color for the selected date(s)
- `size` - `'xs' | 'sm' | 'md' | 'lg' | 'xl'` - controls cell/font size, not the overall footprint
- `valueType` - `'calendar'` (default), `'date'`, or `'iso'` — the shape of the value read from and written to the form
- `timeZone` - Timezone used when converting to/from `'date'`/`'iso'`; defaults to the local timezone

::: tip
The calendar grid fills its container by default (matching Nuxt UI's own `UCalendar`). Add a width class via `class` on the schema entry (e.g. `class: 'w-1/2'`) to control how much space it takes up.
:::

### nuxtUIFileUpload

**Accepted props:** `highlight`, `multiple`, `accept`, `icon`, `label`, `description`, `color`, `variant`, `size`, `layout`, `position`, `dropzone`, `interactive`, `required`, `reset`, `fileIcon`, `fileImage`, `fileDelete`, `fileDeleteIcon`, `preview`, `name`, `ui`, `upload`, `uploadDone`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Drag/drop and click-to-browse file input with previews.

📖 Nuxt UI reference: [FileUpload](https://ui.nuxt.com/components/file-upload)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIFileUpload',
    name: 'attachment',
    label: 'Attachment',
    accept: 'image/*',
    validation: 'required'
  }
]
```

**With Multiple Files:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIFileUpload',
    name: 'documents',
    label: 'Documents',
    multiple: true,
    layout: 'grid'
  }
]
```

**Key Props:**
- `multiple` - Allow selecting more than one file
- `accept` - Comma-separated MIME types or extensions (e.g. `'image/png,.pdf'`)
- `layout` - `'list'` (default) or `'grid'` — only applies when `variant` is `'area'`
- `position` - `'outside'` (default) or `'inside'` — file list position relative to the dropzone
- `variant` - `'area'` (default) or `'button'` — `'button'` only works when `multiple` is `false`
- `upload` - Uploader `(file, { onProgress, signal }) => Promise`. Files upload as soon as they are picked, with a progress bar per file; submit waits for running uploads and a failed upload blocks it. Removing a file aborts its upload.
- `uploadDone` - `(file, result) => void`, called with the server response per file

**Upload with progress and size validation:**

```typescript
import { createXhrUploader } from '@sfxcode/nuxt-ui-formkit/utils'

const schema = [
  {
    $formkit: 'nuxtUIFileUpload',
    name: 'documents',
    multiple: true,
    upload: createXhrUploader('/api/upload'),
    validation: 'maxFileSize:5MB|maxFiles:3',
  },
]
```

Validation rules (registered by the module, or by `createNuxtUiFormkitConfig()` with `autoRegister: false`): `maxFileSize:5MB`, `minFileSize:10kb`, `maxFiles:3`. Sizes take bytes or a `b|kb|mb|gb` suffix.

An invalid limit (`maxFileSize:5M`, `maxFileSize:1,5MB`, `maxFiles:abc`) does not disable the rule: it rejects every file and logs one warning naming the rule. Messages exist in English, German and French. To add your own language or change a text, put `messages` in your `formkit.config.ts`; they are merged per locale over the module's:

```typescript [formkit.config.ts]
export default {
  messages: { en: { validation: { maxFileSize: 'Too big.' } } },
}
```

(With `autoRegister: false`, pass them to `createNuxtUiFormkitConfig({ messages })` instead.)

`fileRules` and `fileRuleMessages` are exported from `@sfxcode/nuxt-ui-formkit/utils`; see [Utilities](/api/utilities#file-rules).

### nuxtUIEditor

**Accepted props:** `contentType`, `starterKit`, `placeholder`, `markdown`, `image`, `mention`, `editorHandlers`, `extensions`, `autofocus`, `toolbar`, `toolbarItems`, `bubbleToolbar`, `bubbleToolbarItems`, `dragHandle`, `suggestionMenu`, `suggestionMenuItems`, `mentionItems`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Tiptap-based rich text editor with a built-in formatting toolbar.

📖 Nuxt UI reference: [Editor](https://ui.nuxt.com/components/editor)

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIEditor',
    name: 'body',
    label: 'Post Body',
    contentType: 'html',
    validation: 'required'
  }
]
```

**With Markdown:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIEditor',
    name: 'notes',
    label: 'Notes',
    contentType: 'markdown'
  }
]
```

**With Custom Toolbar Items:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIEditor',
    name: 'summary',
    label: 'Summary',
    toolbarItems: [
      [{ kind: 'undo', icon: 'i-lucide-undo' }, { kind: 'redo', icon: 'i-lucide-redo' }],
      [{ kind: 'mark', mark: 'bold', icon: 'i-lucide-bold' }, { kind: 'mark', mark: 'italic', icon: 'i-lucide-italic' }]
    ]
  }
]
```

**Key Props:**
- `contentType` - `'html'`, `'markdown'`, or `'json'` — auto-inferred from the value when unset
- `placeholder` - Placeholder text shown in empty paragraphs, or an object with a `mode: 'firstLine' | 'everyLine'`
- `markdown` - Options for markdown parsing/serialization
- `image` - Enable/configure the image extension (`false` to disable)
- `mention` - Enable/configure the mention extension (`false` to disable)
- `extensions` - Array of additional Tiptap extensions (e.g. `Underline`, `Emoji`) to register alongside the defaults
- `toolbar` - Set to `false` to hide the built-in formatting toolbar entirely
- `toolbarItems` - Override the default toolbar item groups (undo/redo, headings, marks, lists/blocks) — see [Nuxt UI's `EditorToolbarItem`](https://ui.nuxt.com/components/editor#toolbar) for the full `kind` list
- `editorHandlers` - Custom handler overrides for toolbar item behavior (renamed from Nuxt UI's `handlers` prop to avoid colliding with FormKit's own `context.handlers`)

::: warning
Unlike every other input, `nuxtUIEditor` has no `color`, `variant`, `size`, or `disabled` prop — it's a Tiptap options wrapper, not a themed Nuxt UI form control. FormKit's disabled state is mapped to Tiptap's `editable` option instead (the editor becomes read-only rather than visually "disabled").
:::

## Complete Form Example

Here's a comprehensive example using multiple input types:

```vue
<template>
  <FUDataEdit
    :data="profileData"
    :schema="profileSchema"
    @data-saved="saveProfile"
  />
</template>

<script setup lang="ts">
const profileData = ref({
  name: '',
  email: '',
  phone: '',
  bio: '',
  age: 25,
  country: '',
  role: '',
  skills: [],
  plan: 'free',
  notifications: true,
  newsletter: false
})

const profileSchema = [
  {
    $el: 'h3',
    children: 'Personal Information',
    attrs: { class: 'text-xl font-bold mb-4' }
  },
  {
    $formkit: 'nuxtUIInput',
    name: 'name',
    label: 'Full Name',
    validation: 'required'
  },
  {
    $formkit: 'nuxtUIInput',
    name: 'email',
    inputType: 'email',
    label: 'Email',
    validation: 'required|email'
  },
  {
    $formkit: 'nuxtUIInput',
    name: 'phone',
    inputType: 'tel',
    label: 'Phone'
  },
  {
    $formkit: 'nuxtUITextarea',
    name: 'bio',
    label: 'Bio',
    rows: 3
  },
  {
    $el: 'h3',
    children: 'Additional Details',
    attrs: { class: 'text-xl font-bold mt-6 mb-4' }
  },
  {
    $formkit: 'nuxtUIInputNumber',
    name: 'age',
    label: 'Age',
    min: 13,
    max: 120
  },
  {
    $formkit: 'nuxtUISelect',
    name: 'country',
    label: 'Country',
    options: ['USA', 'UK', 'Canada', 'Australia']
  },
  {
    $formkit: 'nuxtUISelectMenu',
    name: 'skills',
    label: 'Skills',
    multiple: true,
    options: ['Vue', 'Nuxt', 'TypeScript', 'FormKit']
  },
  {
    $formkit: 'nuxtUIRadioGroup',
    name: 'plan',
    label: 'Plan',
    options: [
      { label: 'Free', value: 'free' },
      { label: 'Pro', value: 'pro' }
    ]
  },
  {
    $el: 'h3',
    children: 'Preferences',
    attrs: { class: 'text-xl font-bold mt-6 mb-4' }
  },
  {
    $formkit: 'nuxtUISwitch',
    name: 'notifications',
    label: 'Enable notifications'
  },
  {
    $formkit: 'nuxtUICheckbox',
    name: 'newsletter',
    label: 'Subscribe to newsletter'
  }
]

const saveProfile = async (data: any) => {
  await $fetch('/api/profile', { method: 'PUT', body: data })
}
</script>
```

## Template Usage (Alternative)

While schemas are recommended, template-based usage is also supported:

```vue
<FormKit
  type="nuxtUIInput"
  name="email"
  label="Email"
  input-type="email"
  validation="required|email"
/>
```

::: info Recommendation
Use schemas for better maintainability and type safety. Use templates only for simple forms or when you need fine-grained layout control.
:::

## Common Props

Every input supports FormKit's own fields:

- `name` (required) - Field name for form data
- `label` - Field label text
- `help` - Help text below field
- `validation` - Validation rules
- `disabled` - Disable the input

Props like `placeholder` and `size` are forwarded to the wrapped Nuxt UI component, so they only apply where that component has them (a checkbox or switch has no placeholder). Check each component's section above.

## Next Steps

### 👁️ Output Components
Display-only components with schemas  
[View Output Components →](/components/outputs)

### 🔄 Repeater
Dynamic repeatable sections in schemas  
[Learn About Repeaters →](/components/repeater)

### 💡 Examples
Real-world schema-based forms  
[Browse Examples →](/examples/)


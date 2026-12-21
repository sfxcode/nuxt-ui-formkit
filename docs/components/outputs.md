---
title: Output Components
description: Display-only components for rendering read-only data with custom formatting - fully integrated with schemas.
---

## Overview

Output components render data in read-only mode with beautiful formatting. Perfect for dashboards, profile pages, and data visualization - all fully integrated with schemas.

::: info
**Schema-First:** Output components work seamlessly with `FUDataView` for creating display-only forms from schemas.
:::

## Text Outputs

### nuxtUIOutputEditor

**Accepted props:** `contentType`, `markdownOptions`, `markdownPlugins`, `markdownComponents`, `sanitizeOptions`, `jsonIndent`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Read-only counterpart of `nuxtUIEditor`. Renders the editor's stored value by `contentType`:

- `markdown` (default): rendered with [Comark](https://comark.dev) (`@comark/vue`)
- `html`: sanitized with DOMPurify (`sanitizeOptions` overrides its config), then rendered in a read-only editor. On the server it renders empty and fills in on the client
- `json`: pretty-printed in a `<pre>` (use `jsonIndent` to change the 2-space indent)

```typescript
const schema = [
  { $formkit: 'nuxtUIOutputEditor', name: 'body', label: 'Body', contentType: 'markdown' }
]
```

For markdown, `markdownOptions`, `markdownPlugins` and `markdownComponents` are passed to Comark.

### nuxtUIOutputText

**Accepted props:** `convertValue`, `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `outputType`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display text with style customization and icons.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputText',
    name: 'userName',
    label: 'Username',
    leadingIcon: 'i-lucide-user',
    color: 'primary',
    size: 'lg'
  }
]
```

**Complete Example:**

```vue
<template>
  <FUDataView :data="userData" :schema="displaySchema" />
</template>

<script setup lang="ts">
const userData = ref({
  userName: 'johndoe',
  fullName: 'John Doe'
})

const displaySchema = [
  {
    $formkit: 'nuxtUIOutputText',
    name: 'userName',
    label: 'Username',
    leadingIcon: 'i-lucide-user'
  },
  {
    $formkit: 'nuxtUIOutputText',
    name: 'fullName',
    label: 'Full Name',
    leadingIcon: 'i-lucide-id-card',
    size: 'lg'
  }
]
</script>
```

**Key Props:**
- `leadingIcon` - Icon before text
- `trailingIcon` - Icon after text
- `color` - Text color
- `size` - Text size
- `outputType` - How the value is rendered (see below)

**`outputType` values:**

| Value | Description |
| --- | --- |
| `text` (default) | Render the raw value as plain text |
| `email` | Render as a `mailto:` link |
| `url` | Render as an external link (opens in a new tab) |
| `tel` | Render as a `tel:` link |
| `color` | Render the value as a hex color swatch |
| `duration` | Format the value as a human-readable duration (e.g. `1h 30m`) |
| `i18n` | Translate the value using it as the i18n message key |

**i18n Example:**

The `i18n` type uses the field value as the translation key via `vue-i18n`'s `useI18n()`. With a value of `status.active` and a matching message, it renders the translated text; when no i18n instance is active it falls back to the raw value.

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputText',
    name: 'status',
    label: 'Status',
    outputType: 'i18n' // value "status.active" → "Active"
  }
]
```

> Requires `vue-i18n` (or `@nuxtjs/i18n`) to be installed and configured in your app. It is an optional peer dependency — without it, the value is shown unchanged.

**Converting the shown value (`convertValue`):**

`convertValue: (value: string) => string` maps the stored value to the text that is shown, without changing the form value. It runs first, so `outputType` (`duration`, `i18n`, links, `color`) works on the converted text. It is not called for an empty value. If it throws, the unconverted value is shown and the error is logged.

A function cannot be written in a JSON schema: pass it as a prop (`:convert-value="fn"`), or give the schema data and refer to it with `$`:

```typescript
const data = { initials: (name: string) => name.split(' ').map(part => part[0]).join('') }
const schema = [
  { $formkit: 'nuxtUIOutputText', name: 'name', label: 'Initials', convertValue: '$initials' }
]
// <FormKitSchema :schema="schema" :data="data" />
```

### nuxtUIOutputLink

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `target`, `rel`, `underline`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display URLs with automatic link generation.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputLink',
    name: 'website',
    label: 'Website',
    leadingIcon: 'i-lucide-link',
    target: '_blank'
  },
  {
    $formkit: 'nuxtUIOutputLink',
    name: 'email',
    label: 'Email',
    leadingIcon: 'i-lucide-mail',
    target: '_blank'
  }
]
```

**Key Props:**
- `target` - Link target (_blank, _self)
- `external` - Mark as external link
- `leadingIcon` - Icon before link

## Formatted Outputs

### nuxtUIOutputNumber

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `locale`, `formatOptions`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display numbers with advanced formatting (currency, percentage, decimal).

**Schema Example:**

```typescript
const schema = [
  // Currency
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'price',
    label: 'Price',
    formatOptions: {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }
  },
  
  // Percentage
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'growth',
    label: 'Growth Rate',
    formatOptions: {
      style: 'percent',
      minimumFractionDigits: 1
    }
  },
  
  // Decimal
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'rating',
    label: 'Rating',
    formatOptions: {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2
    }
  }
]
```

**Complete Dashboard Example:**

```vue
<template>
  <FUDataView :data="metrics" :schema="metricsSchema" />
</template>

<script setup lang="ts">
const metrics = ref({
  revenue: 125430.50,
  profit: 42150.25,
  growth: 0.234,
  conversionRate: 0.0453,
  customers: 1250
})

const metricsSchema = [
  {
    $el: 'h3',
    children: 'Financial Metrics',
    attrs: { class: 'text-xl font-bold mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'revenue',
    label: 'Total Revenue',
    formatOptions: {
      style: 'currency',
      currency: 'USD'
    }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'profit',
    label: 'Net Profit',
    formatOptions: {
      style: 'currency',
      currency: 'USD'
    }
  },
  {
    $el: 'h3',
    children: 'Performance Metrics',
    attrs: { class: 'text-xl font-bold mt-6 mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'growth',
    label: 'Growth Rate',
    formatOptions: {
      style: 'percent',
      minimumFractionDigits: 1
    }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'conversionRate',
    label: 'Conversion Rate',
    formatOptions: {
      style: 'percent',
      minimumFractionDigits: 2
    }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'customers',
    label: 'Total Customers',
    formatOptions: {
      useGrouping: true
    }
  }
]
</script>
```

### nuxtUIOutputProgress

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `max`, `status`, `orientation`, `animation`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display a numeric value as a progress bar.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputProgress',
    name: 'storageUsed',
    label: 'Storage Used',
    max: 100,
    status: true,
    color: 'primary'
  },
  {
    $formkit: 'nuxtUIOutputProgress',
    name: 'quotaUsed',
    label: 'Quota',
    max: 500,
    status: true,
    color: 'warning'
  }
]
```

**Notes:**
- The field's value is the current progress amount, not a percentage - it's read against `max` (defaults to `100`).
- `status: true` overlays the computed percentage as text; omit it for a bare bar.
- `orientation: 'vertical'` renders a vertical bar instead of the default horizontal one.

### nuxtUIOutputProgressGroup

**Accepted props:** `max`, `status`, `color`, `size`, `orientation`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display several values as one segmented bar (Nuxt UI's `ProgressGroup`), e.g. a storage or budget breakdown.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputProgressGroup',
    name: 'storage',
    label: 'Storage',
    status: true
  }
]

// value: an array of items ...
const data = {
  storage: [
    { label: 'Documents', value: 30, color: 'primary', icon: 'i-lucide-file-text' },
    { label: 'Images', value: 25, color: 'success' }
  ]
}
// ... or a label-to-value record: { Rent: 40, Food: 25 } (the segments get theme colours in turn)
```

**Notes:**
- Item values are read against `max` (defaults to `100`); `status: true` shows the total and a legend.
- `orientation: 'vertical'` stacks the bar; `ui.progressGroup` is forwarded to `UProgressGroup`.

### nuxtUIOutputRating

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `length`, `emptyIcon`, `orientation`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display a numeric rating as a read-only row of stars.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputRating',
    name: 'reviewScore',
    label: 'Review Score',
    length: 5,
    color: 'warning'
  },
  {
    $formkit: 'nuxtUIOutputRating',
    name: 'satisfaction',
    label: 'Satisfaction',
    length: 10,
    size: 'sm',
    orientation: 'horizontal'
  }
]
```

**Notes:**
- The field's value is the current rating; `length` (default `5`) sets the number of stars, not `max`.
- This component is always read-only - it wraps the same star widget as `nuxtUIInputRating`, but forces Nuxt UI's `readonly` mode so clicking a star never changes the value.
- `icon`/`emptyIcon` customize the filled/empty star glyphs; `color`/`size` follow the same values as every other Output component.

### nuxtUIOutputDate

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `dateStyle`, `timeStyle`, `locale`, `relative`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display dates and times with customizable formatting.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputDate',
    name: 'createdAt',
    label: 'Created',
    dateStyle: 'long' // October 14, 2023
  },
  {
    $formkit: 'nuxtUIOutputDate',
    name: 'updatedAt',
    label: 'Last Updated',
    dateStyle: 'medium',
    timeStyle: 'short', // Oct 14, 2023, 3:30 PM
  },
  {
    $formkit: 'nuxtUIOutputDate',
    name: 'lastLogin',
    label: 'Last Login',
    relative: true // "2 hours ago"
  }
]
```

**Format options** (rendered with `NuxtTime`, so they are `Intl.DateTimeFormat` options):
- `dateStyle` - `'full'`, `'long'`, `'medium'` (default) or `'short'`
- `timeStyle` - `'full'`, `'long'`, `'medium'` or `'short'`; omit it to show the date only
- `locale` - a BCP 47 tag such as `'de-DE'`
- `relative: true` - relative time (e.g., "2 hours ago")

### nuxtUIOutputBoolean

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `trueValue`, `falseValue`, `trueIcon`, `trueIconTooltip`, `falseIcon`, `falseIconTooltip`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display boolean values with custom text and icons.

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputBoolean',
    name: 'isActive',
    label: 'Status',
    trueValue: 'Active',
    falseValue: 'Inactive',
    trueIcon: 'i-lucide-check-circle',
    falseIcon: 'i-lucide-x-circle',
    color: 'success'
  },
  {
    $formkit: 'nuxtUIOutputBoolean',
    name: 'isPremium',
    label: 'Account Type',
    trueValue: 'Premium',
    falseValue: 'Free',
    trueIcon: 'i-lucide-star',
    falseIcon: 'i-lucide-user'
  }
]
```

## Collection Outputs

### nuxtUIOutputList

**Accepted props:** `convertValue`, `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `listType`, `separator`, `itemClass`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display arrays/lists with various styles.

**Schema Example:**

```typescript
const schema = [
  // Badge style
  {
    $formkit: 'nuxtUIOutputList',
    name: 'skills',
    label: 'Skills',
    listType: 'badge',
    color: 'primary'
  },
  
  // Bullet list
  {
    $formkit: 'nuxtUIOutputList',
    name: 'features',
    label: 'Features',
    listType: 'ul'
  },
  
  // Numbered list
  {
    $formkit: 'nuxtUIOutputList',
    name: 'steps',
    label: 'Steps',
    listType: 'ol'
  },
  
  // Comma-separated
  {
    $formkit: 'nuxtUIOutputList',
    name: 'categories',
    label: 'Categories',
    listType: 'inline',
    separator: ' • '
  }
]
```

**Complete Example:**

```vue
<template>
  <FUDataView :data="projectData" :schema="projectSchema" />
</template>

<script setup lang="ts">
const projectData = ref({
  technologies: ['Vue', 'Nuxt', 'TypeScript', 'FormKit', 'TailwindCSS'],
  features: ['Authentication', 'Real-time updates', 'Dark mode', 'Mobile responsive'],
  milestones: ['Design phase', 'Development', 'Testing', 'Deployment'],
  tags: ['Open Source', 'SaaS', 'Enterprise']
})

const projectSchema = [
  {
    $formkit: 'nuxtUIOutputList',
    name: 'technologies',
    label: 'Technologies',
    listType: 'badge',
    color: 'blue'
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'features',
    label: 'Key Features',
    listType: 'ul'
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'milestones',
    label: 'Project Milestones',
    listType: 'ol'
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'tags',
    label: 'Tags',
    listType: 'inline',
    separator: ' • '
  }
]
</script>
```

**Converting the shown list (`convertValue`):**

`convertValue: (values: string[]) => string[]` maps the whole list before it is shown: sort, filter, relabel or add counts. It receives a copy, so sorting it does not change the form value. If it throws, or returns something that is not an array, the unconverted list is shown.

```typescript
const data = { sorted: (values: string[]) => values.sort((a, b) => a.localeCompare(b)) }
const schema = [
  { $formkit: 'nuxtUIOutputList', name: 'tags', listType: 'badge', convertValue: '$sorted' }
]
// <FormKitSchema :schema="schema" :data="data" />
```

## Status Outputs

### nuxtUIOutputBadge

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `badgeIcon`, `square`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display a single value as a status badge.

::: tip
Not to be confused with `nuxtUIOutputList`'s `listType: 'badge'` mode just above - that renders an **array** as multiple badges (e.g. a list of tags). `nuxtUIOutputBadge` is for a **single** status value (e.g. `"Active"`, `"Pending"`).
:::

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputBadge',
    name: 'status',
    label: 'Status',
    color: 'success',
    variant: 'subtle'
  },
  {
    $formkit: 'nuxtUIOutputBadge',
    name: 'priority',
    label: 'Priority',
    color: 'error',
    variant: 'solid',
    badgeIcon: 'i-heroicons-exclamation-triangle'
  }
]
```

**Notes:**
- `badgeIcon` renders an icon *inside* the badge pill - distinct from the common `leadingIcon`/`trailingIcon`, which render an external icon beside it.
- `variant` accepts this library's usual `outline | soft | subtle | ghost | none`, but the underlying `UBadge` only supports `outline | soft | subtle | solid` - `ghost` and `none` both map to `soft`.

## Profile Outputs

### nuxtUIOutputUser

**Accepted props:** `size`, `color`, `variant`, `icon`, `iconTooltip`, `leadingIcon`, `leadingIconTooltip`, `trailingIcon`, `trailingIconTooltip`, `leading`, `trailing`, `onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`, `orientation`, `chip`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display a name, description, and avatar together as a profile-style entry.

::: warning
Unlike every other Output component, this field's **value is an object**, not a scalar: `{ name?, description?, avatar? }`. `avatar` mirrors Nuxt UI's own `Avatar` props (`src`, `alt`, `icon`, `text`).
:::

**Schema Example:**

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputUser',
    name: 'author',
    label: 'Author',
    orientation: 'horizontal'
  },
  {
    $formkit: 'nuxtUIOutputUser',
    name: 'assignee',
    label: 'Assigned To',
    chip: true
  }
]

const data = {
  author: {
    name: 'Jane Doe',
    description: 'Senior Engineer',
    avatar: { src: 'https://example.com/jane.png' }
  },
  assignee: {
    name: 'John Smith',
    description: 'Online now',
    avatar: { text: 'JS' }
  }
}
```

**Notes:**
- `avatar.src` shows an image; omit it and `avatar.text`/`avatar.icon` render initials or an icon instead.
- `chip: true` overlays a status indicator (e.g. online/offline) on the avatar, using Nuxt UI's default chip styling; pass a `Chip` props object instead of `true` to customize it.
- `orientation: 'vertical'` stacks the avatar above the name/description instead of side-by-side.

### nuxtUIOutputAvatar

**Accepted props:** `icon`, `alt`, `size`, `chip`, `ui`. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.

Display an image with a text or icon fallback (Nuxt UI's `Avatar`).

**Schema Example:**

```typescript
const schema = [
  { $formkit: 'nuxtUIOutputAvatar', name: 'photo', label: 'Photo', icon: 'i-lucide-user', size: 'lg' }
]

// value: the image URL ...
const data = { photo: 'https://example.com/ada.png' }
// ... or an object: { src?, alt?, text?, icon? } - `text` (e.g. initials) shows when there is no image
```

**Notes:**
- Only image-safe URLs are rendered (`http(s)`, `blob:`, `data:image/...`, relative); anything else is dropped and the fallback shows.
- Props: `icon` (fallback), `alt`, `size` (`3xs` ... `3xl`), `chip`; `ui.avatar` is forwarded to `UAvatar`.

## Complete User Profile Example

Here's a comprehensive example combining all output types:

```vue
<template>
  <UContainer>
    <div class="max-w-4xl mx-auto my-8">
      <h1 class="text-3xl font-bold mb-8">User Profile</h1>
      
      <FUDataView
        :data="userProfile"
        :schema="profileSchema"
      />
    </div>
  </UContainer>
</template>

<script setup lang="ts">
const userProfile = ref({
  // Personal Info
  fullName: 'John Doe',
  username: 'johndoe',
  email: 'john@example.com',
  website: 'https://johndoe.com',
  
  // Metrics
  salary: 125000,
  performance: 0.95,
  tasksCompleted: 342,
  
  // Dates
  joinDate: new Date('2023-01-15'),
  lastLogin: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
  
  // Status
  isActive: true,
  isPremium: true,
  
  // Collections
  skills: ['Vue', 'Nuxt', 'TypeScript', 'Node.js', 'PostgreSQL'],
  languages: ['English', 'Spanish', 'French'],
  achievements: ['Employee of the Month', 'Innovation Award', 'Team Lead']
})

const profileSchema = [
  // Personal Information
  {
    $el: 'h2',
    children: 'Personal Information',
    attrs: { class: 'text-2xl font-semibold mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputText',
    name: 'fullName',
    label: 'Full Name',
    leadingIcon: 'i-lucide-user',
    size: 'lg'
  },
  {
    $formkit: 'nuxtUIOutputText',
    name: 'username',
    label: 'Username',
    leadingIcon: 'i-lucide-at-sign'
  },
  {
    $formkit: 'nuxtUIOutputLink',
    name: 'email',
    label: 'Email',
    leadingIcon: 'i-lucide-mail',
    target: '_blank'
  },
  {
    $formkit: 'nuxtUIOutputLink',
    name: 'website',
    label: 'Website',
    leadingIcon: 'i-lucide-globe',
    target: '_blank'
  },
  
  // Performance Metrics
  {
    $el: 'h2',
    children: 'Performance Metrics',
    attrs: { class: 'text-2xl font-semibold mt-8 mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'salary',
    label: 'Annual Salary',
    formatOptions: {
      style: 'currency',
      currency: 'USD'
    }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'performance',
    label: 'Performance Rating',
    formatOptions: {
      style: 'percent',
      minimumFractionDigits: 0
    }
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'tasksCompleted',
    label: 'Tasks Completed',
    formatOptions: {
      useGrouping: true
    }
  },
  
  // Timeline
  {
    $el: 'h2',
    children: 'Timeline',
    attrs: { class: 'text-2xl font-semibold mt-8 mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputDate',
    name: 'joinDate',
    label: 'Join Date',
    dateStyle: 'long'
  },
  {
    $formkit: 'nuxtUIOutputDate',
    name: 'lastLogin',
    label: 'Last Login',
    relative: true
  },
  
  // Status
  {
    $el: 'h2',
    children: 'Status',
    attrs: { class: 'text-2xl font-semibold mt-8 mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputBoolean',
    name: 'isActive',
    label: 'Account Status',
    trueValue: 'Active',
    falseValue: 'Inactive',
    trueIcon: 'i-lucide-check-circle',
    falseIcon: 'i-lucide-x-circle',
    color: 'success'
  },
  {
    $formkit: 'nuxtUIOutputBoolean',
    name: 'isPremium',
    label: 'Membership',
    trueValue: 'Premium',
    falseValue: 'Standard',
    trueIcon: 'i-lucide-star',
    falseIcon: 'i-lucide-user'
  },
  
  // Skills & Achievements
  {
    $el: 'h2',
    children: 'Skills & Achievements',
    attrs: { class: 'text-2xl font-semibold mt-8 mb-4' }
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'skills',
    label: 'Technical Skills',
    listType: 'badge',
    color: 'primary'
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'languages',
    label: 'Languages',
    listType: 'inline',
    separator: ' • '
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'achievements',
    label: 'Achievements',
    listType: 'ul'
  }
]
</script>
```

## Common Props

All output components support:

- `name` (required) - Field name in data object
- `label` - Display label
- `help` - Help text below value
- `color` - Component color (not on `nuxtUIOutputAvatar`, `nuxtUIOutputEditor`)
- `size` - Component size (not on `nuxtUIOutputEditor`)

### Icon Tooltips

Every `icon`/`leadingIcon`/`trailingIcon` pair described above also accepts a matching `*Tooltip` prop - `iconTooltip`, `leadingIconTooltip`, `trailingIconTooltip` (plus `trueIconTooltip`/`falseIconTooltip` on `nuxtUIOutputBoolean`, matching its `trueIcon`/`falseIcon`). Each accepts any Nuxt UI [`Tooltip`](https://ui.nuxt.com/components/tooltip) prop except `class` (e.g. `text`, `content`, `arrow`, `delayDuration`) as a plain object. No tooltip is rendered unless one is supplied.

```typescript
const schema = [
  {
    $formkit: 'nuxtUIOutputText',
    name: 'userName',
    label: 'Username',
    leadingIcon: 'i-lucide-user',
    leadingIconTooltip: { text: 'Unique account identifier' }
  }
]
```

### Icon Accessibility

`onIconClicked` applies to the icon set via `icon` together with `leading` or `trailing` (like `iconTooltip`); `onLeadingIconClicked`/`onTrailingIconClicked` take precedence for their side.

An icon with a click handler (`onIconClicked`, `onLeadingIconClicked`, `onTrailingIconClicked`) renders as a real `<button type="button">`, so it is keyboard-focusable, activates with Enter/Space and is announced by screen readers. Its accessible name is the icon's tooltip `text` if one is set, otherwise the icon's own name (`i-lucide-eye-off` becomes "eye off") - so give a clickable icon a tooltip `text` for a meaningful label. A non-clickable icon is decorative and hidden from assistive tech, unless it has a tooltip `text`, in which case it is exposed as an image with that text as its label.

## Use Cases

- ✅
- **User Profiles** - Display user information cleanly
- **Dashboards** - Show metrics with proper formatting
- **Detail Views** - Present record details in read-only mode
- **Reports** - Format and display report data
- **Admin Panels** - View data before editing
:::

## Next Steps

<CardGrid>
  <Card title="Input Components" icon="i-lucide-folder-input" to="/components/inputs">
    Editable form components with schemas
  </Card>

  <Card title="Examples" icon="i-lucide-code" to="/examples">
    Real-world schema-based examples
  </Card>

  <Card title="API Reference" icon="i-lucide-book" to="/api/utilities">
    Composables and utilities
  </Card>
</CardGrid>


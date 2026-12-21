# Nuxt UI FormKit

[![npm version][npm-version-src]][npm-version-href]
[![npm downloads][npm-downloads-src]][npm-downloads-href]
[![License][license-src]][license-href]
[![Nuxt][nuxt-src]][nuxt-href]

> Seamless integration between FormKit form handling and Nuxt UI components for Nuxt 4

FormKit Nuxt UI bridges the gap between [FormKit](https://formkit.com/)'s powerful form management and [Nuxt UI](https://ui.nuxt.com/)'s beautiful component library, providing a complete solution for building forms in Nuxt applications.

- [✨ &nbsp;Release Notes](/CHANGELOG.md)
- [🏀 &nbsp;Live Playground](https://github.com/sfxcode/nuxt-ui-formkit/tree/main/playground)
- [📖 &nbsp;FormKit Documentation](https://formkit.com/)
- [🎨 &nbsp;Nuxt UI Documentation](https://ui.nuxt.com/)

<img src="nuxt-ui-formkit.png" alt="FormKit Nuxt UI Screenshot" width="70%" />

## Features

✨ **24 Input Components** - Complete set of FormKit-wrapped Nuxt UI input components
- `nuxtUICalendar` - Bare date-grid picker with range/multiple selection
- `nuxtUICheckbox` - Single checkbox with label and description
- `nuxtUICheckboxGroup` - Multiple checkbox selection
- `nuxtUIColorPicker` - Color selection with multiple formats
- `nuxtUIEditor` - Tiptap-based rich text editor
- `nuxtUIFileUpload` - Drag/drop and click-to-browse file input
- `nuxtUIInput` - Text input with various types (text, email, password, etc.)
- `nuxtUIInputDate` - Date and time picker with range support
- `nuxtUIInputMenu` - Dropdown menu with searchable options
- `nuxtUIInputNumber` - Number input with increment/decrement buttons
- `nuxtUIInputRating` - Star-based rating input for numeric values
- `nuxtUIInputTags` - Tag input with custom delimiters
- `nuxtUIInputTime` - Time picker with 12/24-hour format
- `nuxtUIListbox` - Listbox for single/multiple selection with filtering (for use with transfer mode lucide icons must be installed additionally)
- `nuxtUIPinInput` - PIN/OTP entry component
- `nuxtUIRadioGroup` - Radio button group for single selection
- `nuxtUISelect` - Select dropdown with search
- `nuxtUISelectMenu` - Advanced select with grouping
- `nuxtUISlider` - Range slider for numeric values
- `nuxtUISwitch` - Toggle switch for boolean states
- `nuxtUITextarea` - Multi-line text input with autoresize
- `nuxtUIToggle` - Pressable on/off button for boolean states
- `nuxtUIToggleGroup` - Button bar for picking one or several options
- `nuxtUITree` - Hierarchical selection input (categories, org charts, file trees)

🔁 **Repeater Component** - Dynamic repeatable form sections
- `nuxtUIRepeater` - Create dynamic lists with add, remove, clone, and reorder functionality

🧭 **Multi-Step Forms** - Wizard-style forms with tab navigation and validation gating
- `nuxtUIMultiStep` - Tab-strip wizard container built on `@formkit/addons`' `createMultiStepPlugin`
- `nuxtUIStep` - A single step's content, with Nuxt UI-styled previous/next actions

📊 **13 Output Components** - Display-only components for read-only data
- `nuxtUIOutputAvatar` - Image with text or icon fallback
- `nuxtUIOutputBadge` - Value shown as a colored badge
- `nuxtUIOutputBoolean` - Boolean display with custom icons
- `nuxtUIOutputDate` - Formatted date/time display
- `nuxtUIOutputEditor` - Read-only editor content as markdown (Comark), sanitized HTML or JSON
- `nuxtUIOutputLink` - URL display with navigation
- `nuxtUIOutputList` - List display with separators and badge styles
- `nuxtUIOutputNumber` - Formatted number display (currency, percentage)
- `nuxtUIOutputProgress` - Progress bar for numeric values
- `nuxtUIOutputProgressGroup` - Several values as one segmented bar
- `nuxtUIOutputRating` - Read-only star rating
- `nuxtUIOutputText` - Styled text display with icons
- `nuxtUIOutputUser` - User display with avatar, name and description

🎯 **Form Management** - Powerful form utilities
- `FUDataEdit` - Edit forms with schema-based configuration
- `FUDataView` - Read-only data display with schema support
- `FUDataDebug` - Development tool for form debugging
- `FUAutoForm` - Schema-free forms: inputs inferred from your data's value shapes, or a Valibot/Zod schema, with an override map for fine-tuning

🛡️ **Standard Schema Validation** - Validate against Zod/Valibot/ArkType instead of hand-written validation strings
- `FUDataEdit`'s `standardSchema` prop, or `useFormKitForm`'s `standardSchema` option - errors land on the exact field (including inside a repeater row), respecting each field's own validation-visibility timing

See [Public API](https://sfxcode.github.io/nuxt-ui-formkit/api/public-api) for what is covered by semver and what is internal.

⚙️ **Zero-config setup** - Inputs, outputs, the asterisk plugin and the file rules are registered by the module; your own `formkit.config.ts` is merged over them
- `createNuxtUiFormkitConfig` - Assembles all `nuxtUIXxx` inputs/outputs and this module's plugins into `{ inputs, plugins }` you spread into your own config when you turn `autoRegister` off

🌍 **Localization** - Validation messages and the module's own strings (Save, Cancel, Add Item, ...) follow Nuxt UI's locale, in English, German and French
- `locales: ['en', 'de', 'fr']` - the languages your app switches between; no `formkit.config.ts`, no `locale` to keep in step
- `extendFormkitLocale(locale, { save: '...' })` - change or add the module's own strings

🧩 **Your own inputs and plugins** - Registered by path in `nuxt.config.ts`, next to the module's
- `inputs: { counter: '~/formkit/counter' }` - a custom input or output definition (default export)
- `plugins: ['~/formkit/trimPlugin']` - a FormKit plugin (default export)
- `autoAnimate: true` - animate repeaters and forms with `@formkit/auto-animate`
- See [Custom Inputs and Plugins](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/customizing) for working samples

🔧 **Composables & Utilities** - Reusable form logic
- `useFormKitSchema` - Schema-based form generation with element builders
- `useFormKitForm` - Submit/reset/error-management wrapper for a form's imperative APIs, callable from outside the form
- `useFormKitAutoForm` - Schema inference from data value shapes, Valibot, or Zod schemas (`inferFormSchema`/`inferFormSchemaFromValibot`/`inferFormSchemaFromZod`)
- `useFormKitEditor` / `useFormKitEditorSchema` - Compose the editor's toolbar and menus
- `useFormKitOverlay` - Promise-based modal/slideover forms: `await overlay.edit({ data, schema, title })` (or `.auto(...)` for a schema-free version), resolving to the saved data or `null` on cancel

🎨 **Full Nuxt UI Integration** - All components respect Nuxt UI theming
- Color modes (light/dark)
- Design tokens
- Accessibility features
- Responsive design

✅ **TypeScript Support** - Full type safety with IntelliSense
⚡ **SSR Compatible** - Works seamlessly with Nuxt's server-side rendering
🔄 **Auto-imports** - Components and composables auto-imported
📝 **Validation** - Built-in FormKit validation support

## Quick Setup

Install the module to your Nuxt application:

```bash
# Using pnpm (recommended)
pnpm add @sfxcode/nuxt-ui-formkit

# Using npm
npm install @sfxcode/nuxt-ui-formkit

# Using yarn
yarn add @sfxcode/nuxt-ui-formkit
```

Add the module to your `nuxt.config.ts`:

```typescript
export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@formkit/nuxt',
    '@sfxcode/nuxt-ui-formkit'
  ]
})
```

That's it. **You do not need a `formkit.config.ts` anymore**: the module registers the inputs, outputs, plugins and file rules with FormKit for you. Languages, auto-animate, your own input definitions and your own plugins are module options below. A `formkit.config.ts` is only for what a module option cannot hold, such as custom validation `rules` and `messages`. You can now use FormKit Nuxt UI components in your Nuxt app ✨

Common settings are module options (all optional):

```typescript
export default defineNuxtConfig({
  nuxtUiFormkit: {
    locales: ['en', 'de', 'fr'], // validation messages follow the Nuxt UI locale
    autoAnimate: true, // animate repeaters and forms
    inputs: { temperature: '~/formkit/temperature' }, // your own definitions, by path
    plugins: ['~/formkit/helpPlugin'], // your own FormKit plugins, by path
    multiStep: true, // nuxtUIMultiStep / nuxtUIStep
  },
})
```

Every option is listed in the [installation guide](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/installation#module-options). Something not working? See [Troubleshooting](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/troubleshooting); to test your forms, see [Testing](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/testing).

Upgrading from 1.x? See the [migration guide](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/migration-2.0).

## Usage

### Basic Form Example

```vue
<template>
  <FormKit
    type="form"
    @submit="handleSubmit"
  >
    <FormKit
      type="nuxtUIInput"
      name="email"
      label="Email Address"
      placeholder="your.email@example.com"
      validation="required|email"
    />

    <FormKit
      type="nuxtUIInput"
      name="password"
      input-type="password"
      label="Password"
      validation="required|length:8"
    />

    <FormKit
      type="nuxtUICheckbox"
      name="terms"
      label="I agree to the terms and conditions"
      validation="accepted"
    />

    <UButton type="submit">
      Sign Up
    </UButton>
  </FormKit>
</template>

<script setup lang="ts">
const handleSubmit = (data: any) => {
  console.log('Form submitted:', data)
}
</script>
```

### Schema-Based Form

```vue
<template>
  <FUDataEdit
    :data="formData"
    :schema="userSchema"
    @submit="handleSubmit"
  />
</template>

<script setup lang="ts">
const formData = ref({
  name: '',
  email: '',
  age: 0,
  subscribe: false
})

const userSchema = [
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
    $formkit: 'nuxtUIInputNumber',
    name: 'age',
    label: 'Age',
    min: 0,
    max: 120
  },
  {
    $formkit: 'nuxtUISwitch',
    name: 'subscribe',
    label: 'Subscribe to newsletter'
  }
]

const handleSubmit = (data: any) => {
  console.log('Form submitted:', data)
}
</script>
```

### Advanced Number Input with Formatting

```vue
<FormKit
  type="nuxtUIInputNumber"
  name="price"
  label="Product Price"
  :min="0"
  :step="0.01"
  :format-options="{
    style: 'currency',
    currency: 'USD'
  }"
  validation="required|min:0"
/>
```

### Output Components for Display

```vue
<template>
  <FUDataView
    :data="userData"
    :schema="displaySchema"
  />
</template>

<script setup lang="ts">
const userData = ref({
  name: 'John Doe',
  email: 'john@example.com',
  price: 1234.56,
  tags: ['Vue', 'Nuxt', 'TypeScript'],
  isActive: true
})

const displaySchema = [
  {
    $formkit: 'nuxtUIOutputText',
    name: 'name',
    label: 'Name',
    leadingIcon: 'i-heroicons-user'
  },
  {
    $formkit: 'nuxtUIOutputLink',
    name: 'email',
    label: 'Email',
    leadingIcon: 'i-heroicons-envelope'
  },
  {
    $formkit: 'nuxtUIOutputNumber',
    name: 'price',
    label: 'Price',
    formatOptions: {
      style: 'currency',
      currency: 'USD'
    }
  },
  {
    $formkit: 'nuxtUIOutputList',
    name: 'tags',
    label: 'Technologies',
    listType: 'badge',
    color: 'primary'
  },
  {
    $formkit: 'nuxtUIOutputBoolean',
    name: 'isActive',
    label: 'Status',
    trueValue: 'Active',
    falseValue: 'Inactive'
  }
]
</script>
```

## Component Props

Every input and output accepts FormKit's own props (`name`, `label`, `help`, `validation`, ...) plus the **listed** props of its Nuxt UI component. Each type's section in the docs has an "Accepted props" line; a prop that is not listed is not passed to the component (FormKit keeps it as a plain attribute, and in development the module warns about likely typos).

Refer to the [Nuxt UI documentation](https://ui.nuxt.com/) for component-specific props and the [FormKit documentation](https://formkit.com/) for validation and form handling.

## Examples

The playground includes comprehensive examples for all components:

### Input Components
- [Calendar](./playground/app/pages/components/input/calendar.vue)
- [Checkbox](./playground/app/pages/components/input/checkbox.vue)
- [CheckboxGroup](./playground/app/pages/components/input/checkbox-group.vue)
- [ColorPicker](./playground/app/pages/components/input/color-picker.vue)
- [Editor](./playground/app/pages/components/input/editor.vue)
- [FileUpload](./playground/app/pages/components/input/file-upload.vue)
- [Input](./playground/app/pages/components/input/input.vue)
- [InputDate](./playground/app/pages/components/input/input-date.vue)
- [InputMenu](./playground/app/pages/components/input/input-menu.vue)
- [InputNumber](./playground/app/pages/components/input/input-number.vue)
- [InputRating](./playground/app/pages/components/input/input-rating.vue)
- [InputTags](./playground/app/pages/components/input/input-tags.vue)
- [InputTime](./playground/app/pages/components/input/input-time.vue)
- [Listbox](./playground/app/pages/components/input/listbox.vue)
- [PinInput](./playground/app/pages/components/input/pin-input.vue)
- [RadioGroup](./playground/app/pages/components/input/radio-group.vue)
- [Select](./playground/app/pages/components/input/select.vue)
- [SelectMenu](./playground/app/pages/components/input/select-menu.vue)
- [Slider](./playground/app/pages/components/input/slider.vue)
- [Switch](./playground/app/pages/components/input/switch.vue)
- [Textarea](./playground/app/pages/components/input/textarea.vue)
- [Toggle](./playground/app/pages/components/input/toggle.vue)
- [ToggleGroup](./playground/app/pages/components/input/toggle-group.vue)

### Output Components
- [OutputAvatar](./playground/app/pages/components/output/avatar.vue)
- [OutputBoolean](./playground/app/pages/components/output/boolean.vue)
- [OutputDate](./playground/app/pages/components/output/date.vue)
- [OutputLink](./playground/app/pages/components/output/link.vue)
- [OutputList](./playground/app/pages/components/output/list.vue)
- [OutputNumber](./playground/app/pages/components/output/number.vue)
- [OutputProgressGroup](./playground/app/pages/components/output/progress-group.vue)
- [OutputText](./playground/app/pages/components/output/text.vue)

### Repeater
- [Repeater](./playground/app/pages/form/repeater-sample.vue)
- [Drag-and-Drop Repeater](./playground/app/pages/form/repeater-drag.vue)

### Multi-Step
- [Multi-Step Form](./playground/app/pages/form/multi-step.vue)

### Form Composable
- [useFormKitForm](./playground/app/pages/form/form-composable.vue)

### Standard Schema Validation
- [Standard Schema Validation](./playground/app/pages/form/standard-schema.vue)

## Development

<details>
  <summary>Local development setup</summary>
  
  ```bash
  # Clone the repository
  git clone https://github.com/sfxcode/nuxt-ui-formkit.git
  cd nuxt-ui-formkit
  
  # Install dependencies (using pnpm)
  pnpm install
  
  # Generate type stubs
  pnpm dev:prepare
  
  # Start development server with playground
  pnpm dev
  
  # Build the playground
  pnpm dev:build
  
  # Run ESLint
  pnpm lint
  
  # Run tests
  pnpm test
  pnpm test:watch

  # Browser smoke tests against the playground (installed Chrome; also run in CI)
  pnpm test:e2e
  pnpm test:e2e:ssr
  
  # Build the module
  pnpm build
  
  # Release new version
  pnpm release
  ```

</details>

## Requirements

- Node.js 22.12+ (CI runs on 22.13, 22 and 24)
- Nuxt 4.x (`>=4.0.0`)
- Vue 3.5+
- @nuxt/ui 4.13.1+ (some features need newer releases: `PinInput` slot types 4.9+, `ProgressGroup` 4.11+)
- @formkit/nuxt 2.x, added to your `modules` (the module loads it itself if you forget, with a harmless Nuxt warning - see [Installation](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/installation))

See [Known limitations](https://sfxcode.github.io/nuxt-ui-formkit/getting-started/known-limitations) for behaviors worth knowing before you build on it.

## Wiring FormKit by hand

With the default (`autoRegister: true`) the module registers everything. If you set `nuxtUiFormkit: { autoRegister: false }` (to register only a subset, say), use `createNuxtUiFormkitConfig()` in your `formkit.config.ts`; it adds the inputs, the asterisk plugin, the file rules and the `form` names:

```typescript
import { createNuxtUiFormkitConfig } from '@sfxcode/nuxt-ui-formkit/formkit'

const nuxtUiFormkitConfig = createNuxtUiFormkitConfig({ multiStep: true })

export default {
  inputs: nuxtUiFormkitConfig.inputs,
  plugins: nuxtUiFormkitConfig.plugins,
  rules: nuxtUiFormkitConfig.rules,
  messages: nuxtUiFormkitConfig.messages,
}
```

### Available import paths

- `@sfxcode/nuxt-ui-formkit/formkit` - everything from `/definitions` and `/plugins`, plus `createNuxtUiFormkitConfig` and the type augmentation
- `@sfxcode/nuxt-ui-formkit/definitions` - individual definitions (`nuxtUIInputDefinition`, ...) and the `nuxtUIInputs` / `nuxtUIOutputs` maps
- `@sfxcode/nuxt-ui-formkit/plugins` - FormKit plugins
- `@sfxcode/nuxt-ui-formkit/utils` - pure helpers (form values, file rules, uploader, `extendFormkitLocale`)

See [Utilities](https://sfxcode.github.io/nuxt-ui-formkit/api/utilities) and [Public API](https://sfxcode.github.io/nuxt-ui-formkit/api/public-api).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes using [Conventional Commits](https://www.conventionalcommits.org/) (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

[MIT License](./LICENSE) © 2024-present [sfxcode](https://github.com/sfxcode)

## Credits

- [FormKit](https://formkit.com/) - Form framework for Vue
- [Nuxt UI](https://ui.nuxt.com/) - UI library for Nuxt
- [Nuxt](https://nuxt.com/) - The Intuitive Vue Framework

<!-- Badges -->
[npm-version-src]: https://img.shields.io/npm/v/@sfxcode/nuxt-ui-formkit/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/@sfxcode/nuxt-ui-formkit

[npm-downloads-src]: https://img.shields.io/npm/dm/@sfxcode/nuxt-ui-formkit.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/@sfxcode/nuxt-ui-formkit

[license-src]: https://img.shields.io/npm/l/@sfxcode/nuxt-ui-formkit.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/@sfxcode/nuxt-ui-formkit

[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt
[nuxt-href]: https://nuxt.com

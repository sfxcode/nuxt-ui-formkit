<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { de as nuxtUiDe, en as nuxtUiEn, fr as nuxtUiFr } from '@nuxt/ui/locale'

const items = ref<NavigationMenuItem[]>([
  {
    label: 'Input Components',
    icon: 'i-lucide-box',
    children: [
      {
        label: 'Calendar',
        icon: 'i-lucide-calendar-days',
        description: 'Bare date-grid picker with range and multiple selection.',
        to: '/components/input/calendar',
      },
      {
        label: 'Checkbox',
        icon: 'i-lucide-check',
        description: 'Checkbox component for single selection.',
        to: '/components/input/checkbox',
      },
      {
        label: 'CheckboxGroup',
        icon: 'i-lucide-check-square',
        description: 'Checkbox group for multiple selection.',
        to: '/components/input/checkbox-group',
      },
      {
        label: 'ColorPicker',
        icon: 'i-lucide-palette',
        description: 'Color picker for selecting colors in multiple formats.',
        to: '/components/input/color-picker',
      },
      {
        label: 'Editor',
        icon: 'i-lucide-file-edit',
        description: 'Tiptap-based rich text editor.',
        to: '/components/input/editor',
      },
      {
        label: 'FileUpload',
        icon: 'i-lucide-upload',
        description: 'Drag/drop and click-to-browse file input.',
        to: '/components/input/file-upload',
      },
      {
        label: 'Input',
        icon: 'i-lucide-file-text',
        description: 'Input component with various types and validations.',
        to: '/components/input/input',
      },
      {
        label: 'InputDate',
        icon: 'i-lucide-calendar',
        description: 'Date and time picker component with ranges and granularity.',
        to: '/components/input/input-date',
      },
      {
        label: 'InputMenu',
        icon: 'i-lucide-menu',
        description: 'Dropdown menu input with rich content support.',
        to: '/components/input/input-menu',
      },
      {
        label: 'InputNumber',
        icon: 'i-lucide-hash',
        description: 'Number input with increment/decrement buttons and formatting.',
        to: '/components/input/input-number',
      },
      {
        label: 'InputRating',
        icon: 'i-lucide-star',
        description: 'Star-based rating input for numeric value selection.',
        to: '/components/input/input-rating',
      },
      {
        label: 'InputTags',
        icon: 'i-lucide-tags',
        description: 'Tag input component with validation and customization.',
        to: '/components/input/input-tags',
      },
      {
        label: 'InputTime',
        icon: 'i-lucide-clock',
        description: 'Time input with 12/24-hour format support.',
        to: '/components/input/input-time',
      },
      {
        label: 'Listbox',
        icon: 'i-lucide-list',
        description: 'Listbox component with filtering, grouping, and multiple selection.',
        class: 'text-success',
        to: '/components/input/listbox',
      },
      {
        label: 'PinInput',
        icon: 'i-lucide-lock',
        description: 'PIN/OTP input component for secure code entry.',
        to: '/components/input/pin-input',
      },
      {
        label: 'RadioGroup',
        icon: 'i-lucide-circle-dot',
        description: 'Radio button group for single selection from multiple options.',
        to: '/components/input/radio-group',
      },
      {
        label: 'Select',
        icon: 'i-lucide-chevron-down',
        description: 'Select component with searchable and creatable options.',
        to: '/components/input/select',
      },
      {
        label: 'SelectMenu',
        icon: 'i-lucide-list',
        description: 'Advanced select menu with grouping support.',
        to: '/components/input/select-menu',
      },
      {
        label: 'Slider',
        icon: 'i-lucide-sliders-horizontal',
        description: 'Range slider for numeric value selection.',
        to: '/components/input/slider',
      },
      {
        label: 'Switch',
        icon: 'i-lucide-toggle-right',
        description: 'Toggle switch for boolean on/off states.',
        to: '/components/input/switch',
      },
      {
        label: 'Textarea',
        icon: 'i-lucide-file-text',
        description: 'Textarea component with various types and validations.',
        to: '/components/input/textarea',
      },
      {
        label: 'Toggle',
        icon: 'i-lucide-bold',
        description: 'Pressable button for boolean on/off states.',
        to: '/components/input/toggle',
      },
      {
        label: 'Toggle Group',
        icon: 'i-lucide-align-center',
        description: 'Button bar for picking one or several options.',
        to: '/components/input/toggle-group',
      },
      {
        label: 'Tree',
        icon: 'i-lucide-folder-tree',
        description: 'Hierarchical selection input for nested data.',
        to: '/components/input/tree',
      },
    ],
  },
  {
    label: 'Output Components',
    icon: 'i-lucide-box',
    children: [
      {
        label: 'OutputBadge',
        icon: 'i-lucide-badge',
        description: 'Single-value status badge with colors, variants, and an inner icon.',
        to: '/components/output/badge',
      },
      {
        label: 'OutputBoolean',
        icon: 'i-lucide-toggle-left',
        description: 'Boolean display with custom true/false values and icons.',
        to: '/components/output/boolean',
      },
      {
        label: 'OutputDate',
        icon: 'i-lucide-calendar',
        description: 'Date display with formatting and relative time support.',
        to: '/components/output/date',
      },
      {
        label: 'OutputEditor',
        icon: 'i-lucide-notebook-text',
        description: 'Read-only markdown, sanitized HTML or JSON output for editor content.',
        to: '/components/output/editor',
      },
      {
        label: 'OutputLink',
        icon: 'i-lucide-link',
        description: 'Link display with internal/external URL support.',
        to: '/components/output/link',
      },
      {
        label: 'OutputList',
        icon: 'i-lucide-list',
        description: 'List display with multiple formats, separators, and badge styles.',
        to: '/components/output/list',
      },
      {
        label: 'OutputNumber',
        icon: 'i-lucide-hash',
        description: 'Number display with currency, percentage, and formatting options.',
        to: '/components/output/number',
      },
      {
        label: 'OutputProgress',
        icon: 'i-lucide-gauge',
        description: 'Progress bar display with status text, sizes, colors, and orientation.',
        to: '/components/output/progress',
      },
      {
        label: 'OutputAvatar',
        icon: 'i-lucide-circle-user',
        description: 'Avatar image with text or icon fallback.',
        to: '/components/output/avatar',
      },
      {
        label: 'OutputProgressGroup',
        icon: 'i-lucide-chart-bar-stacked',
        description: 'Several values as one segmented progress bar.',
        to: '/components/output/progress-group',
      },
      {
        label: 'OutputRating',
        icon: 'i-lucide-star',
        description: 'Read-only star rating display with custom length, icons, sizes, and colors.',
        to: '/components/output/rating',
      },
      {
        label: 'OutputText',
        icon: 'i-lucide-file-text',
        description: 'Read-only text display with icons and styling.',
        to: '/components/output/text',
      },
      {
        label: 'OutputUser',
        icon: 'i-lucide-user-round',
        description: 'Profile display combining avatar, name, and description.',
        to: '/components/output/user',
      },
    ],
  },
  {
    label: 'Form Components',
    icon: 'i-lucide-box',
    children: [
      {
        label: 'Without Schema',
        icon: 'i-lucide-file-code',
        description: 'Form example without schema, using direct component approach.',
        to: '/form/without-schema',
      },
      {
        label: 'Responsive Columns',
        icon: 'i-lucide-columns-3',
        description: 'FUDataEdit and FUDataView in 1-4 columns that follow the component\'s own width.',
        to: '/components/data-edit-columns',
      },
      {
        label: 'Slot Usage',
        icon: 'i-lucide-layers',
        description: 'Examples of using slots to customize FormKit components with Nuxt UI.',
        to: '/form/slot',
      },
      {
        label: 'Repeater',
        icon: 'i-lucide-list-plus',
        description: 'Dynamic list management with add, remove, copy, and reorder capabilities.',
        to: '/form/repeater-sample',
      },
      {
        label: 'Drag-and-Drop Repeater',
        icon: 'i-lucide-move',
        description: 'Intuitive drag-and-drop reordering for repeater lists with visual feedback.',
        to: '/form/repeater-drag',
      },
      {
        label: 'Nested Repeater',
        icon: 'i-lucide-list-tree',
        description: 'A repeater nested inside another repeater\'s item schema, each level managed independently.',
        to: '/form/repeater-nested',
      },
      {
        label: 'Listbox Transfer',
        icon: 'i-lucide-arrow-left-right',
        description: 'Two-pane transfer list with bidirectional drag-and-drop and reordering.',
        to: '/form/listbox-transfer',
      },
      {
        label: 'Multi-Step Form',
        icon: 'i-lucide-list-checks',
        description: 'Wizard-style form with tab navigation and per-step validation gating.',
        to: '/form/multi-step',
      },
      {
        label: 'useFormKitForm Composable',
        icon: 'i-lucide-square-function',
        description: 'Submit/reset/error-display wired up from a button living outside the form itself.',
        to: '/form/form-composable',
      },
      {
        label: 'AutoForm',
        icon: 'i-lucide-wand-sparkles',
        description: 'Schema-free forms inferred from data value shapes or a Valibot schema, with overrides.',
        to: '/form/auto-form',
      },
      {
        label: 'AutoForm: Irregular Data',
        icon: 'i-lucide-database',
        description: 'Samples with null sub-documents and optional fields, read-only overrides, merge and diff on save.',
        to: '/form/auto-form-irregular',
      },
      {
        label: 'Select Menu: Remote Search',
        icon: 'i-lucide-search',
        description: 'Load nuxtUISelectMenu options for what the user types.',
        to: '/form/select-remote',
      },
      {
        label: 'Standard Schema Validation',
        icon: 'i-lucide-shield-check',
        description: 'Validate a form against a Zod/Valibot/ArkType schema via FUDataEdit\'s standard-schema prop.',
        to: '/form/standard-schema',
      },
      {
        label: 'Custom Output Type',
        icon: 'i-lucide-thermometer',
        description: 'Your own input/output definition registered by path with the nuxtUiFormkit.inputs module option.',
        to: '/form/custom-output',
      },
      {
        label: 'Autosave',
        icon: 'i-lucide-save',
        description: 'FUDataEdit\'s autosave prop persists a draft to localStorage and restores it on the next mount.',
        to: '/form/form-autosave',
      },
      {
        label: 'useFormKitOverlay Composable',
        icon: 'i-lucide-panel-right',
        description: 'Promise-based modal/slideover forms: await overlay.edit({ data, schema, title }).',
        to: '/form/overlay-form',
      },
      {
        label: 'Input Editor',
        icon: 'i-lucide-sliders-horizontal',
        description: 'A FormKit form that edits another field\'s properties - pick a type, fill in label/validation/options, see the generated schema and live preview update.',
        to: '/form/input-editor',
      },
    ],
  },
  {
    label: 'Form Builder',
    icon: 'i-lucide-layout-template',
    to: '/form-builder',
  },
  {
    label: 'Live Samples',
    icon: 'i-lucide-sparkles',
    to: '/samples',
  },
  {
    label: 'Playground',
    icon: 'i-lucide-flask-conical',
    to: '/playground',
  },
])

// The locale switcher drives Nuxt UI's locale only. FormKit's validation messages follow it through
// `localeSync`, which is what /form/locale-validation shows. `?locale=de` picks the initial one.
const route = useRoute()
const localeCode = useState<'en' | 'de' | 'fr'>('playground-locale', () => {
  const wanted = String(route.query.locale ?? 'en')
  return (['en', 'de', 'fr'] as const).find(code => code === wanted) ?? 'en'
})
const uiLocales = { en: nuxtUiEn, de: nuxtUiDe, fr: nuxtUiFr }
const uiLocale = computed(() => uiLocales[localeCode.value])
</script>

<template>
  <UApp :locale="uiLocale">
    <UHeader>
      <template #left>
        <NuxtLink to="/">
          <span class="text-xl font-semibold whitespace-nowrap">FormKit Nuxt UI</span>
        </NuxtLink>
      </template>

      <UNavigationMenu
        :items="items"
        class="w-full justify-center"
      />

      <template #right>
        <div
          class="flex gap-1"
          role="group"
          aria-label="Locale"
        >
          <UButton
            v-for="code in (['en', 'de', 'fr'] as const)"
            :key="code"
            :data-locale="code"
            :label="code.toUpperCase()"
            size="xs"
            color="neutral"
            :variant="localeCode === code ? 'solid' : 'ghost'"
            @click="localeCode = code"
          />
        </div>
        <UColorModeButton />

        <UButton
          to="https://github.com/sfxcode/nuxt-ui-formkit"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />
      </template>
    </UHeader>

    <UMain>
      <NuxtPage class="p-6" />
    </UMain>

    <USeparator icon="i-simple-icons-nuxtdotjs" />

    <UFooter>
      <template #left>
        <p class="text-sm text-muted">
          Built with Nuxt UI • © {{ new Date().getFullYear() }}
        </p>
      </template>

      <template #right>
        <UButton
          to="https://github.com/sfxcode/nuxt-ui-formkit"
          target="_blank"
          icon="i-simple-icons-github"
          aria-label="GitHub"
          color="neutral"
          variant="ghost"
        />
      </template>
    </UFooter>
  </UApp>
</template>

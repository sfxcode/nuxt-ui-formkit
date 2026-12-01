<script setup lang='ts'>
import { CalendarDate, Time } from '@internationalized/date'
import { isDateValue } from '../../../../src/runtime/utils/dateValueConversion'

// Driven by `e2e/pages.mjs`: every input is changed in a real browser and the
// value the form *committed* is compared with what was entered. Replaces the
// one-off comparison behind plan 18's handler removal (plan 22).

// Date/time instances are shown as `DateValue:...` / `Time:...`; one that
// lost its prototype stays a plain object here and fails the check.
function serialise(value: unknown): unknown {
  if (isDateValue(value))
    return `DateValue:${value.toString()}`
  if (value instanceof Time)
    return `Time:${value.toString()}`
  if (typeof File !== 'undefined' && value instanceof File)
    return `File:${value.name}`
  if (Array.isArray(value))
    return value.map(serialise)
  if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, serialise(entry)]))
  return value
}

const data = ref<Record<string, unknown>>({
  slider: 5,
  date: new CalendarDate(2026, 12, 1),
  time: new Time(9, 30),
  rating: 0,
  rows: [{ title: 'First', when: new CalendarDate(2026, 10, 3) }],
  calendar: new CalendarDate(2026, 12, 1),
  color: '#00C16A',
})

const serialised = computed(() => JSON.stringify(serialise(data.value), null, 2))

const strings = ['Alpha', 'Beta', 'Gamma']
const objects = [{ label: 'Alpha', value: 'a' }, { label: 'Beta', value: 'b' }, { label: 'Gamma', value: 'g' }]

const schema = [
  { $formkit: 'nuxtUIInput', name: 'text', label: 'Text' },
  { $formkit: 'nuxtUITextarea', name: 'textarea', label: 'Textarea' },
  { $formkit: 'nuxtUIInputNumber', name: 'number', label: 'Number' },
  { $formkit: 'nuxtUISelect', name: 'select', label: 'Select', options: strings },
  { $formkit: 'nuxtUISelectMenu', name: 'selectMenu', label: 'Select Menu', options: objects, valueKey: 'value' },
  { $formkit: 'nuxtUIInputMenu', name: 'inputMenu', label: 'Input Menu', options: strings },
  { $formkit: 'nuxtUIInputTags', name: 'tags', label: 'Tags' },
  { $formkit: 'nuxtUICheckbox', name: 'checkbox', label: 'Checkbox' },
  { $formkit: 'nuxtUICheckboxGroup', name: 'checkboxGroup', legend: 'Checkbox Group', options: strings },
  { $formkit: 'nuxtUIRadioGroup', name: 'radioGroup', legend: 'Radio Group', options: strings },
  { $formkit: 'nuxtUISwitch', name: 'switch', label: 'Switch' },
  { $formkit: 'nuxtUIToggle', name: 'toggle', label: 'Toggle', toggleLabel: 'Bold' },
  { $formkit: 'nuxtUIToggleGroup', name: 'toggleGroup', label: 'Toggle Group', options: strings },
  { $formkit: 'nuxtUISlider', name: 'slider', label: 'Slider', min: 0, max: 10 },
  { $formkit: 'nuxtUIInputDate', name: 'date', label: 'Date', valueType: 'calendar' },
  { $formkit: 'nuxtUIInputTime', name: 'time', label: 'Time' },
  { $formkit: 'nuxtUIPinInput', name: 'pin', label: 'Pin', length: 4 },
  { $formkit: 'nuxtUIListbox', name: 'listbox', label: 'Listbox', options: strings },
  { $formkit: 'nuxtUIInputRating', name: 'rating', label: 'Rating' },
  // Pointer-driven (plan 22, phase 5).
  { $formkit: 'nuxtUICalendar', name: 'calendar', label: 'Calendar', valueType: 'calendar' },
  {
    $formkit: 'nuxtUITree',
    name: 'tree',
    label: 'Tree',
    options: [{ label: 'Fruits', value: 'fruits', children: [{ label: 'Apple', value: 'apple' }, { label: 'Pear', value: 'pear' }] }],
  },
  { $formkit: 'nuxtUIEditor', name: 'editor', label: 'Editor', contentType: 'html' },
  { $formkit: 'nuxtUIColorPicker', name: 'color', label: 'Color' },
  { $formkit: 'nuxtUIFileUpload', name: 'file', label: 'File' },
  {
    $formkit: 'nuxtUIRepeater',
    name: 'rows',
    label: 'Rows',
    insertButtonLabel: 'Add Row',
    alwaysDisplayInsertButton: true,
    newItem: { title: '', when: null },
    children: [
      { $formkit: 'nuxtUIInput', name: 'title', label: 'Row Title' },
      { $formkit: 'nuxtUIInputDate', name: 'when', label: 'Row Date', valueType: 'calendar' },
    ],
  },
]
</script>

<template>
  <UContainer>
    <h1 class="text-4xl font-bold mb-4">
      Value Fidelity
    </h1>
    <p class="text-muted mb-8">
      A browser check for <code>e2e/pages.mjs</code>: every input is driven and the committed form value below is compared with what was entered.
    </p>
    <div class="grid gap-8 lg:grid-cols-2">
      <FUDataEdit
        id="value-fidelity"
        v-model="data"
        :schema="schema"
      />
      <pre
        data-testid="form-value"
        class="text-sm bg-muted rounded p-4 overflow-auto"
      >{{ serialised }}</pre>
    </div>
  </UContainer>
</template>

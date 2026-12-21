import { getCurrentInstance } from 'vue'
import { useFormkitLocale } from '../utils/frameworkLocale'
import { useFormKitSchema } from './useFormKitSchema'
import { useFormKitEditor } from './useFormKitEditor.ts'

/**
 * Builds the FormKit schema for a form that edits the properties of a
 * single FormKit schema node - pick a field type, fill in its label,
 * validation, options, etc., and `useFormKitEditor().editorDataToSchema()`
 * turns the resulting form data back into a real `{ $formkit: ... }` node.
 *
 * Every field below sets `preserve: true` - the "section" switcher hides
 * whole groups of fields via `if:`, and without `preserve` a field's value
 * is dropped the moment it's hidden (e.g. switching from the Validation tab
 * back to Base would otherwise wipe out the validation rule just entered).
 */
// `$get()` resolves nodes through FormKit's *global* node registry
// (`registry.get(id)` in @formkit/core), addressed by `id` - not by `name`,
// and not scoped to any particular component instance or page. Every past
// call to `useFormKitEditorSchema()` used the same two fixed id strings
// ('_dollar_formkit' and 'section'), so navigating to a page that mounts
// this schema more than once (e.g. away from and back to Input Editor in
// this SPA) could have a new mount's very first `$get('section')`
// evaluation race a previous mount's node that hadn't finished
// deregistering yet - `getRef`'s per-id cache (see @formkit/vue's
// `FormKitSchema.ts`) latches onto whichever node it saw *first* and only
// updates later via a registry-change subscription, so a bad first read can
// leave the "Base" (etc.) fields permanently not-rendering even though the
// radio visibly shows "Base" selected. A counter suffix makes every call's
// ids unique for the lifetime of the app, so there's never a live node from
// an earlier mount left to race against.
//
// The counter is kept per Vue app, not per module. A module-level `let` outlives the app: a
// server renders every request in a fresh app inside one long-lived process, so the counter kept
// growing across requests - a page's ids (and so its HTML) depended on how many requests came
// before it, and never matched the browser, which counts from 1 (a hydration mismatch). Keyed by
// the app, it restarts for every request and is released with it, while one browser app still
// gets unique ids across its whole lifetime.
const instanceCounters = new WeakMap<object, number>()
// Calls outside any component have no app to key on; they share one counter, as before.
const outsideAnyApp = {}

function nextInstanceNumber(): number {
  const key = getCurrentInstance()?.appContext.app ?? outsideAnyApp
  const next = (instanceCounters.get(key) ?? 0) + 1
  instanceCounters.set(key, next)
  return next
}

export function useFormKitEditorSchema(isChangeTypePossible: boolean = true) {
  const { t } = useFormkitLocale()
  const { addElement } = useFormKitSchema()
  const { inputNames, outputNames, inputNamesWithOptions, inputNamesWithLegend } = useFormKitEditor()

  const instanceNumber = nextInstanceNumber()
  const dollarFormkitId = `_dollar_formkit_${instanceNumber}`
  const sectionId = `section_${instanceNumber}`

  function ifGet(id: string, value: string) {
    return `$get(${id}).value === '${value}'`
  }

  function ifSection(section: string) {
    return ifGet(sectionId, section)
  }

  function ifAnyType(names: string[]) {
    return names.map(name => ifGet(dollarFormkitId, name)).join(' || ')
  }

  // FormKit's schema expression compiler supports `&&`/`||`/comparisons and
  // parens, but has no unary `!` operator - "none of these types" has to be
  // spelled out as a chain of `!==` comparisons rather than negating
  // `ifAnyType(...)`.
  function ifNoneType(names: string[]) {
    return names.map(name => `$get(${dollarFormkitId}).value !== '${name}'`).join(' && ')
  }

  // Nodes may use the `form` alias of a type (`formRadioGroup`), which has to behave like its `nuxtUI` name.
  function withAliases(names: string[]) {
    return names.flatMap(name => [name, name.replace(/^nuxtUI/, 'form')])
  }

  const optionsCapableIf = `(${ifAnyType(withAliases(inputNamesWithOptions))})`
  const notOptionsCapableIf = `(${ifNoneType(withAliases(inputNamesWithOptions))})`
  const legendTypeIf = `(${ifAnyType(withAliases(inputNamesWithLegend))})`
  const notLegendTypeIf = `(${ifNoneType(withAliases(inputNamesWithLegend))})`

  function typeOptions(names: string[], kind?: string) {
    return names.map(name => ({ label: kind ? `${name} (${kind})` : name, value: name }))
  }

  const fieldTypeOptions = [...typeOptions(inputNames), ...typeOptions(outputNames, t('editorOutput'))]

  const sectionOptions = [
    { label: t('editorBase'), value: 'base' },
    { label: t('editorDisplay'), value: 'display' },
    { label: t('editorStyle'), value: 'style' },
    { label: t('editorValidation'), value: 'validation' },
    { label: t('editorOptions'), value: 'options' },
    { label: t('editorAttributes'), value: 'attrs' },
  ]

  const validationVisibilityOptions = [
    { label: t('editorVisibilityBlur'), value: 'blur' },
    { label: t('editorVisibilityLive'), value: 'live' },
    { label: t('editorVisibilityDirty'), value: 'dirty' },
    { label: t('editorVisibilitySubmit'), value: 'submit' },
  ]

  function editorSchema(typeOptionsOverride: { label: string, value: string }[] = fieldTypeOptions) {
    return [
      {
        $formkit: 'nuxtUISelectMenu',
        // `$get()` addresses nodes by `id`, not `name` - this has to match
        // `dollarFormkitId`, the identifier `ifGet`/`ifAnyType`/`ifNoneType`
        // use below. `name` stays the fixed `'_dollar_formkit'` string -
        // that's the form-data key consumers (`useFormKitEditor`, the
        // Form Builder/Input Editor pages) read, and unlike `id` it isn't
        // addressed through FormKit's cross-instance global registry, so it
        // doesn't need to be unique.
        // Disabled rather than hidden (`if: false`) when type-switching is
        // turned off - hiding would unmount this node entirely, and every
        // other `$get(dollarFormkitId)` comparison below (legend vs label,
        // the Options tab's capability check) would then find nothing and
        // always evaluate false.
        id: dollarFormkitId,
        name: '_dollar_formkit',
        disabled: !isChangeTypePossible,
        label: t('editorFieldType'),
        value: 'nuxtUIInput',
        // Without `valueKey`, nuxtUISelectMenu's model value is the whole
        // `{ label, value }` option object rather than just its `value` -
        // every `$get(_dollar_formkit).value === '...'` comparison below
        // would silently compare an object to a string and always be false.
        valueKey: 'value',
        options: typeOptionsOverride,
        key: 'schema_inputSelection',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        name: 'name',
        label: t('editorFieldName'),
        validation: 'required',
        validationVisibility: 'live',
        key: 'schema_name',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIRadioGroup',
        // See the `dollarFormkitId` comment above - same reasoning, `id`
        // needs to be globally unique per mount, `name` doesn't.
        id: sectionId,
        name: 'section',
        legend: t('editorProperties'),
        options: sectionOptions,
        orientation: 'horizontal',
        // Nuxt UI's horizontal RadioGroup fieldset is `flex flex-row` with no
        // wrap by default - in the narrow Properties panel that overflows
        // instead of dropping "Attributes" etc. to a second line.
        ui: { fieldset: 'flex-wrap' },
        value: 'base',
        key: 'schema_section',
        preserve: true,
      },

      // --- Base -----------------------------------------------------------
      {
        $formkit: 'nuxtUIInput',
        if: `${ifSection('base')} && ${notLegendTypeIf}`,
        name: 'label',
        label: t('editorFieldLabel'),
        key: 'schema_label',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: `${ifSection('base')} && ${legendTypeIf}`,
        name: 'legend',
        label: t('editorFieldLegend'),
        key: 'schema_legend',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('base'),
        name: 'help',
        label: t('editorHelpText'),
        key: 'schema_help',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('base'),
        name: 'value',
        label: t('editorDefaultValue'),
        key: 'schema_value',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('base'),
        name: 'id',
        label: t('editorFieldId'),
        key: 'schema_id',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('base'),
        name: 'key',
        label: t('editorSchemaKey'),
        help: t('editorSchemaKeyHelp'),
        key: 'schema_key',
        preserve: true,
      },
      {
        $formkit: 'nuxtUICheckbox',
        if: ifSection('base'),
        name: 'preserve',
        label: t('editorPreserveValue'),
        key: 'schema_preserve',
        value: false,
        preserve: true,
      },

      // --- Display ----------------------------------------------------------
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('display'),
        name: 'class',
        label: t('editorCssClass'),
        key: 'schema_class',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('display'),
        name: 'if',
        label: t('editorRenderCondition'),
        help: 'e.g. $get(otherField).value === true',
        key: 'schema_if',
        preserve: true,
      },
      {
        $formkit: 'nuxtUICheckbox',
        if: ifSection('display'),
        name: 'disabled',
        label: t('editorDisabled'),
        key: 'schema_disabled',
        value: false,
        preserve: true,
      },
      {
        $formkit: 'nuxtUICheckbox',
        if: ifSection('display'),
        name: 'readonly',
        label: t('editorReadOnly'),
        key: 'schema_readonly',
        value: false,
        preserve: true,
      },

      // --- Style ------------------------------------------------------------
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('style'),
        name: 'outerClass',
        label: t('editorOuterClass'),
        key: 'schema_outerClass',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('style'),
        name: 'wrapperClass',
        label: t('editorWrapperClass'),
        key: 'schema_wrapperClass',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('style'),
        name: 'innerClass',
        label: t('editorInnerClass'),
        key: 'schema_innerClass',
        preserve: true,
      },

      // --- Validation ---------------------------------------------------------
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('validation'),
        name: 'validation',
        label: t('editorValidationRules'),
        help: 'e.g. required|email',
        key: 'schema_validation',
        preserve: true,
      },
      {
        $formkit: 'nuxtUISelect',
        if: ifSection('validation'),
        name: 'validationVisibility',
        label: t('editorValidationVisibility'),
        options: validationVisibilityOptions,
        key: 'schema_validationVisibility',
        preserve: true,
      },
      {
        $formkit: 'nuxtUIInput',
        if: ifSection('validation'),
        name: 'validationLabel',
        label: t('editorValidationLabel'),
        key: 'schema_validationLabel',
        preserve: true,
      },

      // --- Options (only for field types with an options/items list) --------
      // `listClass`/`listItemClass` match the flex row layout from the
      // Repeater sample (pages/form/repeater-sample.vue); `draggable` +
      // `displayDragHandle` add drag-and-drop reordering the way the
      // Drag-and-Drop Repeater sample (pages/form/repeater-drag.vue) does -
      // `hideMoveButtons` follows that same sample's convention of hiding the
      // up/down buttons once dragging covers reordering.
      addElement('p', 'The selected field type does not use an options list.', { class: 'text-muted text-sm' }, `${ifSection('options')} && ${notOptionsCapableIf}`),
      {
        $formkit: 'nuxtUIRepeater',
        if: `${ifSection('options')} && ${optionsCapableIf}`,
        name: 'options',
        label: t('editorOptions'),
        help: t('editorOptionsHelp'),
        insertButtonLabel: t('editorAddOption'),
        alwaysDisplayInsertButton: true,
        displayDeleteButton: true,
        draggable: true,
        displayDragHandle: true,
        // Each row's children render with their own label above their input
        // (like every other field), but the drag handle and delete button
        // don't have one - `items-start` alone lines them up with the
        // *labels*, not the inputs below. `mt-6` nudges both down to roughly
        // where the inputs start instead.
        dragHandleClass: 'mt-6 cursor-grab active:cursor-grabbing text-muted',
        buttonGroupClass: 'mt-6 shrink-0',
        hideMoveButtons: true,
        newItem: { label: '', value: '' },
        key: 'schema_options',
        preserve: true,
        children: [
          {
            $formkit: 'nuxtUIInput',
            label: t('editorLabel'),
            name: 'label',
            outerClass: 'w-48',
          },
          {
            $formkit: 'nuxtUIInput',
            label: t('editorValue'),
            name: 'value',
            outerClass: 'w-48',
          },
        ],
      },

      // --- Attributes (escape hatch for anything not covered above) ---------
      {
        $formkit: 'nuxtUIRepeater',
        if: ifSection('attrs'),
        name: 'attrs',
        label: t('editorExtraProperties'),
        help: t('editorExtraPropertiesHelp'),
        insertButtonLabel: t('editorAddProperty'),
        alwaysDisplayInsertButton: true,
        displayDeleteButton: true,
        draggable: true,
        displayDragHandle: true,
        // Each row's children render with their own label above their input
        // (like every other field), but the drag handle and delete button
        // don't have one - `items-start` alone lines them up with the
        // *labels*, not the inputs below. `mt-6` nudges both down to roughly
        // where the inputs start instead.
        dragHandleClass: 'mt-6 cursor-grab active:cursor-grabbing text-muted',
        buttonGroupClass: 'mt-6 shrink-0',
        hideMoveButtons: true,
        newItem: { attrKey: '', attrValue: '' },
        key: 'schema_attrs',
        preserve: true,
        children: [
          {
            $formkit: 'nuxtUIInput',
            label: t('editorProperty'),
            name: 'attrKey',
            outerClass: 'w-48',
          },
          {
            $formkit: 'nuxtUIInput',
            label: t('editorValue'),
            name: 'attrValue',
            outerClass: 'w-48',
          },
        ],
      },
    ]
  }

  return { editorSchema, fieldTypeOptions, typeOptions }
}

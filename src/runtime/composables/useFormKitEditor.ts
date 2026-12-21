import { error as logError } from '../utils/log'

type EditorData = Record<string, unknown> & {
  _dollar_formkit?: string
  $formkit?: string
  attrs?: { attrKey?: string, attrValue?: unknown }[]
  // The node's own FormKit `attrs` object; `attrs` above is taken by the editor's key/value list.
  _schemaAttrs?: Record<string, unknown>
  options?: unknown[]
  label?: unknown
  legend?: unknown
  outerClass?: unknown
  wrapperClass?: unknown
  innerClass?: unknown
  readonly?: unknown
  disabled?: unknown
  preserve?: unknown
}

/**
 * Converts between a single FormKit schema node (`{ $formkit: 'nuxtUIInput', ... }`)
 * and the "editor data" shape used by the property-editor form built in
 * `useFormKitEditorSchema`. The editor form is itself a FormKit form, so its
 * field names can't collide with FormKit's own `$`-prefixed schema syntax -
 * `_dollar_formkit` stands in for `$formkit` while editing and gets mapped
 * back on the way out.
 */
export function useFormKitEditor() {
  // Types whose Nuxt UI component accepts an `options`/`items` list of
  // `{ label, value }` entries - these get the editor's "Options" section.
  const inputNamesWithOptions = ['nuxtUICheckboxGroup', 'nuxtUIInputMenu', 'nuxtUIListbox', 'nuxtUIRadioGroup', 'nuxtUISelect', 'nuxtUISelectMenu', 'nuxtUIToggleGroup', 'nuxtUITree']

  // Types whose Nuxt UI component takes `legend` instead of FormKit's usual
  // `label` (a fieldset heading rather than a single control's label).
  const inputNamesWithLegend = ['nuxtUICheckboxGroup', 'nuxtUIRadioGroup']

  const inputNames = ['nuxtUICalendar', 'nuxtUICheckbox', 'nuxtUICheckboxGroup', 'nuxtUIColorPicker', 'nuxtUIEditor', 'nuxtUIFileUpload', 'nuxtUIInput', 'nuxtUIInputDate', 'nuxtUIInputMenu', 'nuxtUIInputNumber', 'nuxtUIInputRating', 'nuxtUIInputTags', 'nuxtUIInputTime', 'nuxtUIListbox', 'nuxtUIPinInput', 'nuxtUIRadioGroup', 'nuxtUISelect', 'nuxtUISelectMenu', 'nuxtUISlider', 'nuxtUISwitch', 'nuxtUITextarea', 'nuxtUIToggle', 'nuxtUIToggleGroup', 'nuxtUITree'].sort()

  const outputNames = ['nuxtUIOutputAvatar', 'nuxtUIOutputBadge', 'nuxtUIOutputBoolean', 'nuxtUIOutputDate', 'nuxtUIOutputEditor', 'nuxtUIOutputLink', 'nuxtUIOutputList', 'nuxtUIOutputNumber', 'nuxtUIOutputProgress', 'nuxtUIOutputProgressGroup', 'nuxtUIOutputRating', 'nuxtUIOutputText', 'nuxtUIOutputUser'].sort()

  // Best-effort typed value for a freeform "Extra Properties" entry - lets
  // `min: 5` or `multiple: true` reach the component as a number/boolean
  // instead of the literal string entered in the text field.
  function parseAttrValue(value: unknown): unknown {
    if (typeof value !== 'string')
      return value
    const trimmed = value.trim()
    if (trimmed.length === 0)
      return value
    try {
      return JSON.parse(trimmed)
    }
    catch {
      return value
    }
  }

  function sanitizeOptions(options: unknown): Record<string, unknown>[] | undefined {
    if (!Array.isArray(options))
      return undefined
    return options
      .filter((option): option is Record<string, unknown> => Boolean(option) && typeof option === 'object')
      .filter(option => option.label !== '' || option.value !== '')
      .map(option => ({ ...option }))
  }

  function editorDataToSchema(data: EditorData): Record<string, unknown> {
    if (!data)
      return {}

    const formkitInput = data._dollar_formkit
    // The `form` prefix names are aliases: look them up like the `nuxtUI` name, keep the node's own name in the result.
    const lookupInput = typeof formkitInput === 'string' ? formkitInput.replace(/^form(?=[A-Z])/, 'nuxtUI') : formkitInput
    let extraAttrs: Record<string, unknown> = {}

    if (data.attrs && Array.isArray(data.attrs) && data.attrs.length > 0) {
      const mapped = data.attrs
        .filter(entry => entry && typeof entry === 'object' && entry.attrKey)
        .map(entry => [entry.attrKey as string, parseAttrValue(entry.attrValue)] as [string, unknown])

      extraAttrs = Object.fromEntries(mapped)
    }

    const defaultObject = {
      readonly: data.readonly === true ? true : undefined,
      disabled: data.disabled === true ? true : undefined,
      preserve: data.preserve === true ? true : undefined,
    }

    const outerClass = data.outerClass ? String(data.outerClass).trim() : undefined
    const wrapperClass = data.wrapperClass ? String(data.wrapperClass).trim() : undefined
    const innerClass = data.innerClass ? String(data.innerClass).trim() : undefined

    const schemaAttrs = data._schemaAttrs && typeof data._schemaAttrs === 'object' && !Array.isArray(data._schemaAttrs)
      ? data._schemaAttrs
      : undefined

    const undefinedObject = {
      attrs: schemaAttrs,
      _schemaAttrs: undefined,
      schemaResultFormKey: undefined,
      _dollar_formkit: undefined,
      section: undefined,
      slots: undefined,
    }

    const useOptions = lookupInput ? inputNamesWithOptions.includes(lookupInput) : false
    const useLegend = lookupInput ? inputNamesWithLegend.includes(lookupInput) : false

    const result: Record<string, unknown> = {
      ...data,
      $formkit: formkitInput,
      ...extraAttrs,
      ...undefinedObject,
      ...defaultObject,
      outerClass,
      wrapperClass,
      innerClass,
      // Cloned (not the same array/objects as `data.options`) so nothing
      // downstream - the live preview's own rendered Select, `JSON.stringify`
      // for the debug/copy views - can ever mutate the editor form's own
      // repeater value by touching a shared reference. Also drops rows the
      // user hasn't finished filling in yet, which Nuxt UI's Select/SelectMenu
      // otherwise reject for having an empty `value`.
      options: useOptions ? sanitizeOptions(data.options) : undefined,
      label: useLegend ? undefined : data.label,
      legend: useLegend ? data.legend : undefined,
    }

    // cleanup empty values so the generated schema stays tidy
    for (const key in result) {
      const value = result[key]
      if (typeof value === 'string' && value.trim().length === 0)
        result[key] = undefined
    }

    return result
  }

  function editorDataToJson(data: EditorData): string {
    if (!data)
      return '{}'
    return JSON.stringify(editorDataToSchema(data))
  }

  // Single-quoted JS string literal; backslashes, quotes and newlines escaped so the output compiles.
  function quote(value: string): string {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, '\\\'').replace(/\n/g, '\\n').replace(/\r/g, '\\r')}'`
  }

  function valueToCode(value: unknown): string {
    if (Array.isArray(value))
      return `[${value.map(valueToCode).join(', ')}]`
    if (value && typeof value === 'object')
      return objectToString(value as Record<string, unknown>)
    if (typeof value === 'string')
      return quote(value)
    return String(value)
  }

  function objectToString(data: Record<string, unknown>): string {
    if (!data)
      return '{}'

    const entries = Object.entries(data)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => `${/^[A-Z_$][\w$]*$/i.test(key) ? key : quote(key)}: ${valueToCode(value)}`)
    return `{ ${entries.join(', ')} }`
  }

  function editorDataToCode(data: EditorData): string {
    if (!data)
      return '{}'

    try {
      const jsonData = editorDataToJson(data)
      return objectToString(JSON.parse(jsonData))
    }
    catch (error) {
      logError('Error in editorDataToCode:', error)
      return '{}'
    }
  }

  function schemaToEditorData(schema: Record<string, unknown>): EditorData {
    if (!schema)
      return {}

    const { attrs, ...rest } = schema
    // A real FormKit `attrs` object can't live under `attrs` (the editor's key/value list); park it for the way back.
    const isAttrsObject = attrs && typeof attrs === 'object' && !Array.isArray(attrs)
    return {
      ...rest,
      _dollar_formkit: schema.$formkit as string | undefined,
      ...(isAttrsObject ? { _schemaAttrs: attrs as Record<string, unknown> } : {}),
    }
  }

  return {
    inputNames,
    outputNames,
    inputNamesWithOptions,
    inputNamesWithLegend,
    editorDataToSchema,
    editorDataToJson,
    editorDataToCode,
    schemaToEditorData,
  }
}

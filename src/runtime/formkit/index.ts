import type { FormKitMultiStepSlots, FormKitStepSlots } from '@formkit/addons'
import type { FormKitBaseSlots, FormKitInputs } from '@formkit/inputs'
import type {
  CalendarSlots,
  CheckboxSlots,
  CheckboxGroupSlots,
  EditorSlots,
  FileUploadSlots,
  RadioGroupSlots,
  InputSlots,
  TextareaSlots,
  SelectSlots,
  SelectMenuSlots,
  InputDateSlots,
  InputMenuSlots,
  InputNumberSlots,
  InputRatingSlots,
  InputTagsSlots,
  InputTimeSlots,
  ListboxSlots,
  PinInputSlots,
  SwitchSlots,
  ToggleSlots,
  ToggleGroupSlots,
  TreeSlots,
} from '@nuxt/ui'
import type { FileUploader } from '../utils/uploadFile'

// Re-export all definitions for external use
export * from './createNuxtUiFormkitConfig'
export * from './definitions'
export * from './plugins'

/**
 * Keeps all slots from 1st argument, add any slots from 2nd type which do not collide with the 1st's names.
 */
type MergeSlots<A, B> = A & Omit<B, keyof A>

/**
 * The `options` list of the list-based types (mapped to the Nuxt UI `items` prop). Declared explicitly because
 * FormKit types `options` as `undefined` (`FormKitConditionalProps`) on every input type that does not declare it.
 */
type NuxtUIOptions = unknown[]

/**
 * Input props of every `nuxtUI` type. Also the source of the `form` types, see `FormAliases`.
 */
type NuxtUIInputProps = {
  // Input Components
  nuxtUICalendar: {
    type: 'nuxtUICalendar'
  }
  nuxtUICheckbox: {
    type: 'nuxtUICheckbox'
  }
  nuxtUICheckboxGroup: {
    type: 'nuxtUICheckboxGroup'
    options?: NuxtUIOptions
  }
  nuxtUIColorPicker: {
    type: 'nuxtUIColorPicker'
  }
  nuxtUIEditor: {
    type: 'nuxtUIEditor'
  }
  nuxtUIFileUpload: {
    type: 'nuxtUIFileUpload'
    /** Uploads each file as soon as it is picked, with progress. See `createXhrUploader`. */
    upload?: FileUploader
    /** Called with each file's response once its upload succeeds. */
    uploadDone?: (file: File, result: unknown) => void
  }
  nuxtUIInput: {
    type: 'nuxtUIInput'
  }
  nuxtUIInputDate: {
    type: 'nuxtUIInputDate'
  }
  nuxtUIInputMenu: {
    type: 'nuxtUIInputMenu'
    options?: NuxtUIOptions
  }
  nuxtUIInputNumber: {
    type: 'nuxtUIInputNumber'
  }
  nuxtUIInputRating: {
    type: 'nuxtUIInputRating'
  }
  nuxtUIInputTags: {
    type: 'nuxtUIInputTags'
  }
  nuxtUIInputTime: {
    type: 'nuxtUIInputTime'
  }
  nuxtUIListbox: {
    type: 'nuxtUIListbox'
    options?: NuxtUIOptions
  }
  nuxtUIMultiStep: {
    type: 'nuxtUIMultiStep'
  }
  nuxtUIPinInput: {
    type: 'nuxtUIPinInput'
  }
  nuxtUIRadioGroup: {
    type: 'nuxtUIRadioGroup'
    options?: NuxtUIOptions
  }
  nuxtUIRepeater: {
    type: 'nuxtUIRepeater'
  }
  nuxtUISelect: {
    type: 'nuxtUISelect'
    options?: NuxtUIOptions
  }
  nuxtUISelectMenu: {
    type: 'nuxtUISelectMenu'
    options?: NuxtUIOptions
  }
  nuxtUISlider: {
    type: 'nuxtUISlider'
  }
  nuxtUIStep: {
    type: 'nuxtUIStep'
  }
  nuxtUISwitch: {
    type: 'nuxtUISwitch'
  }
  nuxtUITextarea: {
    type: 'nuxtUITextarea'
  }
  nuxtUIToggle: {
    type: 'nuxtUIToggle'
  }
  nuxtUIToggleGroup: {
    type: 'nuxtUIToggleGroup'
    options?: NuxtUIOptions
  }
  nuxtUITree: {
    type: 'nuxtUITree'
    options?: NuxtUIOptions
  }
  // Output Components
  nuxtUIOutputEditor: {
    type: 'nuxtUIOutputEditor'
  }
  nuxtUIOutputText: {
    type: 'nuxtUIOutputText'
  }
  nuxtUIOutputBoolean: {
    type: 'nuxtUIOutputBoolean'
  }
  nuxtUIOutputDate: {
    type: 'nuxtUIOutputDate'
  }
  nuxtUIOutputLink: {
    type: 'nuxtUIOutputLink'
  }
  nuxtUIOutputNumber: {
    type: 'nuxtUIOutputNumber'
  }
  nuxtUIOutputList: {
    type: 'nuxtUIOutputList'
  }
  nuxtUIOutputProgress: {
    type: 'nuxtUIOutputProgress'
  }
  nuxtUIOutputProgressGroup: {
    type: 'nuxtUIOutputProgressGroup'
  }
  nuxtUIOutputRating: {
    type: 'nuxtUIOutputRating'
  }
  nuxtUIOutputUser: {
    type: 'nuxtUIOutputUser'
  }
  nuxtUIOutputAvatar: {
    type: 'nuxtUIOutputAvatar'
  }
  nuxtUIOutputBadge: {
    type: 'nuxtUIOutputBadge'
  }
}

/**
 * Slots of every `nuxtUI` type. Also the source of the `form` types, see `FormAliases`.
 */
type NuxtUIInputSlots<Props extends FormKitInputs<Props>> = {
  nuxtUICalendar: MergeSlots<FormKitBaseSlots<Props>, CalendarSlots>
  nuxtUICheckbox: MergeSlots<FormKitBaseSlots<Props>, CheckboxSlots>
  nuxtUICheckboxGroup: MergeSlots<FormKitBaseSlots<Props>, CheckboxGroupSlots>
  // FUColorPicker and FUSlider forward no slots of their own, only the FormKit base slots.
  nuxtUIColorPicker: FormKitBaseSlots<Props>
  nuxtUIEditor: MergeSlots<FormKitBaseSlots<Props>, EditorSlots>
  nuxtUIFileUpload: MergeSlots<FormKitBaseSlots<Props>, FileUploadSlots>
  nuxtUIInput: MergeSlots<FormKitBaseSlots<Props>, InputSlots>
  nuxtUIInputDate: MergeSlots<FormKitBaseSlots<Props>, InputDateSlots>
  nuxtUIInputMenu: MergeSlots<FormKitBaseSlots<Props>, InputMenuSlots>
  nuxtUIInputNumber: MergeSlots<FormKitBaseSlots<Props>, InputNumberSlots>
  nuxtUIInputRating: MergeSlots<FormKitBaseSlots<Props>, InputRatingSlots>
  nuxtUIInputTags: MergeSlots<FormKitBaseSlots<Props>, InputTagsSlots>
  nuxtUIInputTime: MergeSlots<FormKitBaseSlots<Props>, InputTimeSlots>
  nuxtUIListbox: MergeSlots<FormKitBaseSlots<Props>, ListboxSlots>
  nuxtUIMultiStep: MergeSlots<FormKitBaseSlots<Props>, FormKitMultiStepSlots<Props>>
  nuxtUIPinInput: MergeSlots<FormKitBaseSlots<Props>, PinInputSlots>
  nuxtUIRadioGroup: MergeSlots<FormKitBaseSlots<Props>, RadioGroupSlots>
  nuxtUIRepeater: FormKitBaseSlots<Props>
  nuxtUISelect: MergeSlots<FormKitBaseSlots<Props>, SelectSlots>
  nuxtUISelectMenu: MergeSlots<FormKitBaseSlots<Props>, SelectMenuSlots>
  nuxtUISlider: FormKitBaseSlots<Props>
  nuxtUIStep: MergeSlots<FormKitBaseSlots<Props>, FormKitStepSlots<Props>>
  nuxtUISwitch: MergeSlots<FormKitBaseSlots<Props>, SwitchSlots>
  nuxtUITextarea: MergeSlots<FormKitBaseSlots<Props>, TextareaSlots>
  nuxtUIToggle: MergeSlots<FormKitBaseSlots<Props>, ToggleSlots>
  nuxtUIToggleGroup: MergeSlots<FormKitBaseSlots<Props>, ToggleGroupSlots>
  nuxtUITree: MergeSlots<FormKitBaseSlots<Props>, TreeSlots>
}

/**
 * Mirrors the `nuxtUI` entries of a props/slots record under the `form` prefix (`nuxtUIInput` -> `formInput`),
 * including the literal `type` of the props, so both names are typed the same.
 */
type FormAliases<T> = {
  [K in keyof T as K extends `nuxtUI${infer Rest}` ? `form${Rest}` : never]:
  K extends `nuxtUI${infer Rest}`
    ? T[K] extends { type: string } ? Omit<T[K], 'type'> & { type: `form${Rest}` } : T[K]
    : never
}

declare module '@formkit/inputs' {
  interface FormKitInputProps<Props extends FormKitInputs<Props>> extends NuxtUIInputProps, FormAliases<NuxtUIInputProps> {}

  interface FormKitInputSlots<Props extends FormKitInputs<Props>> extends NuxtUIInputSlots<Props>, FormAliases<NuxtUIInputSlots<Props>> {}
}

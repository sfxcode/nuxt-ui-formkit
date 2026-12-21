import type { FormKitInputs } from '@formkit/inputs'
import { createInput } from '@formkit/vue'
import FUOutputTemperature from './FUOutputTemperature.vue'

// The default export is the definition; `nuxtUiFormkit.inputs` maps a type name to this file.
export default createInput(FUOutputTemperature, {
  props: ['unit', 'warnAbove'],
  family: 'NuxtUIOutput',
})

// Types for <FormKit type="temperature" ...>, the same way the module types its own inputs.
declare module '@formkit/inputs' {
  interface FormKitInputProps<Props extends FormKitInputs<Props>> {
    temperature: { type: 'temperature', value?: number, unit?: string, warnAbove?: number }
  }
}

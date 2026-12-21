import type { FormKitInputs } from '@formkit/inputs'
import { createInput } from '@formkit/vue'
import FUCounter from './FUCounter.vue'

// A custom input definition. `props` is the whitelist of FormKit props handed to the component through
// `context` (anything else is a plain attribute). Registered in nuxt.config.ts: `inputs: { counter: '~/formkit/counter' }`.
export default createInput(FUCounter, {
  props: ['step', 'min', 'max'],
})

declare module '@formkit/inputs' {
  interface FormKitInputProps<Props extends FormKitInputs<Props>> {
    counter: { type: 'counter', value?: number, step?: number, min?: number, max?: number }
  }
}

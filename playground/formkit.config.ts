// formkit.config.ts
import type { DefaultConfigOptions } from '@formkit/vue'
import { de, en, fr } from '@formkit/i18n'
import { createAutoAnimatePlugin } from '../src/runtime/formkit/plugins'

// Only the app's own settings live here. The nuxtUI inputs and outputs, the asterisk plugin, the
// file rules and (with `nuxtUiFormkit.multiStep` in nuxt.config.ts) the multi-step plugin are
// registered by the module itself (`autoRegister`) and merged under this config.
const config: DefaultConfigOptions = {
  // The active locale is not set here on purpose: it follows Nuxt UI's (`localeSync`), see the
  // locale switcher in app.vue. Setting `locale` would pin FormKit to it.
  locales: { en, de, fr },
  // ignore FormKit iconLoader since we use our own icons and don't want to load the default ones
  iconLoader: (_) => {
    return undefined
  },
  plugins: [
    createAutoAnimatePlugin(
      {
        /* optional AutoAnimate config */
        // default:
        duration: 250,
        easing: 'ease-in-out',
      },
      {
        /* optional animation targets object */
        // default:
        global: ['outer', 'inner'],
        form: ['form'],
        nuxtUIRepeater: ['input'],
      },
    ),
  ],
}

export default config

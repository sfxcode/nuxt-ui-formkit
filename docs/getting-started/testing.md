---
title: Testing
description: How to test components that use Nuxt UI FormKit inputs with Vitest and Nuxt's test utilities.
---

# Testing

The inputs render real Nuxt UI components, which need a Nuxt runtime (auto-imports, Tailwind variants, the icon and locale providers). Plain `@vue/test-utils` mounts fail on them: use [`@nuxt/test-utils`](https://nuxt.com/docs/getting-started/testing) with its `nuxt` Vitest environment, so `mountSuspended` mounts inside your app, with the module's registration and your `formkit.config.ts`.

```typescript
// vitest.config.ts
import { defineVitestProject } from '@nuxt/test-utils/config'

export default {
  test: {
    projects: [
      await defineVitestProject({
        test: { name: 'nuxt', environment: 'nuxt', include: ['test/**/*.nuxt.test.ts'] },
      }),
    ],
  },
}
```

```typescript
// test/signup.nuxt.test.ts
import { describe, expect, it, vi } from 'vitest'
import { mountSuspended } from '@nuxt/test-utils/runtime'
import SignupForm from '~/components/SignupForm.vue'

describe('SignupForm', () => {
  it('shows the validation message', async () => {
    const wrapper = await mountSuspended(SignupForm)
    await wrapper.find('input').setValue('not-an-email')
    // Validation is asynchronous: wait for the DOM, do not sleep.
    await vi.waitFor(() => expect(wrapper.text()).toContain('valid email'))
  })
})
```

## What to know

- **Wait, do not sleep.** FormKit validates and commits asynchronously. Wrap assertions in `vi.waitFor(...)`.
- **Inputs outside a `<UApp>`:** some Nuxt UI components (the tooltip provider in `UEditor`, for example) need `UApp` around them. Wrap them: `h(UApp, () => h(FormKit, { type: 'nuxtUIEditor' }))` with `UApp` imported from `#components`.
- **Submitting:** `useFormKitForm(id).submit()` and `submitForm(id)` look the form up in the document, so mount with `attachTo: document.body` and unmount at the end of the test.
- **The locale:** the validation messages follow the `UApp` locale. Mount `UApp` with `:locale="de"` (from `@nuxt/ui/locale`) to test another language; the language must be in `nuxtUiFormkit.locales`.
- **`setProps` does not reach a FormKit input** mounted through `mountSuspended`; remount, or drive the value through the form.
- **A single input without the app:** `mountSuspended(FormKit, { props: { type: 'nuxtUIInput', ... }, global: { plugins: [[plugin, defaultConfig({ inputs: { nuxtUIInput: nuxtUIInputDefinition } })]] } })` with the definition from `@sfxcode/nuxt-ui-formkit/definitions` mounts exactly that input.
- **Pure helpers need no Nuxt:** `mergeFormValue`, `diffFormValue`, `fileRules` and the other `/utils` exports are plain functions.

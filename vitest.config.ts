import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineVitestProject } from '@nuxt/test-utils/config'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Vite 8 hands the virtual `nuxt-vitest-app-entry` module's importer to the
// resolver as a root-relative `/node_modules/...` id, so its sibling imports
// (`./error.js`, `./nuxt.js`, ...) can't be found. Resolve them against the
// real file location instead.
const fixNuxtVitestEntryImports = {
  name: 'fix-nuxt-vitest-app-entry-imports',
  enforce: 'pre' as const,
  resolveId(id: string, importer?: string) {
    if (!id.startsWith('./') || !importer?.includes('nuxt-vitest-app-entry'))
      return null
    const cleaned = importer.split('?')[0]!
    const real = cleaned.startsWith('/node_modules/')
      ? resolve(fileURLToPath(new URL('.', import.meta.url)), `.${cleaned}`)
      : cleaned
    return resolve(dirname(real), id)
  },
}

export default defineConfig({
  test: {
    projects: [
      {
        plugins: [vue()],
        // Nuxt defines `import.meta.dev`; plain Vitest does not.
        define: { 'import.meta.dev': 'true' },
        test: {
          name: 'unit',
          exclude: ['**/node_modules/**', 'test/**/*.nuxt.test.ts'],
        },
      },
      // Nuxt UI components (UButton, UInput, ...) read `useAppConfig` from
      // Nuxt's virtual `#imports` module, which only exists inside a running
      // Nuxt app - so any test that mounts a FU*.vue wrapper (or a schema
      // referencing a Nuxt UI component) runs in a real Nuxt context via
      // @nuxt/test-utils, pointed at playground/ where this module is wired up.
      defineVitestProject({
        plugins: [fixNuxtVitestEntryImports],
        test: {
          name: 'nuxt',
          include: ['test/**/*.nuxt.test.ts'],
          isolate: false,
          environmentOptions: {
            nuxt: {
              rootDir: fileURLToPath(new URL('./playground', import.meta.url)),
              // Reuse the jsdom devDependency already in the project instead
              // of adding happy-dom (the environment's default) as a second
              // DOM implementation.
              domEnvironment: 'jsdom',
              // @nuxt/test-utils auto-detects this from the h3 version Nitro
              // resolves to and defaults to `2` here, which requires a
              // dynamic `import('h3-next/generic')` - `h3-next` is a real,
              // currently-malicious package on the npm registry (unrelated
              // to h3 itself; a naming collision with the internal alias
              // Nuxt/test-utils authors use during h3 v2's RC period), so it
              // must never be added as a dependency. Forcing `1` here keeps
              // this project on the mock-fetch implementation that only
              // needs the already-installed, real `h3` package.
              h3Version: 1,
            },
          },
        },
      }),
    ],
  },
})

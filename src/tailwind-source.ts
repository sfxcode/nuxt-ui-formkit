/**
 * Build the Tailwind `@source` directive for the runtime dir. Backslashes (Windows) are
 * normalised to forward slashes, since CSS would read them inside a string as escapes.
 * Covers `.vue` plus the `.ts` (src) / `.js` / `.mjs` (dist) files, because some utilities
 * only appear in runtime composables and plugins.
 */
export function runtimeSourceDirective(runtimeDir: string): string {
  return `@source "${runtimeDir.replace(/\\/g, '/')}/**/*.{vue,js,mjs,ts}";`
}

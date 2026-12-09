// Every message this module prints carries the same prefix, so a consumer can
// tell it from their own and from FormKit's. Internal - not re-exported.
const PREFIX = '[nuxt-ui-formkit]'

export function warn(message: string): void {
  console.warn(`${PREFIX} ${message}`)
}

export function error(message: string, cause?: unknown): void {
  if (cause === undefined)
    console.error(`${PREFIX} ${message}`)
  else
    console.error(`${PREFIX} ${message}`, cause)
}

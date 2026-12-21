import type { FormKitNode } from '@formkit/core'

const UNITS: Record<string, number> = { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3 }

/** Parses `5242880`, `'5MB'`, `'512 kb'` into bytes. Returns `NaN` when unparsable. */
export function parseFileSize(input: string | number): number {
  if (typeof input === 'number')
    return input
  const match = /^(\d+(?:\.\d+)?)\s?(b|kb|mb|gb)?$/i.exec(String(input).trim())
  if (!match)
    return Number.NaN
  return Math.round(Number(match[1]) * UNITS[(match[2] ?? 'b').toLowerCase()]!)
}

export function formatFileSize(bytes: number): string {
  if (bytes >= UNITS.gb!)
    return `${+(bytes / UNITS.gb!).toFixed(1)} GB`
  if (bytes >= UNITS.mb!)
    return `${+(bytes / UNITS.mb!).toFixed(1)} MB`
  if (bytes >= UNITS.kb!)
    return `${+(bytes / UNITS.kb!).toFixed(1)} KB`
  return `${bytes} B`
}

function filesOf(value: unknown): File[] {
  const list = Array.isArray(value) ? value : [value]
  return list.filter((v): v is File => typeof File !== 'undefined' && v instanceof File)
}

// FormKit's default `skipEmpty` treats a File (no own enumerable keys) as empty
// and would skip every rule below, so each one opts out and handles "no file" itself.
function sizeRule(test: (size: number, limit: number) => boolean) {
  const rule = (node: FormKitNode, limit: string) => {
    const bytes = parseFileSize(limit)
    return Number.isNaN(bytes) || filesOf(node.value).every(f => test(f.size, bytes))
  }
  rule.skipEmpty = false
  return rule
}

const maxFiles = (node: FormKitNode, limit: string) => filesOf(node.value).length <= Number(limit)
maxFiles.skipEmpty = false

/**
 * FormKit rules for file inputs: `maxFileSize:5MB`, `minFileSize:10kb`, `maxFiles:3`.
 * Sizes accept bytes or a `b|kb|mb|gb` suffix.
 */
export const fileRules = {
  maxFileSize: sizeRule((size, limit) => size <= limit),
  minFileSize: sizeRule((size, limit) => size >= limit),
  maxFiles,
}

export const fileRuleMessages = {
  en: {
    validation: {
      maxFileSize: ({ args }: { args: string[] }) => `Files must be smaller than ${formatFileSize(parseFileSize(args[0] ?? 0))}.`,
      minFileSize: ({ args }: { args: string[] }) => `Files must be at least ${formatFileSize(parseFileSize(args[0] ?? 0))}.`,
      maxFiles: ({ args }: { args: string[] }) => `Select at most ${args[0]} files.`,
    },
  },
}

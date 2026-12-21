import type { FormKitNode } from '@formkit/core'
import { warn } from './log'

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

// An unparsable limit (`5M`, `5MiB`, `1TB`, a missing or extra argument, a comma in the
// number which FormKit splits into two arguments) must not silently disable the rule:
// the rule fails closed, so the mistake shows up as a rejected file, and warns once.
const warned = new Set<string>()
function invalidLimit(rule: string, args: unknown[]): false {
  const key = `${rule}:${args.join(',')}`
  if (!warned.has(key)) {
    warned.add(key)
    warn(`Invalid limit for the "${rule}" rule: "${args.join(',')}". Use one value, e.g. ${rule === 'maxFiles' ? 'maxFiles:3' : `${rule}:5MB (b, kb, mb or gb)`}. The rule rejects every file until this is fixed.`)
  }
  return false
}

// `skipEmpty` is off so each rule decides itself what "no file selected" means: valid.
function sizeRule(name: string, test: (size: number, limit: number) => boolean) {
  const rule = (node: FormKitNode, ...args: string[]) => {
    const bytes = args.length === 1 ? parseFileSize(args[0]!) : Number.NaN
    if (Number.isNaN(bytes))
      return invalidLimit(name, args)
    return filesOf(node.value).every(f => test(f.size, bytes))
  }
  rule.skipEmpty = false
  return rule
}

const maxFiles = (node: FormKitNode, ...args: string[]) => {
  const limit = args.length === 1 && /^\d+$/.test(args[0]!.trim()) ? Number(args[0]) : Number.NaN
  if (Number.isNaN(limit))
    return invalidLimit('maxFiles', args)
  return filesOf(node.value).length <= limit
}
maxFiles.skipEmpty = false

/**
 * FormKit rules for file inputs: `maxFileSize:5MB`, `minFileSize:10kb`, `maxFiles:3`.
 * Sizes accept bytes or a `b|kb|mb|gb` suffix.
 */
export const fileRules = {
  maxFileSize: sizeRule('maxFileSize', (size, limit) => size <= limit),
  minFileSize: sizeRule('minFileSize', (size, limit) => size >= limit),
  maxFiles,
}

type MessageContext = { args: string[] }
const sizeOf = ({ args }: MessageContext) => {
  const bytes = parseFileSize(args[0] ?? Number.NaN)
  return Number.isNaN(bytes) ? String(args[0]) : formatFileSize(bytes)
}

/** Messages for `fileRules`, per locale. Merge into your own `messages` with `createNuxtUiFormkitConfig({ messages })`. */
export const fileRuleMessages = {
  en: {
    validation: {
      maxFileSize: (c: MessageContext) => `Files must be smaller than ${sizeOf(c)}.`,
      minFileSize: (c: MessageContext) => `Files must be at least ${sizeOf(c)}.`,
      maxFiles: ({ args }: MessageContext) => `Select at most ${args[0]} files.`,
    },
  },
  de: {
    validation: {
      maxFileSize: (c: MessageContext) => `Dateien dürfen höchstens ${sizeOf(c)} groß sein.`,
      minFileSize: (c: MessageContext) => `Dateien müssen mindestens ${sizeOf(c)} groß sein.`,
      maxFiles: ({ args }: MessageContext) => `Bitte höchstens ${args[0]} Dateien auswählen.`,
    },
  },
  fr: {
    validation: {
      maxFileSize: (c: MessageContext) => `Les fichiers ne doivent pas dépasser ${sizeOf(c)}.`,
      minFileSize: (c: MessageContext) => `Les fichiers doivent faire au moins ${sizeOf(c)}.`,
      maxFiles: ({ args }: MessageContext) => `Sélectionnez au maximum ${args[0]} fichiers.`,
    },
  },
}

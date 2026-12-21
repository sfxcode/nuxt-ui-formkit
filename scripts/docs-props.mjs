// Keeps the "Accepted props" line under every input and output section of the component docs in step with the
// `props` whitelist of its definition (a prop that is not in the list never reaches the Nuxt UI component, it
// becomes a plain attribute). `node scripts/docs-props.mjs` rewrites the docs; test/docs-props.test.ts fails when
// they are out of date.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => readFileSync(resolve(root, path), 'utf-8')

export const PREFIX = '**Accepted props:**'
export const pages = [
  { file: 'docs/components/inputs.md', definitions: 'src/runtime/formkit/definitions/input.ts' },
  { file: 'docs/components/outputs.md', definitions: 'src/runtime/formkit/definitions/output.ts' },
]

/** `{ nuxtUIInput: ['inputType', 'size', ...] }` read from the `props: [...]` of each exported definition. */
export function definitionProps(path) {
  const source = read(path)
  const result = {}
  for (const chunk of source.split(/^export const /m).slice(1)) {
    const name = chunk.match(/^(nuxtUI\w+?)Definition\b/)?.[1]
    const list = chunk.match(/props:\s*\[(.*?)\]/s)?.[1]
    if (name && list !== undefined)
      result[name] = [...list.matchAll(/'(\w+)'/g)].map(match => match[1])
  }
  return result
}

export function acceptedLine(props) {
  const list = props.map(prop => `\`${prop}\``).join(', ')
  return `${PREFIX} ${list}. Anything else you set is not passed to the component; FormKit keeps it as a plain attribute.`
}

/** The docs text with the line under each `### nuxtUIXxx` heading set (added or replaced). */
export function withAcceptedLines(markdown, propsByType) {
  const lines = markdown.split('\n')
  const out = []
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]
    out.push(line)
    const type = line.match(/^### (nuxtUI\w+)\s*$/)?.[1]
    if (!type || !propsByType[type])
      continue
    // drop an earlier generated line (and its blank line) right after the heading
    if (lines[index + 1] === '' && lines[index + 2]?.startsWith(PREFIX))
      index += 2
    out.push('', acceptedLine(propsByType[type]))
  }
  return out.join('\n')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const { file, definitions } of pages) {
    const updated = withAcceptedLines(read(file), definitionProps(definitions))
    writeFileSync(resolve(root, file), updated)
    console.log(`updated ${file}`)
  }
}

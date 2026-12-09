import type { AxeResults, Result, RunOptions } from 'axe-core'
import axe from 'axe-core'

/**
 * Rules that cannot give a meaningful answer in jsdom/happy-dom: they need
 * real layout, painting or a rendered viewport.
 */
const ENVIRONMENT_RULES = [
  'color-contrast', // needs computed colours from real rendering
  'color-contrast-enhanced',
  'region', // test fragments are not whole pages with landmarks
  'landmark-one-main',
  'page-has-heading-one',
  'scrollable-region-focusable', // needs real layout/scroll metrics
]

/** Runs axe on a mounted wrapper's element and returns the violations. */
export async function runAxe(
  wrapper: { element: Element },
  options: { disable?: string[], exclude?: string[] } = {},
): Promise<Result[]> {
  const rules: RunOptions['rules'] = {}
  for (const id of [...ENVIRONMENT_RULES, ...(options.disable ?? [])]) rules[id] = { enabled: false }
  const context = options.exclude?.length
    ? { include: [wrapper.element], exclude: options.exclude.map(s => [s]) }
    : wrapper.element
  const results: AxeResults = await axe.run(context as never, { rules })
  return results.violations
}

/** Compact, readable description for assertion failure output. */
export function formatViolations(violations: Result[]): string {
  return violations
    .map(v => `${v.id} (${v.impact}): ${v.help}\n${v.nodes.map(n => `  ${n.target.join(' ')}  ${n.html.slice(0, 140)}`).join('\n')}`)
    .join('\n')
}

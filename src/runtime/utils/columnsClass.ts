export type Columns = 1 | 2 | 3 | 4

// Static lookup: Tailwind only generates classes it can read verbatim, so these
// must never be built from a template string. The `@` variants are container
// queries, answering to the component's own width (see `@container` on the root)
// rather than the window's.
export const COLUMNS_CLASS: Record<Columns, string> = {
  1: '',
  2: '@xl:grid-cols-2',
  3: '@xl:grid-cols-2 @4xl:grid-cols-3',
  4: '@xl:grid-cols-2 @4xl:grid-cols-4',
}

const GRID = 'grid grid-cols-1 gap-x-6 gap-y-3'

/** Grid classes for the form element, or '' when no columns are requested. */
export function columnsFormClass(columns: Columns | undefined): string {
  return columns ? `${GRID} ${COLUMNS_CLASS[columns] ?? ''}`.trim() : ''
}

/** Actions and messages are siblings of the fields; keep them full width. */
export function columnsSpanClass(columns: Columns | undefined): string {
  return columns ? 'col-span-full' : ''
}

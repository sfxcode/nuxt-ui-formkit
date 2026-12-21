// Spans Markdown never treats as prose: fenced code, inline code, link
// destinations, autolinks and indented code (a list item's own indentation is not code).
const PROTECTED = /(```[\s\S]*?```|~~~[\s\S]*?~~~|`+[^`\n]*`+|\]\([^)\n]*\)|<[a-z][a-z0-9+.-]*:[^>\s]*>|^(?: {4}|\t)(?![-*+]\s|\d+[.)]\s).*$)/gm

// `++text++` must stand alone: `C++11 vs C++14` is not underline, and a single `+` may sit inside.
const UNDERLINE = /(?<![\w+])\+\+(?=\S)((?:(?!\+\+)[^\n])*?\S)\+\+(?![\w+])/g

/**
 * The editor serializes underline as `++text++`, which Markdown (and Comark) has no
 * syntax for. Turns it into `<u>`, leaving code and URLs untouched.
 */
export function underlineToHtml(markdown: string): string {
  return markdown
    .split(PROTECTED)
    .map((part, index) => index % 2 === 1 ? part : part.replace(UNDERLINE, '<u>$1</u>'))
    .join('')
}

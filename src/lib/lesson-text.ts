/**
 * The small text format experts write lessons in. Parsed into plain data and
 * rendered as React elements, so nothing in a lesson is ever treated as HTML.
 *
 *   Blank line        new paragraph (a single line break stays a line break)
 *   ## Heading        heading (# and ### also work)
 *   - item / * item   bulleted list
 *   1. item           numbered list
 *   [text](https://…) link (https, http and mailto only; anything else stays text)
 */

export type InlinePart = { kind: 'text'; text: string } | { kind: 'link'; text: string; href: string }

export type TextBlock =
  | { kind: 'heading'; level: 2 | 3; parts: InlinePart[] }
  | { kind: 'paragraph'; lines: InlinePart[][] }
  | { kind: 'list'; ordered: boolean; items: InlinePart[][] }

const HEADING = /^(#{1,3})\s+(.+)$/
const BULLET = /^[-*]\s+(.+)$/
const NUMBERED = /^\d{1,3}[.)]\s+(.+)$/
const LINK = /\[([^\]\n]+)\]\(([^)\s]+)\)/g

function safeHref(raw: string): string | null {
  try {
    const url = new URL(raw)
    return ['https:', 'http:', 'mailto:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export function parseInline(text: string): InlinePart[] {
  const parts: InlinePart[] = []
  let last = 0
  for (const match of text.matchAll(LINK)) {
    const href = safeHref(match[2])
    if (!href) continue
    if (match.index > last) parts.push({ kind: 'text', text: text.slice(last, match.index) })
    parts.push({ kind: 'link', text: match[1], href })
    last = match.index + match[0].length
  }
  if (last < text.length) parts.push({ kind: 'text', text: text.slice(last) })
  return parts
}

export function parseLessonText(source: string): TextBlock[] {
  const blocks: TextBlock[] = []
  let paragraph: string[] = []
  let list: { ordered: boolean; items: string[] } | null = null

  const flush = () => {
    if (paragraph.length) blocks.push({ kind: 'paragraph', lines: paragraph.map(parseInline) })
    if (list) blocks.push({ kind: 'list', ordered: list.ordered, items: list.items.map(parseInline) })
    paragraph = []
    list = null
  }

  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    if (!line) {
      flush()
      continue
    }
    const heading = HEADING.exec(line)
    if (heading) {
      flush()
      blocks.push({ kind: 'heading', level: heading[1].length === 3 ? 3 : 2, parts: parseInline(heading[2]) })
      continue
    }
    const bullet = BULLET.exec(line)
    const numbered = bullet ? null : NUMBERED.exec(line)
    if (bullet || numbered) {
      const ordered = Boolean(numbered)
      if (paragraph.length || (list && list.ordered !== ordered)) flush()
      list ??= { ordered, items: [] }
      list.items.push((bullet ?? numbered)![1])
      continue
    }
    if (list) flush()
    paragraph.push(line)
  }
  flush()
  return blocks
}

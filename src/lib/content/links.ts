/**
 * Link helpers shared by the app (to render links) and the validator (to check them).
 *
 * Convention for links inside content:
 *   - Internal pages: root-relative paths, e.g. [Kanban](/ways-of-working/kanban) or /streams/network#metrics
 *   - External sites: full https:// URLs. They open in a new tab; nothing is fetched automatically.
 *   - Same-page anchors: #section-id
 */

export type LinkKind = 'internal' | 'external' | 'anchor' | 'mailto' | 'invalid'

export function classifyLink(href: string): LinkKind {
  if (href.startsWith('#')) return 'anchor'
  if (href.startsWith('/')) return href.startsWith('//') ? 'invalid' : 'internal'
  if (/^https?:\/\//i.test(href)) return 'external'
  if (/^mailto:/i.test(href)) return 'mailto'
  return 'invalid'
}

/** Strip query and hash so "/streams/network#metrics" checks as "/streams/network". */
export function routeOf(href: string): string {
  const path = href.split(/[?#]/)[0]
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

/**
 * Pull link targets out of Markdown text: inline links [text](target "title") and
 * autolinks <https://...>. Code spans and fenced code blocks are skipped.
 */
export function extractLinks(markdown: string): string[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '')
  const found: string[] = []
  const inline = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g
  const auto = /<((?:https?:\/\/|mailto:)[^>\s]+)>/g
  for (const m of withoutCode.matchAll(inline)) found.push(m[1])
  for (const m of withoutCode.matchAll(auto)) found.push(m[1])
  return found
}

/** Turn heading text into the id the Markdown renderer gives it, so "#first-two-weeks" links work. */
export function headingId(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [text](url) -> text
    .replace(/[*_`~]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

/** The h2 headings of a Markdown body, for an "On this page" list. */
export function listHeadings(markdown: string): { id: string; text: string }[] {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '')
  return [...withoutCode.matchAll(/^##\s+(.+?)\s*#*\s*$/gm)].map((m) => ({
    id: headingId(m[1]),
    text: m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, ''),
  }))
}

/** Ids of the h2/h3 headings in a Markdown body (the ones the renderer anchors). */
export function headingIds(markdown: string): Set<string> {
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, '')
  return new Set([...withoutCode.matchAll(/^#{2,3}\s+(.+?)\s*#*\s*$/gm)].map((m) => headingId(m[1])))
}

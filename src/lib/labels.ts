/** Turn an id like "time-to-restore" into "Time to restore", for ids whose full content is not written yet. */
const UPPER = new Set(['wip', 'okr', 'okrs', 'sre', 'ai', 'it', 'dor', 'dod'])
const SPECIAL: Record<string, string> = { '30': '30', '60': '60', '90': '90' }

export function humanizeId(id: string): string {
  return id
    .split('-')
    .map((w, i) => (UPPER.has(w) ? w.toUpperCase() : SPECIAL[w] ?? (i === 0 ? w[0].toUpperCase() + w.slice(1) : w)))
    .join(' ')
}

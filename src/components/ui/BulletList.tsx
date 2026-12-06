import { Markdown } from './Markdown'

/** List of short content strings. Items may contain inline Markdown (links, bold). */
export function BulletList({ items, ordered = false }: { items: string[]; ordered?: boolean }) {
  const md = items.map((t, i) => (ordered ? `${i + 1}. ${t}` : `- ${t}`)).join('\n')
  return <Markdown>{md}</Markdown>
}

import type { REQUIRED_SNIPPETS } from '../../config/routes'
import { getSnippet } from '../../lib/content/load'
import { Markdown } from './Markdown'

type SnippetId = (typeof REQUIRED_SNIPPETS)[number]

/** Embeds content/snippets/<id>.md. Ids must be listed in REQUIRED_SNIPPETS so the validator checks they exist. */
export function Snippet({ id, className }: { id: SnippetId; className?: string }) {
  const s = getSnippet(id)
  return s ? <Markdown className={className}>{s.body}</Markdown> : null
}

export function snippetTitle(id: SnippetId) {
  return getSnippet(id)?.title ?? ''
}

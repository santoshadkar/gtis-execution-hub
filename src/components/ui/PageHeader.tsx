import { useEffect, type ReactNode } from 'react'
import pages from '../../content/pages.json'
import site from '../../content/site.json'
import type { PageKey } from '../../config/nav'

interface Props {
  pageKey: PageKey
  /** Overrides for sub-pages whose metadata comes from their own content file. */
  title?: string
  summary?: string
  owner?: string
  lastReviewed?: string
  badges?: ReactNode
}

function formatDate(iso: string) {
  const d = new Date(iso + 'T00:00:00')
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Page title block. Owner and "Last reviewed" always come from content metadata. */
export function PageHeader({ pageKey, title, summary, owner, lastReviewed, badges }: Props) {
  const meta = pages[pageKey]
  const reviewed = lastReviewed ?? meta.lastReviewed
  const heading = title ?? meta.title

  // Each page gets its own browser tab title, so tabs, history and screen readers can tell pages apart.
  useEffect(() => {
    document.title = pageKey === 'home' ? site.name : `${heading} · ${site.name}`
  }, [heading, pageKey])
  return (
    <header className="mb-8 border-b border-line pb-6">
      <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{heading}</h1>
      <p className="mt-2 max-w-3xl text-muted">{summary ?? meta.summary}</p>
      {badges && <div className="mt-3 flex flex-wrap gap-2">{badges}</div>}
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted">
        <div className="flex gap-1.5">
          <dt className="font-medium">Owner:</dt>
          <dd>{owner ?? meta.owner}</dd>
        </div>
        <div className="flex gap-1.5">
          <dt className="font-medium">Last reviewed:</dt>
          <dd>
            <time dateTime={reviewed}>{formatDate(reviewed)}</time>
          </dd>
        </div>
      </dl>
    </header>
  )
}

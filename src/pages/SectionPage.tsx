import { Wrench } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { RecommendedTag } from '../components/ui/RecommendedTag'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import type { PageKey } from '../config/nav'
import { docPath, type DocCollectionKey, type REQUIRED_SNIPPETS } from '../config/routes'
import { getDocs, PAGES, ROLE_LIST } from '../lib/content/load'

export interface SectionTool {
  to: string
  /** pages.json key holding the tool's title and summary. */
  pageKey: keyof typeof PAGES
}

interface Props {
  pageKey: PageKey
  collection: DocCollectionKey
  intro: (typeof REQUIRED_SNIPPETS)[number]
  tools?: SectionTool[]
}

/** Landing page for a Markdown section: intro, numbered list of its pages, and its tools. */
export function SectionPage({ pageKey, collection, intro, tools = [] }: Props) {
  const docs = getDocs(collection)
  const roleShort = (id: string) => ROLE_LIST.find((r) => r.id === id)?.short ?? id

  return (
    <>
      <PageHeader pageKey={pageKey} />
      <Snippet id={intro} className="mb-8" />

      {tools.length > 0 && (
        <section aria-labelledby="tools-heading" className="mb-10">
          <h2 id="tools-heading" className="mb-3 text-lg font-semibold">
            Tools
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {tools.map((t) => (
              <li key={t.to}>
                <Link
                  to={t.to}
                  className="flex h-full gap-3 rounded-lg border border-accent/50 bg-accent-soft p-4 hover:border-accent"
                >
                  <Wrench aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
                  <span>
                    <span className="font-semibold">{PAGES[t.pageKey].title}</span>
                    <span className="mt-1 block text-sm text-muted">{PAGES[t.pageKey].summary}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="pages-heading">
        <h2 id="pages-heading" className="mb-3 text-lg font-semibold">
          Pages in this section
        </h2>
        <ol className="space-y-3">
          {docs.map((d, i) => (
            <li key={d.slug}>
              <Link
                to={docPath(collection, d.slug)}
                className="group flex gap-4 rounded-lg border border-line bg-surface p-4 hover:border-accent/60"
              >
                <span aria-hidden="true" className="mt-0.5 w-6 shrink-0 text-right font-semibold tabular-nums text-muted">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="font-semibold group-hover:underline">{d.title}</span>
                  <span className="mt-1 block text-sm text-muted">{d.summary}</span>
                  {(d.audience?.length || d.verified === false) && (
                    <span className="mt-2 flex flex-wrap items-center gap-2">
                      <RecommendedTag audience={d.audience} />
                      {d.audience?.length ? (
                        <span className="text-xs text-muted">For: {d.audience.map(roleShort).join(', ')}</span>
                      ) : null}
                      {d.verified === false && <UnverifiedBadge compact />}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { RecommendedTag } from '../components/ui/RecommendedTag'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import { docPath, type DocCollectionKey } from '../config/routes'
import { getDoc, getDocs, ROLE_LIST } from '../lib/content/load'
import { listHeadings } from '../lib/content/links'
import { NotFoundPage } from './NotFoundPage'

/** Any Markdown page from a doc collection (transformation/, coach/, ways-of-working/, ai/). */
export function DocPage({ collection }: { collection: DocCollectionKey }) {
  const { slug = '' } = useParams()
  const doc = getDoc(collection, slug)
  if (!doc) return <NotFoundPage />

  const siblings = getDocs(collection)
  const index = siblings.findIndex((d) => d.slug === doc.slug)
  const prev = siblings[index - 1]
  const next = siblings[index + 1]
  const toc = listHeadings(doc.body)
  const audience = (doc.audience ?? []).map((id) => ROLE_LIST.find((r) => r.id === id)?.short ?? id)

  return (
    <article>
      <PageHeader
        pageKey={collection}
        title={doc.title}
        summary={doc.summary}
        owner={doc.owner}
        lastReviewed={doc.lastReviewed}
        badges={
          audience.length || doc.verified === false ? (
            <>
              <RecommendedTag audience={doc.audience} />
              {audience.length > 0 && (
                <span className="inline-flex items-center rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">
                  For: {audience.join(', ')}
                </span>
              )}
              {doc.verified === false && <UnverifiedBadge />}
            </>
          ) : undefined
        }
      />

      <div className="gap-10 xl:grid xl:grid-cols-[1fr_13rem]">
        <Markdown>{doc.body}</Markdown>
        {toc.length > 2 && (
          <nav aria-label="On this page" className="no-print order-first mb-8 xl:order-last xl:mb-0">
            <div className="rounded-lg border border-line bg-surface p-4 xl:sticky xl:top-20">
              <p className="mb-2 text-sm font-semibold">On this page</p>
              <ul className="space-y-1.5 text-sm">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault()
                        document.getElementById(h.id)?.scrollIntoView()
                      }}
                      className="text-muted hover:text-ink hover:underline"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        )}
      </div>

      {(prev || next) && (
        <nav aria-label="Previous and next pages" className="no-print mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={docPath(collection, prev.slug)} className="group rounded-lg border border-line bg-surface p-4 hover:border-accent/60">
              <span className="flex items-center gap-1 text-xs text-muted">
                <ArrowLeft aria-hidden="true" className="size-3.5" /> Previous
              </span>
              <span className="mt-1 block font-medium group-hover:underline">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to={docPath(collection, next.slug)}
              className="group rounded-lg border border-line bg-surface p-4 text-right hover:border-accent/60"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-muted">
                Next <ArrowRight aria-hidden="true" className="size-3.5" />
              </span>
              <span className="mt-1 block font-medium group-hover:underline">{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  )
}

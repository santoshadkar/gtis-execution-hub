import { ExternalLink } from 'lucide-react'
import { PageHeader } from '../../components/ui/PageHeader'
import { RecommendedTag } from '../../components/ui/RecommendedTag'
import { READING_LIST, ROLE_LIST } from '../../lib/content/load'

export function ReadingListPage() {
  const roleShort = (id: string) => ROLE_LIST.find((r) => r.id === id)?.short ?? id
  return (
    <>
      <PageHeader pageKey="readingList" />
      <ul className="grid gap-4 md:grid-cols-2">
        {READING_LIST.map((b) => (
          <li key={b.title} className="flex flex-col rounded-lg border border-line bg-surface p-5">
            <RecommendedTag audience={b.audience} className="mb-2 self-start" />
            <h2 className="font-semibold">
              {b.url ? (
                <a href={b.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1 hover:underline">
                  {b.title}
                  <ExternalLink aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-muted" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                b.title
              )}
            </h2>
            <p className="text-sm text-muted">{b.author}</p>
            <p className="mt-3 text-sm">{b.why}</p>
            {b.audience?.length ? <p className="mt-auto pt-3 text-xs text-muted">For: {b.audience.map(roleShort).join(', ')}</p> : null}
          </li>
        ))}
      </ul>
    </>
  )
}

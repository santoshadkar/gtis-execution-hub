import { PageHeader } from '../../components/ui/PageHeader'
import { CHANGELOG } from '../../lib/content/load'

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function ChangelogPage() {
  return (
    <>
      <PageHeader pageKey="changelog" />
      <ol className="relative space-y-6 border-l border-line pl-6">
        {CHANGELOG.map((e, i) => (
          <li key={`${e.date}-${e.version ?? i}`} className="relative">
            <span aria-hidden="true" className="absolute -left-[1.85rem] top-1.5 size-3 rounded-full border-2 border-accent bg-surface" />
            <h2 className="font-semibold">
              {e.version ? `Version ${e.version}` : formatDate(e.date)}
              {e.version && <span className="ml-2 text-sm font-normal text-muted">{formatDate(e.date)}</span>}
            </h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {e.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}

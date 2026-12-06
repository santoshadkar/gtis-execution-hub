import { Search } from 'lucide-react'
import { useState } from 'react'
import { PageHeader } from '../../components/ui/PageHeader'
import { GLOSSARY } from '../../lib/content/load'

export const termId = (term: string) => 'term-' + term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function scrollToTerm(term: string) {
  const el = document.getElementById(termId(term))
  el?.scrollIntoView()
  el?.focus()
}

export function GlossaryPage() {
  const [q, setQ] = useState('')
  const sorted = [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term))
  const needle = q.trim().toLowerCase()
  const shown = needle ? sorted.filter((t) => t.term.toLowerCase().includes(needle) || t.definition.toLowerCase().includes(needle)) : sorted
  const letters = [...new Set(sorted.map((t) => t.term[0].toUpperCase()))]

  return (
    <>
      <PageHeader pageKey="glossary" />

      <div className="no-print mb-6 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="text-sm sm:w-72">
          <span className="mb-1 block font-medium">Filter terms</span>
          <span className="relative block">
            <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. WIP, error budget"
              className="w-full rounded-md border border-line bg-canvas py-2 pl-8 pr-3 text-ink"
            />
          </span>
        </label>
        {!needle && (
          <nav aria-label="Jump to letter" className="flex flex-wrap gap-1">
            {letters.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => scrollToTerm(sorted.find((t) => t.term[0].toUpperCase() === l)!.term)}
                className="size-8 rounded-md border border-line text-sm font-medium hover:border-accent/60"
              >
                {l}
              </button>
            ))}
          </nav>
        )}
      </div>

      <p aria-live="polite" className="mb-4 text-sm text-muted">
        {shown.length} of {GLOSSARY.length} terms
      </p>

      <dl className="divide-y divide-line rounded-lg border border-line bg-surface">
        {shown.map((t) => (
          <div key={t.term} id={termId(t.term)} tabIndex={-1} className="scroll-mt-20 p-4 outline-none sm:grid sm:grid-cols-[12rem_1fr] sm:gap-4">
            <dt className="font-semibold">{t.term}</dt>
            <dd className="mt-1 text-sm sm:mt-0">
              {t.definition}
              {t.seeAlso?.length ? (
                <span className="mt-1.5 block text-muted">
                  See also:{' '}
                  {t.seeAlso.map((s, i) => (
                    <span key={s}>
                      {i > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => {
                          setQ('')
                          setTimeout(() => scrollToTerm(s), 0)
                        }}
                        className="text-accent hover:underline"
                      >
                        {s}
                      </button>
                    </span>
                  ))}
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}

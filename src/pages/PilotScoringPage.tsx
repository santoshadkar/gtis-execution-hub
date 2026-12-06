import { Check, ClipboardCopy, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { streamPath } from '../config/routes'
import { PILOT_CRITERIA, STREAMS } from '../lib/content/load'
import { useStoredState } from '../lib/useStoredState'

type Scores = Record<string, Record<string, number>>

const MAX = 5

export function PilotScoringPage() {
  const [stored, setScores] = useStoredState<Scores>('pilotScores', {})
  const [copied, setCopied] = useState(false)

  // Ignore scores for streams or criteria that have since been removed from the content.
  const scores: Scores = useMemo(
    () =>
      Object.fromEntries(
        STREAMS.map((s) => [
          s.id,
          Object.fromEntries(Object.entries(stored[s.id] ?? {}).filter(([c, v]) => PILOT_CRITERIA.some((k) => k.id === c) && v >= 1 && v <= MAX)),
        ]),
      ),
    [stored],
  )

  const maxTotal = PILOT_CRITERIA.reduce((sum, c) => sum + c.weight * MAX, 0)

  const results = STREAMS.map((s) => {
    const row = scores[s.id] ?? {}
    const scored = PILOT_CRITERIA.filter((c) => row[c.id] !== undefined).length
    const total = PILOT_CRITERIA.reduce((sum, c) => sum + (row[c.id] ?? 0) * c.weight, 0)
    return { s, scored, complete: scored === PILOT_CRITERIA.length, pct: maxTotal ? Math.round((total / maxTotal) * 100) : 0 }
  })
  const ranked = results.filter((r) => r.complete).sort((a, b) => b.pct - a.pct)
  const partial = results.filter((r) => r.scored > 0 && !r.complete)

  const setScore = (streamId: string, criterionId: string, value: string) => {
    const row = { ...(scores[streamId] ?? {}) }
    if (value) row[criterionId] = Number(value)
    else delete row[criterionId]
    setScores({ ...scores, [streamId]: row })
  }

  const copyResults = async () => {
    const lines = [
      '## Pilot stream scoring',
      '',
      `| Rank | Stream | Score | ${PILOT_CRITERIA.map((c) => `${c.name} (x${c.weight})`).join(' | ')} |`,
      `| --- | --- | --- | ${PILOT_CRITERIA.map(() => '---').join(' | ')} |`,
      ...ranked.map(
        (r, i) => `| ${i + 1} | ${r.s.name} | ${r.pct}% | ${PILOT_CRITERIA.map((c) => scores[r.s.id][c.id]).join(' | ')} |`,
      ),
      '',
      'Scores 1 to 5, weighted. Percentage is the weighted total out of the maximum possible.',
    ]
    try {
      await navigator.clipboard.writeText(lines.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      /* clipboard blocked: nothing else to do */
    }
  }

  return (
    <>
      <PageHeader pageKey="pilotScoring" />
      <Snippet id="pilot-scoring-help" className="mb-8" />

      <section aria-labelledby="ranking-heading" className="mb-10">
        <h2 id="ranking-heading" className="mb-3 text-xl font-semibold">
          Ranking
        </h2>
        {ranked.length ? (
          <ol className="space-y-2">
            {ranked.map((r, i) => (
              <li key={r.s.id} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
                <span className="w-6 text-right font-semibold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1">
                  <Link to={streamPath(r.s.id)} className="font-medium hover:underline">
                    {r.s.name}
                  </Link>
                  <span aria-hidden="true" className="mt-1.5 block h-2 overflow-hidden rounded-full bg-surface-2">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${r.pct}%` }} />
                  </span>
                </span>
                <ServiceModelBadge model={r.s.serviceModel} />
                <span className="w-12 text-right font-semibold tabular-nums">{r.pct}%</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-lg border border-dashed border-line p-5 text-sm text-muted">
            No stream is fully scored yet. Score a stream on every criterion below to see it ranked.
          </p>
        )}
        {partial.length > 0 && (
          <p className="mt-3 text-sm text-muted">
            Partly scored, not ranked yet: {partial.map((r) => `${r.s.name} (${r.scored}/${PILOT_CRITERIA.length})`).join(', ')}.
          </p>
        )}
        <div className="no-print mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copyResults}
            disabled={!ranked.length}
            className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-ink disabled:opacity-50"
          >
            {copied ? <Check aria-hidden="true" className="size-4" /> : <ClipboardCopy aria-hidden="true" className="size-4" />}
            {copied ? 'Copied' : 'Copy results as Markdown'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all pilot scores saved in this browser?')) setScores({})
            }}
            className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium text-muted hover:text-ink"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Clear all scores
          </button>
          <span role="status" className="sr-only">
            {copied ? 'Results copied to clipboard' : ''}
          </span>
        </div>
      </section>

      <section aria-labelledby="scores-heading">
        <h2 id="scores-heading" className="mb-3 text-xl font-semibold">
          Scores
        </h2>
        <div className="relative overflow-x-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="Scores table, scrolls sideways">
          <table className="w-full min-w-[820px] text-left text-sm">
            <caption className="sr-only">Pilot criteria scores for each stream, 1 to 5</caption>
            <thead className="bg-surface-2 align-bottom">
              <tr>
                <th scope="col" className="sticky left-0 z-10 bg-surface-2 p-3 font-semibold">
                  Stream
                </th>
                {PILOT_CRITERIA.map((c) => (
                  <th key={c.id} scope="col" className="p-2 text-xs font-semibold" title={c.description}>
                    {c.name}
                    <span className="block font-normal text-muted">weight ×{c.weight}</span>
                  </th>
                ))}
                <th scope="col" className="p-3 text-right font-semibold">
                  Score
                </th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.s.id} className="border-t border-line bg-surface">
                  <th scope="row" className="sticky left-0 z-10 bg-surface p-3 font-medium">
                    {r.s.name}
                  </th>
                  {PILOT_CRITERIA.map((c) => (
                    <td key={c.id} className="p-2">
                      <select
                        aria-label={`${r.s.name}: ${c.name}`}
                        value={scores[r.s.id]?.[c.id] ?? ''}
                        onChange={(e) => setScore(r.s.id, c.id, e.target.value)}
                        className="w-16 rounded-md border border-line bg-canvas px-1.5 py-1 text-ink"
                      >
                        <option value="">–</option>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                      </select>
                    </td>
                  ))}
                  <td className="p-3 text-right tabular-nums">
                    {r.complete ? `${r.pct}%` : r.scored ? <span className="text-muted">{r.scored}/{PILOT_CRITERIA.length}</span> : ''}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mb-2 mt-8 font-semibold">What the criteria mean</h3>
        <dl className="grid gap-3 sm:grid-cols-2">
          {PILOT_CRITERIA.map((c) => (
            <div key={c.id} className="rounded-lg border border-line bg-surface p-3">
              <dt className="font-medium">
                {c.name} <span className="text-xs font-normal text-muted">weight ×{c.weight}</span>
              </dt>
              <dd className="mt-1 text-sm text-muted">{c.description}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}

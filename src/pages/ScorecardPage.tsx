import { ArrowDownRight, ArrowRight, ArrowUpRight, Check, ClipboardCopy, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { MetricChart } from '../components/metrics/MetricChart'
import { DirectionHint } from '../components/metrics/MetricMeta'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { metricPath } from '../config/routes'
import { getMetric, getStream, METRICS, STREAMS } from '../lib/content/load'
import { copyText } from '../lib/download'
import {
  defaultPeriods,
  emptyRow,
  withUnit,
  MAX_PERIODS,
  MIN_PERIODS,
  parseValue,
  scorecardMarkdown,
  trend,
  type ScorecardState,
} from '../lib/scorecard'
import { useStoredState } from '../lib/useStoredState'

const START: ScorecardState = { periods: defaultPeriods(), rows: [] }
const input = 'w-20 rounded-md border border-line bg-canvas px-2 py-1 text-right text-sm tabular-nums text-ink'

const VERDICT = {
  better: { icon: ArrowUpRight, text: 'Moving the better way' },
  worse: { icon: ArrowDownRight, text: 'Moving the wrong way' },
  flat: { icon: ArrowRight, text: 'No change' },
  context: { icon: Minus, text: 'Changed; read in context' },
  'not-enough': { icon: Minus, text: 'Enter at least two values to see a trend' },
} as const

export function ScorecardPage() {
  const [stored, setState] = useStoredState<ScorecardState>('scorecard', START)
  const [params, setParams] = useSearchParams()
  const [copied, setCopied] = useState(false)
  const [startStream, setStartStream] = useState('')

  // Drop rows for metrics that no longer exist, and keep every row the same length as the periods.
  const state: ScorecardState = {
    periods: stored.periods?.length ? stored.periods : START.periods,
    rows: (stored.rows ?? [])
      .filter((r) => getMetric(r.id))
      .map((r) => ({ ...r, values: Array.from({ length: stored.periods?.length || START.periods.length }, (_, i) => r.values[i] ?? null) })),
  }
  const n = state.periods.length
  const used = new Set(state.rows.map((r) => r.id))

  const loadStream = (streamId: string) => {
    const s = getStream(streamId)
    if (!s) return
    setState({ periods: state.periods, rows: s.metrics.filter((m) => getMetric(m)).map((m) => emptyRow(m, n)) })
  }

  // Links from stream and metric pages: ?stream=<id> loads that stream's metrics; ?add=<metric> adds one.
  useEffect(() => {
    const streamId = params.get('stream')
    const add = params.get('add')
    if (!streamId && !add) return
    const hasValues = state.rows.some((r) => r.values.some((v) => v !== null))
    if (streamId && (!hasValues || window.confirm('Replace the current scorecard with this stream’s metrics?'))) loadStream(streamId)
    if (add && getMetric(add) && !used.has(add)) setState({ ...state, rows: [...state.rows, emptyRow(add, n)] })
    setParams({}, { replace: true })
    // Run once on arrival only; later edits must not re-apply the link's parameters.
  }, [])

  const updateRow = (id: string, patch: Partial<(typeof state.rows)[number]>) =>
    setState({ ...state, rows: state.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) })

  const setPeriodCount = (count: number) =>
    setState({
      periods: Array.from({ length: count }, (_, i) => state.periods[i] ?? `P${i + 1}`),
      rows: state.rows.map((r) => ({ ...r, values: Array.from({ length: count }, (_, i) => r.values[i] ?? null) })),
    })

  const markdown = scorecardMarkdown(state, (id) => getMetric(id)?.name ?? id, (id) => getMetric(id)?.unit)

  return (
    <>
      <PageHeader pageKey="scorecard" />
      <Snippet id="scorecard-help" className="mb-8" />

      <section aria-labelledby="setup-heading" className="no-print mb-6 rounded-lg border border-line bg-surface p-4">
        <h2 id="setup-heading" className="sr-only">
          Set up the scorecard
        </h2>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex min-w-0 max-w-full flex-wrap items-end gap-2">
            <label className="min-w-0 max-w-full text-sm">
              <span className="mb-1 block font-medium">Start from a stream</span>
              <select value={startStream} onChange={(e) => setStartStream(e.target.value)} className="max-w-full rounded-md border border-line bg-canvas px-2.5 py-2 text-sm text-ink">
                <option value="">Choose a stream</option>
                {STREAMS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={!startStream}
              onClick={() => {
                const hasValues = state.rows.some((r) => r.values.some((v) => v !== null))
                if (!hasValues || window.confirm('Replace the current scorecard with this stream’s metrics?')) loadStream(startStream)
              }}
              className="rounded-md border border-line px-3 py-2 text-sm font-medium hover:border-accent/60 disabled:opacity-50"
            >
              Use its metrics
            </button>
          </div>
          <label className="min-w-0 max-w-full text-sm">
            <span className="mb-1 block font-medium">Add a metric</span>
            <select
              value=""
              onChange={(e) => e.target.value && setState({ ...state, rows: [...state.rows, emptyRow(e.target.value, n)] })}
              className="max-w-full rounded-md border border-line bg-canvas px-2.5 py-2 text-sm text-ink"
            >
              <option value="">Choose a metric</option>
              {METRICS.filter((m) => !used.has(m.id)).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </label>
          <div className="text-sm">
            <span className="mb-1 block font-medium" id="periods-label">
              Periods
            </span>
            <div className="flex items-center gap-1" role="group" aria-labelledby="periods-label">
              <button type="button" aria-label="Remove a period" disabled={n <= MIN_PERIODS} onClick={() => setPeriodCount(n - 1)} className="rounded-md border border-line p-2 disabled:opacity-40">
                <Minus aria-hidden="true" className="size-4" />
              </button>
              <span className="w-8 text-center tabular-nums" aria-live="polite">
                {n}
              </span>
              <button type="button" aria-label="Add a period" disabled={n >= MAX_PERIODS} onClick={() => setPeriodCount(n + 1)} className="rounded-md border border-line p-2 disabled:opacity-40">
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              disabled={!state.rows.length}
              onClick={async () => {
                if (await copyText(markdown)) {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2500)
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-ink disabled:opacity-50"
            >
              {copied ? <Check aria-hidden="true" className="size-4" /> : <ClipboardCopy aria-hidden="true" className="size-4" />}
              {copied ? 'Copied' : 'Copy as Markdown'}
            </button>
            <button
              type="button"
              onClick={() => window.confirm('Clear the scorecard saved in this browser?') && setState(START)}
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-2 text-sm font-medium text-muted hover:text-ink"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Clear
            </button>
            <span role="status" className="sr-only">
              {copied ? 'Scorecard copied to clipboard' : ''}
            </span>
          </div>
        </div>
      </section>

      {state.rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-muted">
          Start from a stream or add a metric to begin.
        </p>
      ) : (
        <>
          <section aria-labelledby="values-heading" className="mb-10">
            <h2 id="values-heading" className="mb-3 text-lg font-semibold">
              Values
            </h2>
            <div className="relative overflow-x-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="Values table, scrolls sideways">
              <table className="w-full text-sm">
                <caption className="sr-only">Metric values per period, with baseline and target</caption>
                <thead className="bg-surface-2">
                  <tr>
                    <th scope="col" className="sticky left-0 z-10 min-w-40 bg-surface-2 p-2 text-left font-semibold">
                      Metric
                    </th>
                    {state.periods.map((p, i) => (
                      <th key={i} scope="col" className="p-2 font-semibold">
                        <input
                          aria-label={`Name of period ${i + 1}`}
                          value={p}
                          onChange={(e) => setState({ ...state, periods: state.periods.map((x, j) => (j === i ? e.target.value : x)) })}
                          className="w-20 rounded border border-transparent bg-transparent px-1 py-0.5 text-center font-semibold hover:border-line focus:border-line"
                        />
                      </th>
                    ))}
                    <th scope="col" className="p-2 font-semibold">Baseline</th>
                    <th scope="col" className="p-2 font-semibold">Target</th>
                    <th scope="col" className="p-2">
                      <span className="sr-only">Remove</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {state.rows.map((r) => {
                    const m = getMetric(r.id)!
                    return (
                      <tr key={r.id} className="border-t border-line bg-surface">
                        <th scope="row" className="sticky left-0 z-10 bg-surface p-2 text-left font-medium">
                          {m.name}
                          {m.unit && <span className="block text-xs font-normal text-muted">{m.unit}</span>}
                        </th>
                        {r.values.map((v, i) => (
                          <td key={i} className="p-1.5 text-center">
                            <input
                              type="number"
                              step="any"
                              inputMode="decimal"
                              aria-label={`${m.name}, ${state.periods[i]}`}
                              value={v ?? ''}
                              onChange={(e) => updateRow(r.id, { values: r.values.map((x, j) => (j === i ? parseValue(e.target.value) : x)) })}
                              className={input}
                            />
                          </td>
                        ))}
                        <td className="p-1.5 text-center">
                          <input type="number" step="any" inputMode="decimal" aria-label={`${m.name}, baseline`} value={r.baseline ?? ''} onChange={(e) => updateRow(r.id, { baseline: parseValue(e.target.value) })} className={input} />
                        </td>
                        <td className="p-1.5 text-center">
                          <input type="number" step="any" inputMode="decimal" aria-label={`${m.name}, target`} value={r.target ?? ''} onChange={(e) => updateRow(r.id, { target: parseValue(e.target.value) })} className={input} />
                        </td>
                        <td className="p-1.5 text-center">
                          <button
                            type="button"
                            aria-label={`Remove ${m.name}`}
                            onClick={() => setState({ ...state, rows: state.rows.filter((x) => x.id !== r.id) })}
                            className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                          >
                            <X aria-hidden="true" className="size-4" />
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="charts-heading">
            <h2 id="charts-heading" className="mb-3 text-lg font-semibold">
              Trends
            </h2>
            <ul className="grid gap-4 md:grid-cols-2">
              {state.rows.map((r) => {
                const m = getMetric(r.id)!
                const t = trend(r.values, m.direction)
                const V = VERDICT[t.verdict]
                return (
                  <li key={r.id} className="rounded-lg border border-line bg-surface p-4">
                    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold">
                        <Link to={metricPath(m.id)} className="hover:underline">
                          {m.name}
                        </Link>
                      </h3>
                      <DirectionHint direction={m.direction} />
                    </div>
                    <p className="mb-2 flex items-center gap-1.5 text-sm">
                      <V.icon aria-hidden="true" className="size-4 shrink-0" />
                      <span>
                        {V.text}
                        {t.verdict !== 'not-enough' && (
                          <span className="text-muted">
                            {' '}
                            ({withUnit(t.first, m.unit)} to {withUnit(t.last, m.unit)})
                          </span>
                        )}
                      </span>
                    </p>
                    <MetricChart periods={state.periods} values={r.values} baseline={r.baseline} target={r.target} unit={m.unit} label={m.name} />
                  </li>
                )
              })}
            </ul>
          </section>
        </>
      )}
    </>
  )
}

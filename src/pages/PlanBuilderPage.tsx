import { Check, ClipboardCopy, Download, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { streamPath } from '../config/routes'
import { buildPlanMarkdown, type PlanInput } from '../lib/coachPlan'
import { COACH_PLAN, getMetric, getStream, STREAMS } from '../lib/content/load'
import { copyText, downloadText, fileSlug } from '../lib/download'
import { humanizeId } from '../lib/labels'
import { useStoredState } from '../lib/useStoredState'

const MAX_GOALS = 3

function todayIso() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function emptyInput(): PlanInput {
  return {
    streamId: STREAMS[0]?.id ?? '',
    startDate: todayIso(),
    cadenceId: COACH_PLAN?.cadences[0]?.id ?? '',
    coach: '',
    lead: '',
    answers: {},
    goals: [],
    notes: '',
  }
}

const field = 'w-full rounded-md border border-line bg-canvas px-3 py-2 text-ink'
const labelCls = 'mb-1 block text-sm font-medium'

export function PlanBuilderPage() {
  const [stored, setInput] = useStoredState<PlanInput>('planBuilder', emptyInput())
  const [view, setView] = useState<'preview' | 'source'>('preview')
  const [copied, setCopied] = useState(false)

  // Repair saved input if streams or plan content changed since it was saved.
  const input: PlanInput = { ...emptyInput(), ...stored }
  if (!getStream(input.streamId)) input.streamId = STREAMS[0]?.id ?? ''
  const stream = getStream(input.streamId)

  const markdown = useMemo(
    () => (COACH_PLAN && stream ? buildPlanMarkdown(COACH_PLAN, stream, input, (id) => getMetric(id)?.name ?? humanizeId(id)) : ''),
    // input is rebuilt each render, so compare it by value.
    [JSON.stringify(input), stream],
  )

  if (!COACH_PLAN || !stream) return <PageHeader pageKey="planBuilder" />

  const update = (patch: Partial<PlanInput>) => setInput({ ...input, ...patch })
  const filename = `90-day-coaching-plan-${fileSlug(stream.name)}.md`

  return (
    <>
      <PageHeader pageKey="planBuilder" />
      <Snippet id="plan-builder-help" className="mb-8" />

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[22rem_minmax(0,1fr)]">
        <form className="no-print space-y-6" onSubmit={(e) => e.preventDefault()} aria-label="Plan details">
          <fieldset className="space-y-4 rounded-lg border border-line bg-surface p-4">
            <legend className="px-1 font-semibold">Engagement</legend>
            <label className="block">
              <span className={labelCls}>Stream</span>
              <select value={input.streamId} onChange={(e) => update({ streamId: e.target.value })} className={field}>
                {STREAMS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <Link to={streamPath(stream.id)} className="mt-1 inline-block text-xs text-accent hover:underline">
                Open the stream page
              </Link>
            </label>
            <label className="block">
              <span className={labelCls}>Start date</span>
              <input type="date" value={input.startDate} onChange={(e) => e.target.value && update({ startDate: e.target.value })} className={field} />
            </label>
            <label className="block">
              <span className={labelCls}>Coaching cadence</span>
              <select value={input.cadenceId} onChange={(e) => update({ cadenceId: e.target.value })} className={field}>
                {COACH_PLAN.cadences.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className={labelCls}>Coach (optional)</span>
              <input type="text" value={input.coach} onChange={(e) => update({ coach: e.target.value })} className={field} autoComplete="off" />
            </label>
            <label className="block">
              <span className={labelCls}>Stream lead (optional)</span>
              <input type="text" value={input.lead} onChange={(e) => update({ lead: e.target.value })} className={field} autoComplete="off" />
            </label>
          </fieldset>

          <fieldset className="space-y-4 rounded-lg border border-line bg-surface p-4">
            <legend className="px-1 font-semibold">Reading the stream</legend>
            {COACH_PLAN.diagnostics.map((d) => (
              <label key={d.id} className="block">
                <span className={labelCls}>{d.question}</span>
                <span id={`help-${d.id}`} className="mb-1.5 block text-xs text-muted">
                  {d.help}
                </span>
                <select
                  value={input.answers[d.id] ?? ''}
                  aria-describedby={`help-${d.id}`}
                  onChange={(e) => {
                    const answers = { ...input.answers }
                    if (e.target.value) answers[d.id] = e.target.value
                    else delete answers[d.id]
                    update({ answers })
                  }}
                  className={field}
                >
                  <option value="">Not assessed yet</option>
                  {d.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </fieldset>

          <fieldset className="rounded-lg border border-line bg-surface p-4">
            <legend className="px-1 font-semibold">Coaching goals</legend>
            <p className="mb-3 text-xs text-muted" id="goals-help">
              Choose up to {MAX_GOALS}. {input.goals.length} chosen.
            </p>
            <div className="space-y-3" aria-describedby="goals-help">
              {COACH_PLAN.goals.map((g) => {
                const checked = input.goals.includes(g.id)
                const disabled = !checked && input.goals.length >= MAX_GOALS
                return (
                  <label key={g.id} className={`flex gap-2.5 text-sm ${disabled ? 'opacity-50' : 'cursor-pointer'}`}>
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => update({ goals: checked ? input.goals.filter((x) => x !== g.id) : [...input.goals, g.id] })}
                      className="mt-0.5 size-4 shrink-0 accent-[var(--c-accent)]"
                    />
                    <span>
                      <span className="font-medium">{g.label}</span>
                      <span className="block text-muted">{g.description}</span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <label className="block rounded-lg border border-line bg-surface p-4">
            <span className={labelCls}>Notes (optional)</span>
            <textarea rows={4} value={input.notes} onChange={(e) => update({ notes: e.target.value })} className={field} />
          </label>

          <button
            type="button"
            onClick={() => {
              if (window.confirm('Clear all answers saved in this browser?')) setInput(emptyInput())
            }}
            className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-sm font-medium text-muted hover:text-ink"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Start again
          </button>
        </form>

        <section aria-labelledby="plan-heading" className="min-w-0">
          <div className="no-print mb-3 flex flex-wrap items-center gap-2">
            <h2 id="plan-heading" className="mr-auto text-lg font-semibold">
              Your plan
            </h2>
            <div role="group" aria-label="View" className="inline-flex rounded-md border border-line p-0.5 text-sm">
              {(['preview', 'source'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`rounded px-2.5 py-1 ${view === v ? 'bg-accent-soft font-medium text-ink' : 'text-muted hover:text-ink'}`}
                >
                  {v === 'preview' ? 'Preview' : 'Markdown'}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={async () => {
                if (await copyText(markdown)) {
                  setCopied(true)
                  setTimeout(() => setCopied(false), 2500)
                }
              }}
              className="inline-flex items-center gap-2 rounded-md border border-line px-3 py-1.5 text-sm font-medium hover:border-accent/60"
            >
              {copied ? <Check aria-hidden="true" className="size-4" /> : <ClipboardCopy aria-hidden="true" className="size-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => downloadText(filename, markdown)}
              className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-1.5 text-sm font-medium text-accent-ink"
            >
              <Download aria-hidden="true" className="size-4" />
              Download .md
            </button>
            <span role="status" className="sr-only">
              {copied ? 'Plan copied to clipboard' : ''}
            </span>
          </div>

          <div className="rounded-lg border border-line bg-surface p-5 sm:p-6">
            {view === 'preview' ? (
              <Markdown demote>{markdown}</Markdown>
            ) : (
              <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">{markdown}</pre>
            )}
          </div>
        </section>
      </div>
    </>
  )
}

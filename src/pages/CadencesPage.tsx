import { Link, useSearchParams } from 'react-router-dom'
import { SERVICE_MODEL_LABEL, ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { Tabs } from '../components/ui/Tabs'
import { CADENCES } from '../lib/content/load'
import type { CadenceEvent, CadencesContent, ServiceModel } from '../lib/content/schema'

type View = CadencesContent['views'][number]
const MODELS: (ServiceModel | 'all')[] = ['all', 'run', 'change', 'mixed']

function applies(e: CadenceEvent, model: ServiceModel | 'all') {
  return model === 'all' || e.models.includes(model)
}

/** Calendar grid: one column per slot, events placed by slot and span. Scrolls sideways on small screens. */
function Grid({ view, model }: { view: View; model: ServiceModel | 'all' }) {
  const n = view.columns.length
  return (
    <div className="relative overflow-x-auto rounded-lg border border-line bg-surface" aria-hidden="true">
      <div
        className="grid gap-1.5 p-2"
        style={{ gridTemplateColumns: `repeat(${n}, minmax(${n > 7 ? 84 : 120}px, 1fr))`, gridAutoFlow: 'row dense', minWidth: n * (n > 7 ? 88 : 124) }}
      >
        {view.columns.map((c, i) => (
          <div key={c} className="rounded bg-surface-2 px-2 py-1.5 text-center text-xs font-semibold" style={{ gridColumn: i + 1, gridRow: 1 }}>
            {c}
          </div>
        ))}
        {view.events.map((e) => {
          const start = view.columns.indexOf(e.slot) + 1
          const on = applies(e, model)
          return (
            <div
              key={e.id}
              className={`rounded-md border p-2 text-xs transition-opacity ${on ? 'border-accent/50 bg-accent-soft' : 'border-line opacity-35'}`}
              style={{ gridColumn: `${start} / span ${e.span ?? 1}` }}
            >
              <p className="font-semibold leading-snug">{e.name}</p>
              <p className="mt-0.5 text-muted">{e.duration}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Full detail for each event, in time order. This is the accessible version of the grid. */
function EventList({ view, model }: { view: View; model: ServiceModel | 'all' }) {
  const events = view.events
    .filter((e) => applies(e, model))
    .sort((a, b) => view.columns.indexOf(a.slot) - view.columns.indexOf(b.slot))
  if (!events.length) return <p className="text-sm text-muted">No events in this view for this kind of stream.</p>
  return (
    <ol className="space-y-3">
      {events.map((e) => (
        <li key={e.id} className="rounded-lg border border-line bg-surface p-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 className="font-semibold">{e.name}</h3>
            <span className="text-sm text-muted">
              {e.span && e.span > 1 ? `${e.slot} to ${view.columns[view.columns.indexOf(e.slot) + e.span - 1]}` : e.slot} · {e.duration}
            </span>
            <span className="ml-auto flex gap-1">
              {e.models.map((m) => (
                <ServiceModelBadge key={m} model={m} />
              ))}
            </span>
          </div>
          <p className="mt-2 text-sm">{e.why}</p>
          <p className="mt-2 text-sm">
            <span className="font-medium">Who: </span>
            {e.attendees.join('; ')}
          </p>
          {e.link && (
            <Link to={e.link} className="mt-2 inline-block text-sm text-accent hover:underline">
              Read more
              <span className="sr-only"> about {e.name}</span>
            </Link>
          )}
        </li>
      ))}
    </ol>
  )
}

export function CadencesPage() {
  const [params, setParams] = useSearchParams()
  if (!CADENCES) return <PageHeader pageKey="cadences" />
  const views = CADENCES.views

  const viewId = views.some((v) => v.id === params.get('view')) ? params.get('view')! : views[0].id
  const model = (MODELS.includes(params.get('model') as ServiceModel) ? params.get('model') : 'all') as ServiceModel | 'all'
  const set = (key: string, value: string, fallback: string) => {
    const next = new URLSearchParams(params)
    if (value === fallback) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader pageKey="cadences" />
      <Snippet id="cadences-help" className="mb-6" />

      <fieldset className="no-print mb-6 text-sm">
        <legend className="mb-1.5 font-medium">Show events for</legend>
        <div className="flex flex-wrap gap-1.5">
          {MODELS.map((m) => (
            <label
              key={m}
              className={`cursor-pointer rounded-md border px-3 py-1.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                model === m ? 'border-accent bg-accent-soft font-medium text-ink' : 'border-line text-muted hover:text-ink'
              }`}
            >
              <input type="radio" name="cadence-model" checked={model === m} onChange={() => set('model', m, 'all')} className="sr-only" />
              {m === 'all' ? 'All streams' : `${SERVICE_MODEL_LABEL[m]} streams`}
            </label>
          ))}
        </div>
      </fieldset>

      <Tabs
        label="Cadence views"
        active={viewId}
        onChange={(id) => set('view', id, views[0].id)}
        tabs={views.map((v) => ({
          id: v.id,
          label: v.label,
          content: (
            <>
              <p className="mb-4 text-sm text-muted">{v.description}</p>
              <Grid view={v} model={model} />
              <h3 className="mb-3 mt-8 text-lg font-semibold">
                {v.label} events{model !== 'all' ? ` for ${SERVICE_MODEL_LABEL[model].toLowerCase()} streams` : ''}
              </h3>
              <EventList view={v} model={model} />
            </>
          ),
        }))}
      />
    </>
  )
}

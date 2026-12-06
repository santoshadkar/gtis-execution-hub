import { ChartLine } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { DirectionHint } from '../components/metrics/MetricMeta'
import { SERVICE_MODEL_LABEL, ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { metricPath } from '../config/routes'
import { METRIC_CATEGORIES, METRICS, PAGES } from '../lib/content/load'
import type { ServiceModel } from '../lib/content/schema'

const MODELS: (ServiceModel | 'all')[] = ['all', 'run', 'change', 'mixed']

export function MetricsPage() {
  const [params, setParams] = useSearchParams()
  const model = (MODELS.includes(params.get('model') as ServiceModel) ? params.get('model') : 'all') as ServiceModel | 'all'
  const shown = METRICS.filter((m) => model === 'all' || m.suits.includes(model))

  return (
    <>
      <PageHeader pageKey="metrics" />
      <div className="mb-8 rounded-lg border-l-4 border-accent bg-accent-soft p-4 sm:p-5">
        <Snippet id="metrics-intro" />
      </div>

      <Link
        to="/metrics/scorecard"
        className="no-print mb-8 flex gap-3 rounded-lg border border-accent/50 bg-surface p-4 hover:border-accent"
      >
        <ChartLine aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
        <span>
          <span className="font-semibold">{PAGES.scorecard.title}</span>
          <span className="mt-1 block text-sm text-muted">{PAGES.scorecard.summary}</span>
        </span>
      </Link>

      <fieldset className="no-print mb-6 text-sm">
        <legend className="mb-1.5 font-medium">Show metrics that suit</legend>
        <div className="flex flex-wrap gap-1.5">
          {MODELS.map((m) => (
            <label
              key={m}
              className={`cursor-pointer rounded-md border px-3 py-1.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                model === m ? 'border-accent bg-accent-soft font-medium text-ink' : 'border-line text-muted hover:text-ink'
              }`}
            >
              <input
                type="radio"
                name="metric-model"
                checked={model === m}
                onChange={() => {
                  const next = new URLSearchParams(params)
                  if (m === 'all') next.delete('model')
                  else next.set('model', m)
                  setParams(next, { replace: true })
                }}
                className="sr-only"
              />
              {m === 'all' ? 'All streams' : `${SERVICE_MODEL_LABEL[m]} streams`}
            </label>
          ))}
        </div>
      </fieldset>

      {METRIC_CATEGORIES.map((cat) => {
        const items = shown.filter((m) => m.category === cat.id)
        if (!items.length) return null
        return (
          <section key={cat.id} aria-labelledby={`cat-${cat.id}`} className="mb-10">
            <h2 id={`cat-${cat.id}`} className="text-xl font-semibold">
              {cat.label}
            </h2>
            <p className="mb-4 text-sm text-muted">{cat.description}</p>
            <ul className="grid gap-4 md:grid-cols-2">
              {items.map((m) => (
                <li key={m.id}>
                  <article className="relative flex h-full flex-col rounded-lg border border-line bg-surface p-5 hover:border-accent/60">
                    <h3 className="font-semibold">
                      <Link to={metricPath(m.id)} className="after:absolute after:inset-0 after:content-[''] hover:underline">
                        {m.name}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm">{m.definition}</p>
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-4">
                      {m.suits.map((s) => (
                        <ServiceModelBadge key={s} model={s} />
                      ))}
                      <span className="ml-auto">
                        <DirectionHint direction={m.direction} />
                      </span>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </>
  )
}

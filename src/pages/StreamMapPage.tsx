import { Link } from 'react-router-dom'
import { useSearchParams } from 'react-router-dom'
import { DependencyGraph } from '../components/streams/DependencyGraph'
import { SERVICE_MODEL_LABEL, ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet } from '../components/ui/Snippet'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import { streamPath } from '../config/routes'
import { getDependents, getStream, STREAMS } from '../lib/content/load'
import type { ServiceModel } from '../lib/content/schema'

const MODELS: (ServiceModel | 'all')[] = ['all', 'run', 'change', 'mixed']

function StreamLinks({ ids }: { ids: string[] }) {
  if (!ids.length) return <span className="text-muted">None</span>
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1">
      {ids.map((id) => (
        <li key={id}>
          <Link to={streamPath(id)} className="text-accent hover:underline">
            {getStream(id)?.name ?? id}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function StreamMapPage() {
  const [params, setParams] = useSearchParams()
  const model = (MODELS.includes(params.get('model') as ServiceModel) ? params.get('model') : 'all') as ServiceModel | 'all'

  const mostDependedOn = [...STREAMS]
    .map((s) => ({ s, n: getDependents(s.id).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
  const mutual = STREAMS.flatMap((a) =>
    a.dependenciesOn.filter((b) => a.id < b && getStream(b)?.dependenciesOn.includes(a.id)).map((b) => [a, getStream(b)!] as const),
  )

  return (
    <>
      <PageHeader
        pageKey="streamMap"
        badges={STREAMS.some((s) => !s.verified) ? <UnverifiedBadge /> : undefined}
      />

      <Snippet id="stream-map-help" className="mb-6" />

      <div className="no-print mb-4 flex flex-wrap items-center gap-4">
        <label className="text-sm">
          <span className="mr-2 font-medium">Highlight</span>
          <select
            value={model}
            onChange={(e) => {
              const next = new URLSearchParams(params)
              if (e.target.value === 'all') next.delete('model')
              else next.set('model', e.target.value)
              setParams(next, { replace: true })
            }}
            className="rounded-md border border-line bg-surface px-2 py-1.5 text-ink"
          >
            {MODELS.map((m) => (
              <option key={m} value={m}>
                {m === 'all' ? 'All streams' : `${SERVICE_MODEL_LABEL[m]} streams`}
              </option>
            ))}
          </select>
        </label>
        <ul aria-label="Legend" className="flex flex-wrap items-center gap-3 text-xs text-muted">
          <li className="flex items-center gap-1.5">
            <ServiceModelBadge model="run" /> <ServiceModelBadge model="change" /> <ServiceModelBadge model="mixed" /> node colour
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-0.5 w-5 bg-accent" /> depends on (when a stream is selected)
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="inline-block h-0.5 w-5 bg-amber-500" /> depended on by
          </li>
        </ul>
      </div>

      <figure className="mb-2">
        <div className="relative overflow-x-auto rounded-lg border border-line bg-surface p-2" tabIndex={0} role="region" aria-label="Stream map, scrolls sideways on small screens">
          <DependencyGraph streams={STREAMS} dependentsOf={(id) => getDependents(id).length} model={model} />
        </div>
        <figcaption className="mt-2 text-sm text-muted">
          Hover over or tab to a stream to highlight its dependencies. Select it to open the stream. On a small screen, scroll the
          map sideways or use the table below.
        </figcaption>
      </figure>

      <section aria-labelledby="observations" className="my-8 grid gap-4 md:grid-cols-2">
        <h2 id="observations" className="sr-only">
          What the map shows
        </h2>
        <div className="rounded-lg border border-line bg-surface p-4">
          <h3 className="font-semibold">Most depended on</h3>
          <p className="mt-1 text-sm text-muted">Their queues slow everyone else down.</p>
          <ol className="mt-3 space-y-1 text-sm">
            {mostDependedOn.map(({ s, n }) => (
              <li key={s.id}>
                <Link to={streamPath(s.id)} className="text-accent hover:underline">
                  {s.name}
                </Link>{' '}
                <span className="text-muted">({n} streams)</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4">
          <h3 className="font-semibold">Mutual dependencies</h3>
          <p className="mt-1 text-sm text-muted">Pairs that wait on each other need to plan together.</p>
          {mutual.length ? (
            <ul className="mt-3 space-y-1 text-sm">
              {mutual.map(([a, b]) => (
                <li key={a.id + b.id}>
                  <Link to={streamPath(a.id)} className="text-accent hover:underline">
                    {a.name}
                  </Link>{' '}
                  and{' '}
                  <Link to={streamPath(b.id)} className="text-accent hover:underline">
                    {b.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm">None.</p>
          )}
        </div>
      </section>

      <section aria-labelledby="dep-table">
        <h2 id="dep-table" className="mb-3 text-lg font-semibold">
          Dependencies as a table
        </h2>
        <div className="relative overflow-x-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="Dependencies table, scrolls sideways">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="bg-surface-2">
              <tr>
                <th scope="col" className="p-3 font-semibold">Stream</th>
                <th scope="col" className="p-3 font-semibold">Depends on</th>
                <th scope="col" className="p-3 font-semibold">Depended on by</th>
              </tr>
            </thead>
            <tbody>
              {STREAMS.filter((s) => model === 'all' || s.serviceModel === model).map((s) => (
                <tr key={s.id} className="border-t border-line bg-surface align-top">
                  <th scope="row" className="p-3 font-medium">
                    <Link to={streamPath(s.id)} className="hover:underline">
                      {s.name}
                    </Link>
                  </th>
                  <td className="p-3">
                    <StreamLinks ids={s.dependenciesOn} />
                  </td>
                  <td className="p-3">
                    <StreamLinks ids={getDependents(s.id).map((d) => d.id)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}

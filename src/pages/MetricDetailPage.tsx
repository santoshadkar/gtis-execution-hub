import { TriangleExclamationPoint } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DirectionHint } from '../components/metrics/MetricMeta'
import { SERVICE_MODEL_LABEL, ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { BulletList } from '../components/ui/BulletList'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { metricPath, streamPath } from '../config/routes'
import { getMetric, getStreamsUsingMetric, METRIC_CATEGORIES } from '../lib/content/load'
import { NotFoundPage } from './NotFoundPage'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-2 text-lg font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function MetricDetailPage() {
  const { id = '' } = useParams()
  const m = getMetric(id)
  if (!m) return <NotFoundPage />

  const streams = getStreamsUsingMetric(m.id)
  const related = (m.related ?? []).map(getMetric).filter((x) => x !== undefined)
  const category = METRIC_CATEGORIES.find((c) => c.id === m.category)

  return (
    <>
      <PageHeader
        pageKey="metrics"
        title={m.name}
        summary={m.definition}
        badges={
          <>
            {category && <span className="inline-flex rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">{category.label}</span>}
            {m.unit && <span className="inline-flex rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">Unit: {m.unit}</span>}
            <DirectionHint direction={m.direction} />
          </>
        }
      />

      <div className="grid grid-cols-1 gap-x-10 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <Block title="Why it matters">
            <Markdown>{m.whyItMatters}</Markdown>
          </Block>
          <Block title="How to collect it">
            <Markdown>{m.howToCollect}</Markdown>
          </Block>
          <Block title="How to read it">
            <Markdown>{m.howToRead}</Markdown>
          </Block>
          <section className="mb-8 rounded-lg border border-warn-line bg-warn-soft p-4 text-warn-ink">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
              <TriangleExclamationPoint aria-hidden="true" className="size-5" />
              How it gets misused
            </h2>
            <div className="[&_.prose]:text-warn-ink [&_li::marker]:text-warn-ink">
              <BulletList items={m.howToMisuse} />
            </div>
          </section>
          <p className="text-sm text-muted">
            No benchmark is given on purpose. Set the baseline from the stream's own data and judge progress against it.
          </p>
        </div>

        <aside aria-label="About this metric" className="space-y-6 text-sm">
          <section>
            <h2 className="mb-2 font-semibold">Suits</h2>
            <div className="flex flex-wrap gap-1.5">
              {m.suits.map((s) => (
                <ServiceModelBadge key={s} model={s} />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-muted">{m.suits.map((s) => SERVICE_MODEL_LABEL[s]).join(', ')} streams</p>
          </section>
          <section>
            <h2 className="mb-2 font-semibold">Streams that track it</h2>
            {streams.length ? (
              <ul className="space-y-1">
                {streams.map((s) => (
                  <li key={s.id}>
                    <Link to={`${streamPath(s.id)}?tab=metrics`} className="text-accent hover:underline">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">None listed yet.</p>
            )}
          </section>
          {related.length > 0 && (
            <section>
              <h2 className="mb-2 font-semibold">Read it alongside</h2>
              <ul className="space-y-1">
                {related.map((r) => (
                  <li key={r.id}>
                    <Link to={metricPath(r.id)} className="text-accent hover:underline">
                      {r.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <Link to={`/metrics/scorecard?add=${m.id}`} className="no-print inline-block font-medium text-accent hover:underline">
            Try it in the scorecard builder
          </Link>
        </aside>
      </div>
    </>
  )
}

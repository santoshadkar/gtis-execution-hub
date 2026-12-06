import type { ReactNode } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ServiceModelBadge } from '../components/streams/ServiceModelBadge'
import { BuildNote } from '../components/ui/BuildNote'
import { BulletList } from '../components/ui/BulletList'
import { Checklist } from '../components/ui/Checklist'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs, type TabDef } from '../components/ui/Tabs'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import { metricPath, STREAM_TABS, streamPath } from '../config/routes'
import { getDependents, getMetric, getServiceModel, getStream, getTemplate, TEMPLATES, type StreamWithMeta } from '../lib/content/load'
import { humanizeId } from '../lib/labels'
import { NotFoundPage } from './NotFoundPage'

type TabId = (typeof STREAM_TABS)[number]

const TAB_LABEL: Record<TabId, string> = {
  overview: 'Overview',
  'agile-approach': 'Agile approach',
  'coaching-guide': 'Coaching guide',
  metrics: 'Metrics',
  'first-90-days': 'First 90 days',
  templates: 'Templates used',
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-8">
      <h3 className="mb-3 text-base font-semibold">{title}</h3>
      {children}
    </div>
  )
}

function StreamLinkList({ streams }: { streams: StreamWithMeta[] }) {
  if (!streams.length) return <p className="text-sm text-muted">None listed.</p>
  return (
    <ul className="space-y-1.5 text-sm">
      {streams.map((s) => (
        <li key={s.id} className="flex items-center gap-2">
          <Link to={streamPath(s.id)} className="font-medium text-accent hover:underline">
            {s.name}
          </Link>
          <ServiceModelBadge model={s.serviceModel} />
        </li>
      ))}
    </ul>
  )
}

function Overview({ s }: { s: StreamWithMeta }) {
  const model = getServiceModel(s.serviceModel)
  return (
    <>
      <Section title="Purpose">
        <Markdown>{s.purpose}</Markdown>
      </Section>
      <div className="grid gap-x-8 md:grid-cols-2">
        <Section title="Typical work">
          <BulletList items={s.typicalWorkTypes} />
        </Section>
        <Section title="Key stakeholders">
          <BulletList items={s.keyStakeholders} />
        </Section>
      </div>
      <Section title="Service model">
        <div className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4">
          <ServiceModelBadge model={s.serviceModel} />
          <p className="text-sm">{model?.summary}</p>
        </div>
      </Section>
      <div className="grid gap-x-8 md:grid-cols-2">
        <Section title="Depends on">
          <StreamLinkList streams={s.dependenciesOn.map((id) => getStream(id)!).filter(Boolean)} />
        </Section>
        <Section title="Depended on by">
          <StreamLinkList streams={getDependents(s.id)} />
        </Section>
      </div>
      <p className="text-sm">
        <Link to="/streams/map" className="text-accent hover:underline">
          See all dependencies on the stream map
        </Link>
      </p>
    </>
  )
}

function AgileApproach({ s }: { s: StreamWithMeta }) {
  const model = getServiceModel(s.serviceModel)
  return (
    <>
      <Section title="Recommended for this stream">
        <BulletList items={s.recommendedWaysOfWorking} />
      </Section>
      {model && (
        <>
          <Section title={`How agile fits a ${model.label.toLowerCase()} stream`}>
            <Markdown>{model.howAgileFits}</Markdown>
          </Section>
          <div className="grid gap-x-8 md:grid-cols-2">
            <Section title="Suggested cadences">
              <BulletList items={model.cadences} />
            </Section>
            <Section title="Watch out for">
              <BulletList items={model.watchOutFor} />
            </Section>
          </div>
        </>
      )}
      <Section title="Risks to agility in this stream">
        <BulletList items={s.risksToAgility} />
      </Section>
    </>
  )
}

function CoachingGuide({ s }: { s: StreamWithMeta }) {
  return (
    <>
      <Section title="Where to focus your coaching">
        <BulletList items={s.coachingFocus} />
      </Section>
      <Section title="First steps">
        <p className="mb-2 text-sm text-muted">Small, low-risk moves for the first couple of weeks. Observe before you change anything.</p>
        <BulletList items={s.suggestedFirstSteps} ordered />
      </Section>
      <Section title="What will get in the way">
        <BulletList items={s.risksToAgility} />
      </Section>
      <p className="text-sm">
        For how to enter a stream, contract with its lead and run the first two weeks, see the{' '}
        <Link to="/coach" className="text-accent hover:underline">
          Coach Playbook
        </Link>
        .
      </p>
    </>
  )
}

function Metrics({ s }: { s: StreamWithMeta }) {
  if (!s.metrics.length) return <p className="text-sm text-muted">No metrics chosen for this stream yet.</p>
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Starting set for this stream. Baselines and targets must come from the stream's own data. Look at trends over time, not single
        numbers.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {s.metrics.map((id) => {
          const m = getMetric(id)
          return (
            <li key={id} className="rounded-lg border border-line bg-surface p-4">
              {m ? (
                <Link to={metricPath(m.id)} className="font-medium text-accent hover:underline">
                  {m.name}
                </Link>
              ) : (
                <p className="font-medium">{humanizeId(id)}</p>
              )}
              {m && <p className="mt-1 text-sm text-muted">{m.definition}</p>}
            </li>
          )
        })}
      </ul>
      <p className="no-print mt-4 text-sm">
        <Link to={`/metrics/scorecard?stream=${s.id}`} className="font-medium text-accent hover:underline">
          Chart these metrics in the scorecard builder
        </Link>
      </p>
    </>
  )
}

function First90({ s }: { s: StreamWithMeta }) {
  const stages = [
    ['days1to30', 'Days 1 to 30'],
    ['days31to60', 'Days 31 to 60'],
    ['days61to90', 'Days 61 to 90'],
  ] as const
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        What the coach and stream lead aim to have in place. Tick items as you go. Ticks are saved in this browser only.
      </p>
      <div className="grid gap-4 lg:grid-cols-3">
        {stages.map(([key, label]) => (
          <section key={key} className="rounded-lg border border-line bg-surface p-4">
            <h3 className="mb-3 font-semibold">{label}</h3>
            <Checklist
              storageKey={`stream90.${s.id}.${key}`}
              label={`${s.name}, ${label}`}
              items={s.first90Days[key].map((text, i) => ({ id: String(i), text }))}
            />
          </section>
        ))}
      </div>
    </>
  )
}

function Templates({ s }: { s: StreamWithMeta }) {
  if (!s.templates.length) return <p className="text-sm text-muted">No templates chosen for this stream yet.</p>
  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-2">
        {s.templates.map((id) => {
          const t = getTemplate(id)
          return (
            <li key={id} className="rounded-lg border border-line bg-surface p-4">
              {t ? (
                <>
                  <Link to={`/templates/${t.id}`} className="font-medium text-accent hover:underline">
                    {t.title}
                  </Link>
                  <p className="mt-1 text-sm text-muted">{t.purpose}</p>
                </>
              ) : (
                <p className="font-medium">{humanizeId(id)}</p>
              )}
            </li>
          )
        })}
      </ul>
      {!TEMPLATES.length && (
        <div className="mt-6">
          <BuildNote phase={7}>Each template will open with Copy and Download buttons.</BuildNote>
        </div>
      )}
    </>
  )
}

export function StreamDetailPage() {
  const { id = '' } = useParams()
  const [params, setParams] = useSearchParams()
  const s = getStream(id)
  if (!s) return <NotFoundPage />

  const tabParam = params.get('tab') as TabId | null
  const active: TabId = tabParam && STREAM_TABS.includes(tabParam) ? tabParam : 'overview'

  const content: Record<TabId, ReactNode> = {
    overview: <Overview s={s} />,
    'agile-approach': <AgileApproach s={s} />,
    'coaching-guide': <CoachingGuide s={s} />,
    metrics: <Metrics s={s} />,
    'first-90-days': <First90 s={s} />,
    templates: <Templates s={s} />,
  }
  const tabs: TabDef<TabId>[] = STREAM_TABS.map((t) => ({ id: t, label: TAB_LABEL[t], content: content[t] }))

  return (
    <>
      <PageHeader
        pageKey="streams"
        title={s.name}
        summary={s.shortDescription}
        owner={s.owner}
        lastReviewed={s.lastReviewed}
        badges={
          <>
            <ServiceModelBadge model={s.serviceModel} />
            {!s.verified && <UnverifiedBadge />}
          </>
        }
      />
      <Tabs
        label={`${s.name} sections`}
        tabs={tabs}
        active={active}
        onChange={(t) => {
          const next = new URLSearchParams(params)
          if (t === 'overview') next.delete('tab')
          else next.set('tab', t)
          setParams(next, { replace: true })
        }}
      />
    </>
  )
}

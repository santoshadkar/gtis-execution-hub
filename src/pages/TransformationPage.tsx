import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { PhaseTracker } from '../components/transformation/PhaseTracker'
import { BulletList } from '../components/ui/BulletList'
import { Card } from '../components/ui/Card'
import { Checklist } from '../components/ui/Checklist'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { Tabs } from '../components/ui/Tabs'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import { docPath } from '../config/routes'
import { CURRENT_PHASE, getDocs, PAGES, PHASES, TRANSFORMATION_INTRO } from '../lib/content/load'
import type { Phase } from '../lib/content/schema'
import { phaseChecklistKey } from '../lib/usePhaseProgress'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 font-semibold">{title}</h3>
      {children}
    </div>
  )
}

function PhasePanel({ phase, index }: { phase: Phase; index: number }) {
  return (
    <>
      <div className="mb-6 rounded-lg border-l-4 border-accent bg-accent-soft p-4">
        <p className="text-sm font-medium text-muted">
          Phase {index + 1} goal{CURRENT_PHASE?.id === phase.id ? ' · current phase' : ''}
        </p>
        <p className="mt-1 text-lg">{phase.goal}</p>
        {!phase.verified && <UnverifiedBadge className="mt-2" />}
      </div>

      {/* grid-cols-1 (minmax(0,1fr)) lets the wide risks table scroll inside its box on phones. */}
      <div className="grid grid-cols-1 gap-x-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <div className="grid gap-x-8 md:grid-cols-2">
            <Block title="Entry criteria">
              <BulletList items={phase.entryCriteria} />
            </Block>
            <Block title="Exit criteria">
              <BulletList items={phase.exitCriteria} />
            </Block>
            <Block title="Activities">
              <BulletList items={phase.activities} />
            </Block>
            <Block title="Deliverables">
              <BulletList items={phase.deliverables} />
            </Block>
            <Block title="Coach actions">
              <BulletList items={phase.coachActions} />
            </Block>
            <Block title="Leadership actions">
              <BulletList items={phase.leadershipActions} />
            </Block>
          </div>

          <Block title="Risks and mitigations">
            <div className="relative overflow-x-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="Risks table, scrolls sideways">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead className="bg-surface-2">
                  <tr>
                    <th scope="col" className="w-1/2 p-3 font-semibold">Risk</th>
                    <th scope="col" className="p-3 font-semibold">Mitigation</th>
                  </tr>
                </thead>
                <tbody>
                  {phase.risks.map((r) => (
                    <tr key={r.risk} className="border-t border-line bg-surface align-top">
                      <td className="p-3">{r.risk}</td>
                      <td className="p-3">{r.mitigation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Block>
        </div>

        <aside aria-label="Phase checklist" className="lg:sticky lg:top-20 lg:self-start">
          <section className="rounded-lg border border-line bg-surface p-4">
            <h3 className="mb-3 font-semibold">{phase.name} checklist</h3>
            <Checklist storageKey={phaseChecklistKey(phase.id)} items={phase.checklist} label={`${phase.name} checklist`} />
          </section>
        </aside>
      </div>
    </>
  )
}

export function TransformationPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('phase')
  const active = PHASES.some((p) => p.id === requested) ? requested! : (CURRENT_PHASE?.id ?? PHASES[0]?.id)
  const guides = getDocs('transformation')

  return (
    <>
      <PageHeader pageKey="transformation" />
      <Markdown className="mb-6">{TRANSFORMATION_INTRO}</Markdown>
      {CURRENT_PHASE?.note && <p className="mb-4 text-sm text-muted">{CURRENT_PHASE.note}</p>}

      <section aria-labelledby="journey-heading" className="mb-10">
        <h2 id="journey-heading" className="sr-only">
          Journey overview
        </h2>
        <PhaseTracker selected={active} />
      </section>

      <section aria-labelledby="phases-heading" className="mb-12">
        <h2 id="phases-heading" className="mb-2 text-xl font-semibold">
          Phases in detail
        </h2>
        <Tabs
          label="Transformation phases"
          active={active}
          onChange={(id) => {
            const next = new URLSearchParams(params)
            next.set('phase', id)
            setParams(next, { replace: true })
          }}
          tabs={PHASES.map((p, i) => ({ id: p.id, label: `${i + 1}. ${p.name}`, content: <PhasePanel phase={p} index={i} /> }))}
        />
      </section>

      <section aria-labelledby="guides-heading" className="no-print">
        <h2 id="guides-heading" className="mb-4 text-xl font-semibold">
          Guides and tools
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {guides.map((d) => (
            <Card key={d.slug} title={d.title} to={docPath('transformation', d.slug)}>
              {d.summary}
            </Card>
          ))}
          <Card title={PAGES.pilotScoring.title} to="/transformation/pilot-scoring">
            {PAGES.pilotScoring.summary}
          </Card>
        </div>
      </section>
    </>
  )
}

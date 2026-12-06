import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PhaseTracker } from '../components/transformation/PhaseTracker'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet, snippetTitle } from '../components/ui/Snippet'
import { crumbLabel, NAV } from '../config/nav'
import { PAGES, ROLE_LIST } from '../lib/content/load'
import { useRole } from '../lib/role'

export function HomePage() {
  const { role } = useRole()
  const current = ROLE_LIST.find((r) => r.id === role) ?? ROLE_LIST[0]
  const focus = new Set(current.focusSections)

  return (
    <>
      <PageHeader pageKey="home" />

      <section aria-labelledby="what-heading" className="mb-10 max-w-3xl">
        <h2 id="what-heading" className="mb-3 text-lg font-semibold">
          {snippetTitle('home-intro')}
        </h2>
        <Snippet id="home-intro" />
      </section>

      <section aria-labelledby="start-heading" className="mb-10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="start-heading" className="text-lg font-semibold">
            Start here: {current.label}
          </h2>
          <p className="text-sm text-muted">{current.description} Change your view with “Viewing as” in the header.</p>
        </div>
        <ol className="grid gap-3 md:grid-cols-2">
          {current.startHere.map((s, i) => (
            <li key={s.to}>
              <Link to={s.to} className="group flex h-full gap-3 rounded-lg border border-line bg-surface p-4 hover:border-accent/60">
                <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-ink">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 font-semibold group-hover:underline">
                    {crumbLabel(s.to.split('?')[0])}
                    <ArrowRight aria-hidden="true" className="size-4 text-muted" />
                  </span>
                  <span className="mt-1 block text-sm text-muted">{s.why}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="tracker-heading" className="mb-10">
        <h2 id="tracker-heading" className="mb-4 text-lg font-semibold">
          Transformation progress
        </h2>
        <PhaseTracker />
      </section>

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="mb-4 text-lg font-semibold">
          All sections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NAV.filter((n) => n.to !== '/').map((n) => (
            <Card
              key={n.to}
              title={n.label}
              to={n.to}
              footer={focus.has(n.pageKey) ? <span className="text-xs font-medium text-accent">Most useful for you</span> : undefined}
            >
              {PAGES[n.pageKey].summary}
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}

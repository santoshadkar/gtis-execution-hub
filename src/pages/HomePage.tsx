import { PhaseTracker } from '../components/transformation/PhaseTracker'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { NAV } from '../config/nav'
import pages from '../content/pages.json'
import { SITE as site } from '../lib/content/load'
import { ROLES, useRole } from '../lib/role'

export function HomePage() {
  const { role } = useRole()
  const current = ROLES.find((r) => r.id === role)!
  return (
    <>
      <PageHeader pageKey="home" />
      <section aria-labelledby="what-heading" className="mb-10 max-w-3xl space-y-3">
        <h2 id="what-heading" className="text-lg font-semibold">
          What this hub is for
        </h2>
        <p>
          {site.orgName} ({site.orgFullName}) is starting an agile transformation. Most of the work in infrastructure
          is keeping services running, handling incidents and making controlled changes, so the approach here leans on
          flow, Kanban and SRE practices as much as on Scrum.
        </p>
        <p>
          Use this hub to find how each stream is set up, where the transformation is, and what a coach should do next.
          You are viewing it as <strong>{current.label}</strong>. Change that in the header at any time.
        </p>
      </section>

      <section aria-labelledby="tracker-heading" className="mb-10">
        <h2 id="tracker-heading" className="mb-4 text-lg font-semibold">
          Transformation progress
        </h2>
        <PhaseTracker />
      </section>

      <section aria-labelledby="sections-heading">
        <h2 id="sections-heading" className="mb-4 text-lg font-semibold">
          Sections
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {NAV.filter((n) => n.to !== '/').map((n) => (
            <Card key={n.to} title={n.label} to={n.to}>
              {pages[n.pageKey].summary}
            </Card>
          ))}
        </div>
      </section>
    </>
  )
}

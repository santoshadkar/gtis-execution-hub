import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function WaysOfWorkingPage() {
  return (
    <>
      <PageHeader pageKey="waysOfWorking" />
      <BuildNote phase={6}>Scrum, Kanban, Scrumban, DevOps flow, SRE, platform-as-a-product, quarterly planning, OKRs, infra Definition of Done, change enablement, cadence calendars and the which-approach-fits helper.</BuildNote>
    </>
  )
}

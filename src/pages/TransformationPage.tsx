import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function TransformationPage() {
  return (
    <>
      <PageHeader pageKey="transformation" />
      <BuildNote phase={4}>The five-phase journey with checklists and progress, pilot-stream scoring, change-resistance guide, leadership role-modelling and 30/60/90 day expectations.</BuildNote>
    </>
  )
}

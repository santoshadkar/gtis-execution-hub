import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function MetricsPage() {
  return (
    <>
      <PageHeader pageKey="metrics" />
      <BuildNote phase={8}>Fourteen flow and outcome metrics with definitions, collection, misuse warnings and stream fit, plus a scorecard builder.</BuildNote>
    </>
  )
}

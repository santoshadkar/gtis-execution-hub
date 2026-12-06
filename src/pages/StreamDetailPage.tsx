import { useParams } from 'react-router-dom'
import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function StreamDetailPage() {
  const { id = '' } = useParams()
  return (
    <>
      <PageHeader pageKey="streams" title={`Stream: ${id}`} summary="Stream detail page." />
      <BuildNote phase={3}>
        Tabs for Overview, Agile approach, Coaching guide, Metrics, First 90 days and Templates used, read from
        content/streams.json.
      </BuildNote>
    </>
  )
}

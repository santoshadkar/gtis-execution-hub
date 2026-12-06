import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function StreamsPage() {
  return (
    <>
      <PageHeader pageKey="streams" />
      <BuildNote phase={3}>Stream cards, filters, the stream map with its dependency graph, and an edit-a-stream guide, all generated from content/streams.json.</BuildNote>
    </>
  )
}

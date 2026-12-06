import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function TemplatesPage() {
  return (
    <>
      <PageHeader pageKey="templates" />
      <BuildNote phase={7}>Around 25 Markdown templates with copy and download buttons, filterable by audience and stream type.</BuildNote>
    </>
  )
}

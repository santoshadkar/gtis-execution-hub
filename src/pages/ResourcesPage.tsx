import { BuildNote } from '../components/ui/BuildNote'
import { PageHeader } from '../components/ui/PageHeader'

export function ResourcesPage() {
  return (
    <>
      <PageHeader pageKey="resources" />
      <BuildNote phase={9}>Glossary, FAQ, reading list and changelog.</BuildNote>
    </>
  )
}

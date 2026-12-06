import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { CHANGELOG, FAQ, GLOSSARY, PAGES, READING_LIST } from '../../lib/content/load'

const SECTIONS = [
  { to: '/resources/glossary', key: 'glossary', count: () => `${GLOSSARY.length} terms` },
  { to: '/resources/faq', key: 'faq', count: () => `${FAQ.length} questions` },
  { to: '/resources/reading-list', key: 'readingList', count: () => `${READING_LIST.length} books and guides` },
  { to: '/resources/changelog', key: 'changelog', count: () => `${CHANGELOG.length} releases` },
] as const

export function ResourcesPage() {
  return (
    <>
      <PageHeader pageKey="resources" />
      <div className="grid gap-4 sm:grid-cols-2">
        {SECTIONS.map((s) => (
          <Card key={s.to} title={PAGES[s.key].title} to={s.to} footer={<span className="text-xs text-muted">{s.count()}</span>}>
            {PAGES[s.key].summary}
          </Card>
        ))}
      </div>
    </>
  )
}

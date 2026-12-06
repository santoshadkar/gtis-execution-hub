import { ChevronRight } from 'lucide-react'
import { Markdown } from '../../components/ui/Markdown'
import { PageHeader } from '../../components/ui/PageHeader'
import { RecommendedTag } from '../../components/ui/RecommendedTag'
import { FAQ } from '../../lib/content/load'
import { useRole } from '../../lib/role'

export function FaqPage() {
  const { role } = useRole()
  // Questions for the reader's role first, otherwise in file order.
  const items = [...FAQ].sort((a, b) => Number(b.audience?.includes(role) ?? false) - Number(a.audience?.includes(role) ?? false))

  return (
    <>
      <PageHeader pageKey="faq" />
      <ul className="space-y-3">
        {items.map((f) => (
          <li key={f.question}>
            <details className="group rounded-lg border border-line bg-surface open:border-accent/50">
              <summary className="flex cursor-pointer list-none items-start gap-3 p-4 [&::-webkit-details-marker]:hidden">
                <ChevronRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted transition-transform group-open:rotate-90" />
                <span className="flex-1 font-medium">{f.question}</span>
                <RecommendedTag audience={f.audience} className="hidden shrink-0 sm:inline-flex" />
              </summary>
              <div className="border-t border-line px-4 pb-4 pl-11 pt-3">
                <Markdown>{f.answer}</Markdown>
              </div>
            </details>
          </li>
        ))}
      </ul>
    </>
  )
}

import { Printer } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SERVICE_MODEL_LABEL } from '../components/streams/ServiceModelBadge'
import { TemplateActions } from '../components/templates/TemplateActions'
import { Markdown } from '../components/ui/Markdown'
import { PageHeader } from '../components/ui/PageHeader'
import { RecommendedTag } from '../components/ui/RecommendedTag'
import { useRole } from '../lib/role'
import { streamPath } from '../config/routes'
import { getStreamsUsingTemplate, getTemplate, getTemplateCategory, ROLE_LIST } from '../lib/content/load'
import { NotFoundPage } from './NotFoundPage'

export function TemplateDetailPage() {
  const { id = '' } = useParams()
  const { role } = useRole()
  const [view, setView] = useState<'preview' | 'source'>('preview')
  const t = getTemplate(id)
  if (!t) return <NotFoundPage />

  const streams = getStreamsUsingTemplate(t.id)
  const roleLabel = (r: string) => ROLE_LIST.find((x) => x.id === r)?.short ?? r

  return (
    <>
      <PageHeader
        pageKey="templates"
        title={t.title}
        summary={t.purpose}
        owner={t.owner}
        lastReviewed={t.lastReviewed}
        badges={t.audience.includes(role) ? <RecommendedTag audience={t.audience} /> : undefined}
      />

      <dl className="no-print mb-6 grid gap-4 rounded-lg border border-line bg-surface p-4 text-sm sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="font-medium">When to use it</dt>
          <dd className="mt-0.5 text-muted">{t.whenToUse}</dd>
        </div>
        <div>
          <dt className="font-medium">Category</dt>
          <dd className="mt-0.5 text-muted">{getTemplateCategory(t.category)?.label}</dd>
        </div>
        <div>
          <dt className="font-medium">For</dt>
          <dd className="mt-0.5 text-muted">{t.audience.map(roleLabel).join(', ')}</dd>
        </div>
        <div>
          <dt className="font-medium">Fits stream types</dt>
          <dd className="mt-0.5 text-muted">{t.streamTypes.map((m) => SERVICE_MODEL_LABEL[m]).join(', ')}</dd>
        </div>
        <div>
          <dt className="font-medium">Suggested for these streams</dt>
          <dd className="mt-0.5">
            {streams.length ? (
              <ul className="flex flex-wrap gap-x-3 gap-y-1">
                {streams.map((s) => (
                  <li key={s.id}>
                    <Link to={streamPath(s.id)} className="text-accent hover:underline">
                      {s.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <span className="text-muted">Not linked to a stream yet</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="View" className="mr-auto inline-flex rounded-md border border-line p-0.5 text-sm">
          {(['preview', 'source'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={`rounded px-2.5 py-1 ${view === v ? 'bg-accent-soft font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              {v === 'preview' ? 'Preview' : 'Markdown'}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-2 text-sm font-medium hover:border-accent/60"
        >
          <Printer aria-hidden="true" className="size-4" />
          Print
        </button>
        <TemplateActions template={t} />
      </div>

      <section aria-label="Template" className="print-document rounded-lg border border-line bg-surface p-5 sm:p-8">
        {view === 'preview' ? (
          <Markdown demote>{t.body}</Markdown>
        ) : (
          <pre className="overflow-x-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">{t.body}</pre>
        )}
      </section>

      <p className="no-print mt-6 text-sm">
        <Link to="/templates" className="text-accent hover:underline">
          Back to all templates
        </Link>
      </p>
    </>
  )
}

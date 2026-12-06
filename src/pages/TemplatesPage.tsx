import { Search } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SERVICE_MODEL_LABEL } from '../components/streams/ServiceModelBadge'
import { TemplateActions } from '../components/templates/TemplateActions'
import { PageHeader } from '../components/ui/PageHeader'
import { RecommendedTag } from '../components/ui/RecommendedTag'
import { Snippet } from '../components/ui/Snippet'
import { templatePath } from '../config/routes'
import { getTemplateCategory, ROLE_LIST, TEMPLATE_CATEGORIES, TEMPLATES } from '../lib/content/load'
import type { ServiceModel } from '../lib/content/schema'

const MODELS: ServiceModel[] = ['run', 'change', 'mixed']
const field = 'rounded-md border border-line bg-canvas px-2.5 py-2 text-sm text-ink'

export function TemplatesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const category = params.get('category') ?? ''
  const audience = params.get('audience') ?? ''
  const model = params.get('model') ?? ''

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const order = (id: string) => TEMPLATE_CATEGORIES.findIndex((c) => c.id === id)
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return TEMPLATES.filter(
      (t) =>
        (!category || t.category === category) &&
        (!audience || t.audience.includes(audience)) &&
        (!model || t.streamTypes.includes(model as ServiceModel)) &&
        (!needle || [t.title, t.purpose, t.whenToUse].some((s) => s.toLowerCase().includes(needle))),
    ).sort((a, b) => order(a.category) - order(b.category) || a.title.localeCompare(b.title))
  }, [q, category, audience, model])

  const roleShort = (id: string) => ROLE_LIST.find((r) => r.id === id)?.short ?? id
  const anyFilter = q || category || audience || model

  return (
    <>
      <PageHeader pageKey="templates" />
      <Snippet id="templates-intro" className="mb-8" />

      <section aria-labelledby="tpl-filter" className="no-print mb-6 rounded-lg border border-line bg-surface p-4">
        <h2 id="tpl-filter" className="sr-only">
          Filter templates
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm sm:col-span-2 lg:col-span-1">
            <span className="mb-1 block font-medium">Search</span>
            <span className="relative block">
              <Search aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => set('q', e.target.value)}
                placeholder="e.g. retro, incident"
                className={`${field} w-full pl-8`}
              />
            </span>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Category</span>
            <select value={category} onChange={(e) => set('category', e.target.value)} className={`${field} w-full`}>
              <option value="">All categories</option>
              {TEMPLATE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">For</span>
            <select value={audience} onChange={(e) => set('audience', e.target.value)} className={`${field} w-full`}>
              <option value="">Everyone</option>
              {ROLE_LIST.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.short}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium">Stream type</span>
            <select value={model} onChange={(e) => set('model', e.target.value)} className={`${field} w-full`}>
              <option value="">Any</option>
              {MODELS.map((m) => (
                <option key={m} value={m}>
                  {SERVICE_MODEL_LABEL[m]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-sm text-muted">
          Showing {filtered.length} of {TEMPLATES.length} templates
        </p>
        {anyFilter && (
          <button type="button" onClick={() => setParams({}, { replace: true })} className="no-print text-sm font-medium text-accent hover:underline">
            Clear filters
          </button>
        )}
      </div>

      {filtered.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {filtered.map((t) => (
            <li key={t.id}>
              <article className="relative flex h-full flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent/60">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">{getTemplateCategory(t.category)?.label}</p>
                  <RecommendedTag audience={t.audience} />
                </div>
                <h3 className="font-semibold">
                  <Link to={templatePath(t.id)} className="after:absolute after:inset-0 after:content-[''] hover:underline">
                    {t.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm">{t.purpose}</p>
                <p className="mt-2 text-sm text-muted">
                  <span className="font-medium text-ink">When: </span>
                  {t.whenToUse}
                </p>
                <p className="mt-3 text-xs text-muted">
                  For {t.audience.map(roleShort).join(', ')} · {t.streamTypes.map((m) => SERVICE_MODEL_LABEL[m]).join(', ')} streams
                </p>
                <div className="mt-auto pt-4">
                  <TemplateActions template={t} compact />
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-muted">No templates match these filters.</p>
      )}
    </>
  )
}

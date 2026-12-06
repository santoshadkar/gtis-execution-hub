import { HelpCircle, Network, Search } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { SERVICE_MODEL_LABEL } from '../components/streams/ServiceModelBadge'
import { StreamCard } from '../components/streams/StreamCard'
import { PageHeader } from '../components/ui/PageHeader'
import { Snippet, snippetTitle } from '../components/ui/Snippet'
import { UnverifiedBadge } from '../components/ui/UnverifiedBadge'
import { getDependents, STREAMS } from '../lib/content/load'
import type { ServiceModel } from '../lib/content/schema'

const MODELS: (ServiceModel | 'all')[] = ['all', 'run', 'change', 'mixed']

export function StreamsPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const model = (MODELS.includes(params.get('model') as ServiceModel) ? params.get('model') : 'all') as ServiceModel | 'all'

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (value && value !== 'all') next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return STREAMS.filter((s) => {
      if (model !== 'all' && s.serviceModel !== model) return false
      if (!needle) return true
      return [s.name, s.shortDescription, s.purpose, ...s.typicalWorkTypes, ...s.keyStakeholders].some((t) =>
        t.toLowerCase().includes(needle),
      )
    })
  }, [q, model])

  const counts = useMemo(
    () => Object.fromEntries(MODELS.map((m) => [m, m === 'all' ? STREAMS.length : STREAMS.filter((s) => s.serviceModel === m).length])),
    [],
  )
  const anyUnverified = STREAMS.some((s) => !s.verified)

  return (
    <>
      <PageHeader pageKey="streams" badges={anyUnverified ? <UnverifiedBadge /> : undefined} />

      <Snippet id="streams-intro" className="mb-8" />

      <section aria-labelledby="filter-heading" className="no-print mb-6 rounded-lg border border-line bg-surface p-4">
        <h2 id="filter-heading" className="sr-only">
          Filter streams
        </h2>
        <div className="flex flex-col gap-4 md:flex-row md:items-end">
          <label className="flex-1 text-sm">
            <span className="mb-1 block font-medium">Search streams</span>
            <span className="relative block">
              <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={q}
                onChange={(e) => set('q', e.target.value)}
                placeholder="e.g. firewall, patching, migration"
                className="w-full rounded-md border border-line bg-canvas py-2 pl-9 pr-3 text-ink placeholder:text-muted"
              />
            </span>
          </label>
          <fieldset className="text-sm">
            <legend className="mb-1 font-medium">Service model</legend>
            <div className="flex flex-wrap gap-1.5">
              {MODELS.map((m) => (
                <label
                  key={m}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${
                    model === m ? 'border-accent bg-accent-soft font-medium text-ink' : 'border-line text-muted hover:text-ink'
                  }`}
                >
                  <input type="radio" name="model" value={m} checked={model === m} onChange={() => set('model', m)} className="sr-only" />
                  {m === 'all' ? 'All' : SERVICE_MODEL_LABEL[m]} ({counts[m]})
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p aria-live="polite" className="text-sm text-muted">
          Showing {filtered.length} of {STREAMS.length} streams
        </p>
        <Link to="/streams/map" className="no-print inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline">
          <Network aria-hidden="true" className="size-4" />
          Open the stream map
        </Link>
      </div>

      {filtered.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => (
            <StreamCard key={s.id} stream={s} dependents={getDependents(s.id).length} />
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-muted">
          No streams match. Try a different word or choose “All”.
        </p>
      )}

      <details className="no-print group mt-10 rounded-lg border border-line bg-surface">
        <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-medium [&::-webkit-details-marker]:hidden">
          <HelpCircle aria-hidden="true" className="size-4 text-accent" />
          {snippetTitle('streams-edit-help')}
          <span aria-hidden="true" className="ml-auto text-muted transition-transform group-open:rotate-90">
            ›
          </span>
        </summary>
        <div className="border-t border-line p-4">
          <Snippet id="streams-edit-help" />
        </div>
      </details>
    </>
  )
}

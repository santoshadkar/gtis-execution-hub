import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { streamPath } from '../../config/routes'
import type { StreamWithMeta } from '../../lib/content/load'
import { UnverifiedBadge } from '../ui/UnverifiedBadge'
import { ServiceModelBadge } from './ServiceModelBadge'

export function StreamCard({ stream, dependents }: { stream: StreamWithMeta; dependents: number }) {
  return (
    <article className="relative flex flex-col rounded-lg border border-line bg-surface p-5 transition-colors hover:border-accent/60">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <ServiceModelBadge model={stream.serviceModel} />
        {!stream.verified && <UnverifiedBadge compact />}
      </div>
      <h3 className="font-semibold">
        <Link to={streamPath(stream.id)} className="after:absolute after:inset-0 after:content-[''] hover:underline">
          {stream.name}
        </Link>
      </h3>
      <p className="mt-2 text-sm text-muted">{stream.shortDescription}</p>
      <dl className="mt-auto flex gap-4 pt-4 text-xs text-muted">
        <div>
          <dt className="inline">Depends on </dt>
          <dd className="inline font-medium text-ink">{stream.dependenciesOn.length}</dd>
        </div>
        <div>
          <dt className="inline">Depended on by </dt>
          <dd className="inline font-medium text-ink">{dependents}</dd>
        </div>
        <ArrowRight aria-hidden="true" className="ml-auto size-4" />
      </dl>
    </article>
  )
}

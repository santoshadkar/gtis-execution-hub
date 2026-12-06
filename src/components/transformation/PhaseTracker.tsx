import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CURRENT_PHASE, PHASES } from '../../lib/content/load'
import { usePhaseProgress } from '../../lib/usePhaseProgress'
import { UnverifiedBadge } from '../ui/UnverifiedBadge'

function formatDate(iso: string) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/**
 * The five transformation phases as a stepper. "Current" comes from transformation.json (where GTIS is);
 * the bars show this reader's own checklist progress, saved in their browser.
 */
export function PhaseTracker({ selected }: { selected?: string }) {
  const progress = usePhaseProgress()
  const currentIndex = PHASES.findIndex((p) => p.id === CURRENT_PHASE?.id)

  return (
    <div>
      {CURRENT_PHASE && currentIndex >= 0 && (
        <p className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          <span>
            GTIS is in the <strong>{PHASES[currentIndex].name}</strong> phase (as of {formatDate(CURRENT_PHASE.asOf)}).
          </span>
          {!CURRENT_PHASE.verified && <UnverifiedBadge />}
        </p>
      )}
      <ol className="grid gap-2 sm:grid-cols-5">
        {PHASES.map((p, i) => {
          const prog = progress[p.id]
          const isCurrent = i === currentIndex
          const isPast = currentIndex >= 0 && i < currentIndex
          const isSelected = selected === p.id
          return (
            <li key={p.id}>
              <Link
                to={`/transformation?phase=${p.id}`}
                aria-current={isSelected ? 'step' : undefined}
                className={`flex h-full flex-col gap-2 rounded-lg border p-3 transition-colors hover:border-accent/60 ${
                  isCurrent ? 'border-accent bg-accent-soft' : 'border-line bg-surface'
                } ${isSelected ? 'ring-2 ring-accent' : ''}`}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      isPast ? 'bg-accent text-accent-ink' : isCurrent ? 'border-2 border-accent text-ink' : 'border border-line text-muted'
                    }`}
                  >
                    {isPast ? <Check className="size-3.5" /> : i + 1}
                  </span>
                  <span className="font-medium">{p.name}</span>
                </span>
                <span className="text-xs text-muted">
                  {isCurrent ? 'Current phase' : isPast ? 'Earlier phase' : 'Later phase'}
                  <span className="sr-only">. Your checklist: {prog.done} of {prog.total} done.</span>
                </span>
                <span aria-hidden="true" className="flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${prog.pct}%` }} />
                  </span>
                  <span className="text-xs tabular-nums text-muted">
                    {prog.done}/{prog.total}
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
      <p className="mt-2 text-xs text-muted">Bars show your own checklist ticks, saved in this browser.</p>
    </div>
  )
}

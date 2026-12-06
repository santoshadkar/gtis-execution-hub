import { Hammer } from 'lucide-react'
import type { ReactNode } from 'react'

/** Temporary marker for sections still being built. Remove from a page once its phase lands. */
export function BuildNote({ phase, children }: { phase: number; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-lg border border-dashed border-line bg-surface p-5 text-sm">
      <Hammer aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />
      <div>
        <p className="font-medium">Coming in build phase {phase}</p>
        <div className="mt-1 text-muted">{children}</div>
      </div>
    </div>
  )
}

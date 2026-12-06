import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { Metric } from '../../lib/content/schema'

const DIRECTION = {
  'higher-better': { icon: ArrowUp, label: 'Higher is usually better' },
  'lower-better': { icon: ArrowDown, label: 'Lower is usually better' },
  context: { icon: ArrowUpDown, label: 'Read in context, no fixed direction' },
} as const

export function directionLabel(d: Metric['direction']) {
  return DIRECTION[d].label
}

/** Small "which way is better" indicator. */
export function DirectionHint({ direction }: { direction: Metric['direction'] }) {
  const { icon: Icon, label } = DIRECTION[direction]
  return (
    <span className="inline-flex items-center gap-1 text-xs text-muted">
      <Icon aria-hidden="true" className="size-3.5" />
      {label}
    </span>
  )
}

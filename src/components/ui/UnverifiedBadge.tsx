import { CircleAlert } from 'lucide-react'

/** Shown next to anything that is a placeholder and not yet confirmed for the real GTIS organisation. */
export function UnverifiedBadge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-warn-line bg-warn-soft px-2 py-0.5 text-xs font-medium text-warn-ink ${className}`}
      title="This is placeholder content. Confirm it with GTIS leadership before relying on it."
    >
      <CircleAlert aria-hidden="true" className="size-3.5" />
      Unverified, confirm with GTIS leadership
    </span>
  )
}

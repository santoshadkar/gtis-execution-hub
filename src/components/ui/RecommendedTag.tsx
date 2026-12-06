import { Star } from 'lucide-react'
import { useRole } from '../../lib/role'

/** Shown on content whose audience includes the reader's chosen role (the "role lens"). */
export function RecommendedTag({ audience, className = '' }: { audience?: string[]; className?: string }) {
  const { role } = useRole()
  if (!audience?.includes(role)) return null
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-ink ${className}`}>
      <Star aria-hidden="true" className="size-3 fill-current text-accent" />
      Recommended for you
    </span>
  )
}

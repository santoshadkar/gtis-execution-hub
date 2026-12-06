import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { NAV } from '../../config/nav'

/** Breadcrumb trail derived from the URL. Unknown segments are title-cased from the slug. */
export function Breadcrumbs({ labels = {} }: { labels?: Record<string, string> }) {
  const { pathname } = useLocation()
  if (pathname === '/') return null
  const parts = pathname.split('/').filter(Boolean)
  const crumbs = parts.map((_, i) => {
    const to = '/' + parts.slice(0, i + 1).join('/')
    const label =
      labels[to] ??
      NAV.find((n) => n.to === to)?.label ??
      decodeURIComponent(parts[i]).replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    return { to, label }
  })
  return (
    <nav aria-label="Breadcrumb" className="no-print mb-4 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link to="/" className="hover:text-ink hover:underline">
            Home
          </Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={c.to} className="flex items-center gap-1">
            <ChevronRight aria-hidden="true" className="size-3.5" />
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-ink">
                {c.label}
              </span>
            ) : (
              <Link to={c.to} className="hover:text-ink hover:underline">
                {c.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

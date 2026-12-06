import { ChevronRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { crumbLabel } from '../../config/nav'

/** Breadcrumb trail derived from the URL; labels come from the nav (which reads content). */
export function Breadcrumbs() {
  const { pathname } = useLocation()
  if (pathname === '/') return null
  const parts = pathname.split('/').filter(Boolean)
  const crumbs = parts.map((_, i) => {
    const to = '/' + parts.slice(0, i + 1).join('/')
    return { to, label: crumbLabel(to) }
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

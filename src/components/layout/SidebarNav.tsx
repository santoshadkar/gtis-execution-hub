import { Star } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import { NAV } from '../../config/nav'
import { ROLE_LIST } from '../../lib/content/load'
import { useRole } from '../../lib/role'

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { role } = useRole()
  const focus = new Set<string>(ROLE_LIST.find((r) => r.id === role)?.focusSections ?? [])
  return (
    <nav aria-label="Main">
      <ul className="space-y-0.5">
        {NAV.map(({ to, label, icon: Icon, children, pageKey }) => {
          const inSection = to !== '/' && (pathname === to || pathname.startsWith(to + '/'))
          return (
            <li key={to}>
              <NavLink
                to={to}
                end
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive ? 'bg-accent-soft text-ink' : inSection ? 'text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'
                  }`
                }
              >
                <Icon aria-hidden="true" className={`size-4 shrink-0 ${inSection || pathname === to ? 'text-accent' : ''}`} />
                {label}
                {focus.has(pageKey) && (
                  <>
                    <Star aria-hidden="true" className="ml-auto size-3 fill-current text-accent" />
                    <span className="sr-only"> (recommended for your role)</span>
                  </>
                )}
              </NavLink>
              {children && inSection && (
                <ul className="mb-2 ml-5 mt-0.5 space-y-0.5 border-l border-line pl-2">
                  {children.map((c) => (
                    <li key={c.to}>
                      <NavLink
                        to={c.to}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `block rounded-md px-2 py-1.5 text-[13px] leading-snug transition-colors ${
                            isActive ? 'bg-accent-soft font-medium text-ink' : 'text-muted hover:bg-surface-2 hover:text-ink'
                          }`
                        }
                      >
                        {c.label}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

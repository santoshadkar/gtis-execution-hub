import { Menu, Monitor, Moon, Search, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import site from '../../content/site.json'
import { ROLES, useRole, type RoleId } from '../../lib/role'
import { useTheme, type ThemeChoice } from '../../lib/theme'

const NEXT_THEME: Record<ThemeChoice, ThemeChoice> = { system: 'light', light: 'dark', dark: 'system' }
const THEME_ICON = { system: Monitor, light: Sun, dark: Moon }

const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)

export function Header({ onOpenMenu, onOpenSearch }: { onOpenMenu: () => void; onOpenSearch: () => void }) {
  const { choice, setChoice } = useTheme()
  const { role, setRole } = useRole()
  const ThemeIcon = THEME_ICON[choice]
  const shortcut = IS_MAC ? '⌘K' : 'Ctrl K'

  return (
    <header className="no-print sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-surface/80">
      <div className="flex h-14 items-center gap-3 px-4 lg:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          className="-ml-2 rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink lg:hidden"
          aria-label="Open menu"
        >
          <Menu aria-hidden="true" className="size-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 font-semibold">
          <img src="./favicon.svg" alt="" className="size-7" />
          <span className="hidden sm:inline">{site.name}</span>
          <span className="sm:hidden">{site.orgName} Hub</span>
        </Link>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-keyshortcuts={IS_MAC ? 'Meta+K' : 'Control+K'}
            className="flex items-center gap-2 rounded-md border-line p-2 text-sm text-muted hover:bg-surface-2 hover:text-ink md:w-56 md:border md:bg-canvas md:px-3 md:py-1.5"
          >
            <Search aria-hidden="true" className="size-5 md:size-4" />
            {/* The accessible name starts with the visible word "Search" (WCAG 2.5.3, label in name). */}
            <span className="sr-only md:not-sr-only">Search…</span>
            <span className="sr-only"> the hub</span>
            <kbd aria-hidden="true" className="ml-auto hidden rounded border border-line px-1.5 text-xs md:inline">
              {shortcut}
            </kbd>
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-muted md:inline">Viewing as</span>
            <span className="sr-only md:hidden">Viewing as</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as RoleId)}
              className="rounded-md border border-line bg-surface px-2 py-1.5 text-sm text-ink"
            >
              {ROLES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.short}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setChoice(NEXT_THEME[choice])}
            className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
            aria-label={`Theme: ${choice}. Switch to ${NEXT_THEME[choice]}`}
            title={`Theme: ${choice}`}
          >
            <ThemeIcon aria-hidden="true" className="size-5" />
          </button>
        </div>
      </div>
    </header>
  )
}

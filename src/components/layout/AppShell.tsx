import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { SITE } from '../../lib/content/load'

// Search (fuse.js and its index) downloads the first time someone opens it.
const CommandPalette = lazy(() => import('../search/CommandPalette').then((m) => ({ default: m.CommandPalette })))
import { Breadcrumbs } from './Breadcrumbs'
import { Footer } from './Footer'
import { Header } from './Header'
import { MobileDrawer } from './MobileDrawer'
import { SidebarNav } from './SidebarNav'

export function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  // Remember what had focus before search opened, to return there when search is dismissed.
  const focusBeforeSearch = useRef<HTMLElement | null>(null)
  const openSearch = useCallback(() => {
    focusBeforeSearch.current = document.activeElement as HTMLElement | null
    setMenuOpen(false)
    setSearchOpen(true)
  }, [])
  const closeSearch = useCallback((restoreFocus: boolean) => {
    setSearchOpen(false)
    if (restoreFocus) requestAnimationFrame(() => focusBeforeSearch.current?.focus())
  }, [])
  const { pathname } = useLocation()

  // New page: start at the top and move focus to main so screen readers announce the change.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  // Printing: open every collapsed <details> (FAQ answers, help panels) so they appear on paper,
  // then put them back as they were.
  useEffect(() => {
    let opened: HTMLDetailsElement[] = []
    const before = () => {
      opened = [...document.querySelectorAll<HTMLDetailsElement>('details:not([open])')]
      opened.forEach((d) => (d.open = true))
    }
    const after = () => {
      opened.forEach((d) => (d.open = false))
      opened = []
    }
    window.addEventListener('beforeprint', before)
    window.addEventListener('afterprint', after)
    return () => {
      window.removeEventListener('beforeprint', before)
      window.removeEventListener('afterprint', after)
    }
  }, [])

  // Ctrl+K (Windows/Linux) or Cmd+K (Mac) opens search from anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (searchOpen) closeSearch(true)
        else openSearch()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [searchOpen, openSearch, closeSearch])

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink"
      >
        Skip to content
      </a>
      <Header onOpenMenu={() => setMenuOpen(true)} onOpenSearch={openSearch} />
      <MobileDrawer open={menuOpen} onClose={closeMenu} />
      {/* Mounted only while open, so every search starts with an empty box and fresh state. */}
      {searchOpen && (
        <Suspense fallback={null}>
          <CommandPalette open onClose={closeSearch} />
        </Suspense>
      )}

      <div className="flex">
        <aside aria-label="Site sections" className="no-print sticky top-14 hidden h-[calc(100vh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r border-line bg-surface p-3 lg:block">
          <SidebarNav />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-10">
            {/* Printed pages say where they came from; the screen header is not printed. */}
            <p className="mb-4 hidden border-b border-line pb-2 text-xs print:block">{SITE.name}</p>
            <Breadcrumbs />
            {/* Pages are lazy-loaded (App.tsx); this shows briefly while one downloads. */}
            <Suspense fallback={<p className="text-muted" role="status">Loading…</p>}>
              <Outlet />
            </Suspense>
          </main>
          <Footer />
        </div>
      </div>
    </div>
  )
}

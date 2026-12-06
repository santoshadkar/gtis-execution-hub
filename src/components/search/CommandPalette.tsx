import { CornerDownLeft, Search, Star, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { crumbLabel } from '../../config/nav'
import { ROLE_LIST } from '../../lib/content/load'
import { useRole } from '../../lib/role'
import { search, snippetFor } from '../../lib/search'

interface Item {
  key: string
  title: string
  section: string
  path: string
  detail: string
  recommended: boolean
}

/**
 * Site-wide search, opened with Ctrl/Cmd+K or the header button. Implements the WAI-ARIA combobox
 * pattern: focus stays in the input, arrow keys move the active option, Enter opens it, Escape closes.
 */
/** `onClose(restoreFocus)`: true when dismissed (Escape, close, backdrop), false when a result was opened. */
export function CommandPalette({ open, onClose }: { open: boolean; onClose: (restoreFocus: boolean) => void }) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const navigate = useNavigate()
  const { role } = useRole()
  const listId = useId()
  const roleInfo = ROLE_LIST.find((r) => r.id === role)

  const items: Item[] = useMemo(() => {
    if (query.trim().length < 2) {
      return (roleInfo?.startHere ?? []).map((s) => ({
        key: `start:${s.to}`,
        title: crumbLabel(s.to.split('?')[0]),
        section: crumbLabel('/' + s.to.split(/[/?]/)[1]),
        path: s.to,
        detail: s.why,
        recommended: true,
      }))
    }
    return search(query).map((r) => ({
      key: r.item.id,
      title: r.item.title,
      section: r.item.section,
      path: r.item.path,
      detail: snippetFor(r),
      recommended: r.item.audience?.includes(role) ?? false,
    }))
  }, [query, role, roleInfo])

  useEffect(() => setActive(0), [query])

  // Open: reset, focus the input (autoFocus too, so typing straight after Ctrl+K is not lost), lock page scroll.
  // The parent restores focus on dismiss, because by now autoFocus has already moved it.
  useEffect(() => {
    if (!open) return
    setQuery('')
    setActive(0)
    inputRef.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null

  const go = (item: Item | undefined) => {
    if (!item) return
    onClose(false)
    navigate(item.path)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(a + 1, items.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(a - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      go(items[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose(true)
    } else if (e.key === 'Tab') {
      // Keep focus inside the dialog, cycling input -> results (scrollable) -> close button.
      e.preventDefault()
      const root = e.currentTarget as HTMLElement
      const stops = [inputRef.current, root.querySelector<HTMLElement>('[data-results]'), root.querySelector<HTMLElement>('[data-close]')].filter(
        (x): x is HTMLElement => !!x,
      )
      const i = stops.indexOf(document.activeElement as HTMLElement)
      const next = e.shiftKey ? (i <= 0 ? stops.length - 1 : i - 1) : (i + 1) % stops.length
      stops[next].focus()
    }
  }

  const showingStartHere = query.trim().length < 2

  return (
    <div className="no-print fixed inset-0 z-[70] flex items-start justify-center p-3 pt-[10vh] sm:p-6 sm:pt-[12vh]" onKeyDown={onKeyDown}>
      <div className="absolute inset-0 bg-black/45" aria-hidden="true" onClick={() => onClose(true)} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search the hub"
        className="relative flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-line px-4">
          <Search aria-hidden="true" className="size-5 shrink-0 text-muted" />
          <input
            ref={inputRef}
            autoFocus
            type="text"
            role="combobox"
            aria-expanded={items.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
            aria-label="Search streams, playbook, templates, metrics and more"
            placeholder="Search streams, playbook, templates, metrics…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-w-0 flex-1 bg-transparent py-4 text-base text-ink outline-none placeholder:text-muted"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" data-close onClick={() => onClose(true)} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink" aria-label="Close search">
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto" tabIndex={0} data-results>
          {/* Focusable so keyboard users can scroll a long list (arrow keys in the box also move through it). */}
          <p className="px-4 pb-1 pt-3 text-xs font-medium uppercase tracking-wide text-muted" aria-live="polite">
            {showingStartHere
              ? `Start here as ${roleInfo?.short ?? 'reader'}`
              : items.length
                ? `${items.length} result${items.length === 1 ? '' : 's'}`
                : 'No results. Try a shorter or different word.'}
          </p>
          <ul id={listId} ref={listRef} role="listbox" aria-label="Results" className="px-2 pb-2">
            {items.map((item, i) => (
              <li
                key={item.key}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => go(item)}
                className={`flex cursor-pointer gap-3 rounded-lg px-3 py-2.5 ${i === active ? 'bg-accent-soft' : ''}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="font-medium text-ink">{item.title}</span>
                    <span className="text-xs text-muted">{item.section}</span>
                    {item.recommended && !showingStartHere && (
                      <span className="inline-flex items-center gap-0.5 text-xs text-muted">
                        <Star aria-hidden="true" className="size-3 fill-current text-accent" />
                        <span>For you</span>
                      </span>
                    )}
                  </span>
                  {item.detail && <span className="mt-0.5 line-clamp-2 block text-sm text-muted">{item.detail}</span>}
                </span>
                {i === active && <CornerDownLeft aria-hidden="true" className="mt-1 size-4 shrink-0 text-muted" />}
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden items-center gap-4 border-t border-line px-4 py-2 text-xs text-muted sm:flex">
          <span>
            <kbd className="rounded border border-line px-1">↑</kbd> <kbd className="rounded border border-line px-1">↓</kbd> to move
          </span>
          <span>
            <kbd className="rounded border border-line px-1">Enter</kbd> to open
          </span>
          <span>
            <kbd className="rounded border border-line px-1">Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  )
}

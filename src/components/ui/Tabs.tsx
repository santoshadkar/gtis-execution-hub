import { useEffect, useRef, type ReactNode } from 'react'

export interface TabDef<T extends string> {
  id: T
  label: string
  content: ReactNode
}

interface Props<T extends string> {
  tabs: TabDef<T>[]
  active: T
  onChange: (id: T) => void
  label: string
}

/**
 * WAI-ARIA tabs: arrow keys move between tabs, Home/End jump to the ends, Tab moves into the panel.
 * All panels are rendered (hidden ones with `hidden`) so printing shows every tab.
 */
export function Tabs<T extends string>({ tabs, active, onChange, label }: Props<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const listRef = useRef<HTMLDivElement>(null)

  // On narrow screens the tab strip scrolls sideways: keep the selected tab in view
  // (without scrolling the page itself).
  useEffect(() => {
    const list = listRef.current
    const tab = refs.current[tabs.findIndex((t) => t.id === active)]
    if (!list || !tab) return
    const left = tab.offsetLeft - list.offsetLeft
    if (left < list.scrollLeft || left + tab.offsetWidth > list.scrollLeft + list.clientWidth) {
      list.scrollLeft = left - 16
    }
  }, [active, tabs])

  const onKeyDown = (e: React.KeyboardEvent, index: number) => {
    const last = tabs.length - 1
    const next =
      e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : null
    if (next === null) return
    e.preventDefault()
    onChange(tabs[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div>
      <div ref={listRef} role="tablist" aria-label={label} className="no-print -mx-4 flex gap-1 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
        {tabs.map((t, i) => {
          const selected = t.id === active
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[i] = el
              }}
              role="tab"
              type="button"
              id={`tab-${t.id}`}
              aria-selected={selected}
              aria-controls={`panel-${t.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(t.id)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={`-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                selected ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          )
        })}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={t.id !== active}
          tabIndex={0}
          className="print-panel pt-6 outline-none"
        >
          {/* Panel heading: read by screen readers (keeps h1 > h2 > h3 order) and printed; visually the tab names it. */}
          <h2 className="sr-only print:not-sr-only print:mb-4 print:text-xl print:font-semibold">{t.label}</h2>
          {t.content}
        </div>
      ))}
    </div>
  )
}

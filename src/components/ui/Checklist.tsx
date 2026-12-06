import { useStoredState } from '../../lib/useStoredState'

interface Props {
  /** localStorage key; ticks are saved in this browser only. */
  storageKey: string
  items: { id: string; text: string }[]
  label: string
}

/** Tick-list with a progress bar. State lives in localStorage under gtis.<storageKey>. */
export function Checklist({ storageKey, items, label }: Props) {
  const [done, setDone] = useStoredState<string[]>(storageKey, [])
  const valid = done.filter((id) => items.some((i) => i.id === id))
  const pct = items.length ? Math.round((valid.length / items.length) * 100) : 0

  const toggle = (id: string) => setDone(valid.includes(id) ? valid.filter((d) => d !== id) : [...valid, id])

  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <div
          role="progressbar"
          aria-label={`${label} progress`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
          className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"
        >
          <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs text-muted tabular-nums">
          {valid.length}/{items.length}
        </span>
      </div>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item.id}>
            <label className="flex cursor-pointer gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={valid.includes(item.id)}
                onChange={() => toggle(item.id)}
                className="mt-0.5 size-4 shrink-0 accent-[var(--c-accent)]"
              />
              <span className={valid.includes(item.id) ? 'text-muted line-through' : ''}>{item.text}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}

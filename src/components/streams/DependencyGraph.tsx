import { useMemo, useState } from 'react'
import { useHref } from 'react-router-dom'
import type { StreamWithMeta } from '../../lib/content/load'
import type { ServiceModel } from '../../lib/content/schema'

/**
 * Stream dependency graph, drawn as plain SVG (no graph library). Streams sit on an ellipse;
 * an arrow A -> B means "A depends on B". Hovering or focusing a stream highlights what it
 * depends on (accent) and what depends on it (amber). Works for any number of streams.
 */

const W = 960
const H = 720
const NODE_W = 196
const LINE_H = 19
const PAD_Y = 12

const NODE_STYLE: Record<ServiceModel, string> = {
  run: 'fill-sky-50 stroke-sky-400 dark:fill-sky-950 dark:stroke-sky-700',
  change: 'fill-violet-50 stroke-violet-400 dark:fill-violet-950 dark:stroke-violet-700',
  mixed: 'fill-emerald-50 stroke-emerald-400 dark:fill-emerald-950 dark:stroke-emerald-700',
}

function wrap(text: string, max = 22): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line)
      line = word
    } else line = line ? line + ' ' + word : word
  }
  if (line) lines.push(line)
  return lines.length > 3 ? [...lines.slice(0, 2), lines.slice(2).join(' ').slice(0, max - 1) + '…'] : lines
}

interface Node {
  s: StreamWithMeta
  x: number
  y: number
  h: number
  lines: string[]
}

/** Distance from a node centre to its rectangle edge along direction (dx, dy). */
function edgeOffset(n: Node, dx: number, dy: number) {
  const hw = NODE_W / 2 + 4
  const hh = n.h / 2 + 4
  return Math.min(dx ? hw / Math.abs(dx) : Infinity, dy ? hh / Math.abs(dy) : Infinity)
}

function StreamNode({
  n,
  state,
  onActivate,
  dependents,
}: {
  n: Node
  state: 'normal' | 'active' | 'related' | 'faded'
  onActivate: (id: string | null) => void
  dependents: number
}) {
  const href = useHref(`/streams/${n.s.id}`)
  const label = `${n.s.name}. ${n.s.serviceModel} stream. Depends on ${n.s.dependenciesOn.length}, depended on by ${dependents}. Open stream.`
  return (
    <a
      href={href}
      aria-label={label}
      onMouseEnter={() => onActivate(n.s.id)}
      onMouseLeave={() => onActivate(null)}
      onFocus={() => onActivate(n.s.id)}
      onBlur={() => onActivate(null)}
      className="group outline-none"
      style={{ opacity: state === 'faded' ? 0.3 : 1 }}
    >
      <rect
        x={n.x - NODE_W / 2}
        y={n.y - n.h / 2}
        width={NODE_W}
        height={n.h}
        rx={8}
        className={`${NODE_STYLE[n.s.serviceModel]} transition-[stroke-width] group-focus-visible:stroke-[var(--c-accent)]`}
        strokeWidth={state === 'active' ? 3 : 1.5}
      />
      {n.lines.map((line, i) => (
        <text
          key={i}
          x={n.x}
          y={n.y - ((n.lines.length - 1) * LINE_H) / 2 + i * LINE_H}
          dominantBaseline="middle"
          textAnchor="middle"
          className="fill-[var(--c-ink)] text-[15px] font-medium"
        >
          {/* Trailing space keeps words apart when lines are read as one string (accessible name). */}
          {i < n.lines.length - 1 ? `${line} ` : line}
        </text>
      ))}
    </a>
  )
}

export function DependencyGraph({
  streams,
  dependentsOf,
  model,
}: {
  streams: StreamWithMeta[]
  dependentsOf: (id: string) => number
  model: ServiceModel | 'all'
}) {
  const [active, setActive] = useState<string | null>(null)

  const nodes = useMemo(() => {
    const rx = W / 2 - NODE_W / 2 - 16
    const ry = H / 2 - 48
    return new Map(
      streams.map((s, i) => {
        const angle = -Math.PI / 2 + (i / streams.length) * Math.PI * 2
        const lines = wrap(s.name)
        return [s.id, { s, lines, h: lines.length * LINE_H + PAD_Y * 2, x: W / 2 + rx * Math.cos(angle), y: H / 2 + ry * Math.sin(angle) }]
      }),
    )
  }, [streams])

  const edges = useMemo(
    () =>
      streams.flatMap((s) =>
        s.dependenciesOn
          .filter((d) => nodes.has(d))
          .map((d) => {
            const a = nodes.get(s.id)!
            const b = nodes.get(d)!
            const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
            const dx = (b.x - a.x) / len
            const dy = (b.y - a.y) / len
            const ta = edgeOffset(a, dx, dy)
            const tb = edgeOffset(b, dx, dy)
            const x1 = a.x + dx * ta
            const y1 = a.y + dy * ta
            const x2 = b.x - dx * tb
            const y2 = b.y - dy * tb
            // Bend each edge to its left, so A->B and B->A do not overlap.
            const bend = 28
            const cx = (x1 + x2) / 2 - dy * bend
            const cy = (y1 + y2) / 2 + dx * bend
            return { from: s.id, to: d, path: `M${x1},${y1} Q${cx},${cy} ${x2},${y2}` }
          }),
      ),
    [streams, nodes],
  )

  const inModel = (id: string) => model === 'all' || nodes.get(id)?.s.serviceModel === model

  const nodeState = (id: string): 'normal' | 'active' | 'related' | 'faded' => {
    if (active) {
      if (id === active) return 'active'
      const related = edges.some((e) => (e.from === active && e.to === id) || (e.to === active && e.from === id))
      return related ? 'related' : 'faded'
    }
    return inModel(id) ? 'normal' : 'faded'
  }

  const edgeStyle = (e: { from: string; to: string }) => {
    if (active) {
      if (e.from === active) return { cls: 'stroke-[var(--c-accent)]', marker: 'url(#arrow-out)', opacity: 1, width: 2.5 }
      if (e.to === active) return { cls: 'stroke-amber-500', marker: 'url(#arrow-in)', opacity: 1, width: 2.5 }
      return { cls: 'stroke-[var(--c-muted)]', marker: 'url(#arrow)', opacity: 0.08, width: 1.25 }
    }
    const visible = inModel(e.from) || inModel(e.to)
    return { cls: 'stroke-[var(--c-muted)]', marker: 'url(#arrow)', opacity: visible ? 0.45 : 0.08, width: 1.25 }
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Stream dependency map" className="h-auto w-full min-w-[640px]">
      <defs>
        {[
          ['arrow', 'fill-[var(--c-muted)]'],
          ['arrow-out', 'fill-[var(--c-accent)]'],
          ['arrow-in', 'fill-amber-500'],
        ].map(([id, cls]) => (
          <marker key={id} id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" className={cls} />
          </marker>
        ))}
      </defs>
      <g aria-hidden="true">
        {edges.map((e) => {
          const st = edgeStyle(e)
          return (
            <path
              key={`${e.from}-${e.to}`}
              d={e.path}
              fill="none"
              className={st.cls}
              strokeWidth={st.width}
              strokeOpacity={st.opacity}
              markerEnd={st.marker}
              style={{ opacity: st.opacity < 0.1 ? 0.25 : 1 }}
            />
          )
        })}
      </g>
      {[...nodes.values()].map((n) => (
        <StreamNode key={n.s.id} n={n} state={nodeState(n.s.id)} onActivate={setActive} dependents={dependentsOf(n.s.id)} />
      ))}
    </svg>
  )
}

import type { Metric } from './content/schema'

export interface ScorecardRow {
  id: string // metric id
  values: (number | null)[]
  baseline: number | null
  target: number | null
}

export interface ScorecardState {
  periods: string[]
  rows: ScorecardRow[]
}

export const MIN_PERIODS = 3
export const MAX_PERIODS = 8

export function defaultPeriods(n = 6) {
  return Array.from({ length: n }, (_, i) => `P${i + 1}`)
}

export function emptyRow(id: string, periods: number): ScorecardRow {
  return { id, values: Array(periods).fill(null), baseline: null, target: null }
}

/** Parse a number typed by the user. Empty or invalid input means "no value". */
export function parseValue(raw: string): number | null {
  const t = raw.trim().replace(',', '.')
  if (!t) return null
  const n = Number(t)
  return Number.isFinite(n) ? n : null
}

export type TrendVerdict = 'better' | 'worse' | 'flat' | 'context' | 'not-enough'

/** Compare the first and last entered values, using the metric's direction. */
export function trend(values: (number | null)[], direction: Metric['direction']) {
  const points = values.filter((v): v is number => v !== null)
  if (points.length < 2) return { verdict: 'not-enough' as TrendVerdict, change: 0, first: 0, last: 0 }
  const first = points[0]
  const last = points[points.length - 1]
  const change = last - first
  let verdict: TrendVerdict
  if (direction === 'context') verdict = 'context'
  else if (change === 0) verdict = 'flat'
  else verdict = (change > 0) === (direction === 'higher-better') ? 'better' : 'worse'
  return { verdict, change, first, last }
}

export function formatNumber(n: number) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, '')
}

/** "6%" but "6 days". */
export function withUnit(n: number, unit?: string) {
  if (!unit) return formatNumber(n)
  return unit === '%' ? `${formatNumber(n)}%` : `${formatNumber(n)} ${unit}`
}

/** Markdown table of the scorecard, for pasting into an update. */
export function scorecardMarkdown(state: ScorecardState, name: (id: string) => string, unit: (id: string) => string | undefined) {
  const head = `| Metric | ${state.periods.join(' | ')} | Baseline | Target |`
  const sep = `| --- | ${state.periods.map(() => '---').join(' | ')} | --- | --- |`
  const rows = state.rows.map((r) => {
    const u = unit(r.id)
    const cell = (v: number | null) => (v === null ? '' : formatNumber(v))
    return `| ${name(r.id)}${u ? ` (${u})` : ''} | ${r.values.map(cell).join(' | ')} | ${cell(r.baseline)} | ${cell(r.target)} |`
  })
  return ['## Metrics scorecard', '', head, sep, ...rows, '', '_Baselines and targets are from our own data._', ''].join('\n')
}

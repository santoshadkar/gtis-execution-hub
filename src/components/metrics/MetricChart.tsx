import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { withUnit } from '../../lib/scorecard'
import { prefersReducedMotion, useChartColors } from '../../lib/useChartColors'

interface Props {
  periods: string[]
  values: (number | null)[]
  baseline: number | null
  target: number | null
  unit?: string
  label: string
}

/**
 * One metric over time. Single series, so no legend: the card title names it.
 * Baseline and target are dashed neutral reference lines with text labels (never the series colour).
 * Hover shows a crosshair and the value; the data table above the charts is the accessible view.
 */
export function MetricChart({ periods, values, baseline, target, unit, label }: Props) {
  const c = useChartColors()
  const data = periods.map((p, i) => ({ period: p, value: values[i] ?? null }))

  const known = [...values, baseline, target].filter((v): v is number => v !== null)
  if (!values.some((v) => v !== null)) {
    return (
      <div className="flex h-44 items-center justify-center rounded-md border border-dashed border-line text-sm text-muted">
        No values entered yet
      </div>
    )
  }
  // Pad the y-axis so the line, baseline and target never sit on the chart edge or on the axis labels.
  const lo = Math.min(...known)
  const hi = Math.max(...known)
  const pad = (hi - lo) * 0.15 || Math.max(Math.abs(hi) * 0.1, 1)
  const domain: [number, number] = [Math.max(lo - pad, lo >= 0 ? 0 : -Infinity), hi + pad]
  const fmt = (v: unknown) => (typeof v === 'number' ? withUnit(v, unit) : '')
  const refLabel = (text: string) => ({ value: text, position: 'insideTopRight' as const, fill: c.muted, fontSize: 11 })
  const tick = { fill: c.muted, fontSize: 11 }

  return (
    <div role="img" aria-label={`${label} chart. Values are in the table above.`} className="h-44 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 12, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={c.line} strokeDasharray="0" />
          <XAxis dataKey="period" tick={tick} tickLine={false} axisLine={{ stroke: c.line }} />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={44}
            allowDecimals
            domain={domain}
            tickFormatter={(v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1))}
          />
          <Tooltip
            formatter={(v) => [fmt(v), label]}
            cursor={{ stroke: c.muted, strokeWidth: 1 }}
            contentStyle={{ background: c.surface, border: `1px solid ${c.line}`, borderRadius: 6, color: c.ink, fontSize: 12 }}
            labelStyle={{ color: c.muted }}
            itemStyle={{ color: c.ink }}
          />
          {baseline !== null && <ReferenceLine y={baseline} stroke={c.muted} strokeDasharray="4 4" label={refLabel('Baseline')} />}
          {target !== null && <ReferenceLine y={target} stroke={c.ink} strokeDasharray="2 3" label={refLabel('Target')} />}
          <Line
            type="linear"
            dataKey="value"
            stroke={c.series}
            strokeWidth={2}
            dot={{ r: 4, fill: c.series, stroke: c.surface, strokeWidth: 2 }}
            activeDot={{ r: 6, fill: c.series, stroke: c.surface, strokeWidth: 2 }}
            connectNulls
            isAnimationActive={!prefersReducedMotion()}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

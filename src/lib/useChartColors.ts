import { useEffect, useState } from 'react'

export interface ChartColors {
  series: string
  ink: string
  muted: string
  line: string
  surface: string
}

/**
 * Recharts writes colours into SVG attributes, which cannot read CSS variables. This hook reads the
 * resolved token values from the stylesheet and re-reads them whenever the `dark` class on <html>
 * changes. It watches the class itself rather than the theme context, because a child's effect runs
 * before the ThemeProvider's effect applies the class, so reading on context change gets stale values.
 */
export function useChartColors(): ChartColors {
  const read = (): ChartColors => {
    const s = getComputedStyle(document.documentElement)
    const v = (name: string, fallback: string) => s.getPropertyValue(name).trim() || fallback
    return {
      series: v('--c-series-1', '#257de0'),
      ink: v('--c-ink', '#17202b'),
      muted: v('--c-muted', '#4f5d6d'),
      line: v('--c-line', '#dde3ea'),
      surface: v('--c-surface', '#ffffff'),
    }
  }
  const [colors, setColors] = useState(read)
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(read()))
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    setColors(read())
    return () => observer.disconnect()
  }, [])
  return colors
}

/** True when the reader has asked the system for reduced motion. */
export function prefersReducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

import { useEffect, useState } from 'react'
import { PHASES } from './content/load'
import { readStore, STORE_EVENT } from './storage'

export interface PhaseProgress {
  done: number
  total: number
  pct: number
}

/** Storage key for a phase's checklist ticks. */
export const phaseChecklistKey = (phaseId: string) => `phase.${phaseId}`

function compute(): Record<string, PhaseProgress> {
  return Object.fromEntries(
    PHASES.map((p) => {
      const ids = new Set(p.checklist.map((c) => c.id))
      const done = readStore<string[]>(phaseChecklistKey(p.id), []).filter((id) => ids.has(id)).length
      const total = p.checklist.length
      return [p.id, { done, total, pct: total ? Math.round((done / total) * 100) : 0 }]
    }),
  )
}

/** Checklist progress for every transformation phase, kept live as ticks change anywhere on the page. */
export function usePhaseProgress() {
  const [progress, setProgress] = useState(compute)
  useEffect(() => {
    const update = () => setProgress(compute())
    window.addEventListener(STORE_EVENT, update)
    window.addEventListener('storage', update) // other tabs
    return () => {
      window.removeEventListener(STORE_EVENT, update)
      window.removeEventListener('storage', update)
    }
  }, [])
  return progress
}

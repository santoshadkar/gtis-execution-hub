/**
 * localStorage wrapper. Every read/write is guarded: private windows, blocked
 * storage or quota errors must never break the page. All keys share one prefix.
 */
const PREFIX = 'gtis.'
export const STORE_EVENT = 'gtis:store'

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? fallback : (JSON.parse(raw) as T)
  } catch {
    return fallback
  }
}

export function writeStore<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    /* storage unavailable: keep working in memory only */
  }
  // Let other components on the page (e.g. progress summaries) react to the change.
  window.dispatchEvent(new CustomEvent(STORE_EVENT, { detail: key }))
}

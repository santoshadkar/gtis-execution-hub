import { useEffect, useState } from 'react'
import { readStore, writeStore } from './storage'

/** useState that persists to localStorage under `gtis.<key>`. */
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => readStore(key, initial))
  useEffect(() => writeStore(key, value), [key, value])
  return [value, setValue] as const
}

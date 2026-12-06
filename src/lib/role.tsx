import { createContext, useContext, type ReactNode } from 'react'
import roles from '../content/roles.json'
import { useStoredState } from './useStoredState'

export type RoleId = (typeof roles.roles)[number]['id']
export const ROLES = roles.roles

interface RoleCtx {
  role: RoleId
  setRole: (r: RoleId) => void
}

const Ctx = createContext<RoleCtx | null>(null)

/** The "role lens": which audience the reader identifies as. Persisted in localStorage. */
export function RoleProvider({ children }: { children: ReactNode }) {
  const [stored, setRole] = useStoredState<RoleId>('role', ROLES[0].id)
  // Guard against a stale stored id after the owner edits roles.json.
  const role = ROLES.some((r) => r.id === stored) ? stored : ROLES[0].id
  return <Ctx.Provider value={{ role, setRole }}>{children}</Ctx.Provider>
}

export function useRole() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useRole must be used inside RoleProvider')
  return ctx
}

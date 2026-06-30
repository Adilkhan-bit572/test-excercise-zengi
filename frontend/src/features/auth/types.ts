import type { UserRole } from '@/client'

export type { UserRole }

/**
 * The authenticated user available throughout the app.
 *
 * `id` comes from the JWT subject. `role` (and, for admins, `fullName` / `login`)
 * are resolved after login — see `features/auth/queries.ts` for how, given the
 * backend has no dedicated current-user endpoint.
 */
export interface AuthUser {
  id: string
  role: UserRole
  fullName?: string
  login?: string
}

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  isMaster: boolean
  /** True while restoring a session from a stored token on startup. */
  isBootstrapping: boolean
  login: (login: string, password: string) => Promise<void>
  logout: () => void
}

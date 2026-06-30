import type { AuthUser } from './types'
import { useAuth } from './use-auth'

/**
 * Convenience accessor for the resolved current user. The user (including role)
 * is loaded by `AuthProvider` via TanStack Query; see `features/auth/queries.ts`.
 */
export function useCurrentUser(): { user: AuthUser | null; isLoading: boolean } {
  const { user, isBootstrapping } = useAuth()
  return { user, isLoading: isBootstrapping }
}

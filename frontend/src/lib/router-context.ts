import type { QueryClient } from '@tanstack/react-query'

import type { AuthContextValue } from '@/features/auth'

/**
 * Context made available to every route via `beforeLoad` / `loader`.
 * Kept in its own module (no runtime deps) to avoid import cycles between the
 * router instance and the generated route tree.
 */
export interface RouterContext {
  queryClient: QueryClient
  auth: AuthContextValue
}

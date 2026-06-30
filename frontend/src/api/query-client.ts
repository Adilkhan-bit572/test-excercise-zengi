import { QueryClient } from '@tanstack/react-query'

/**
 * Factory for the app-wide TanStack Query client. Defined as a factory so each
 * app instance (and tests) get an isolated cache.
 */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: 1,
        staleTime: 30_000,
        refetchOnWindowFocus: false,
      },
      mutations: {
        retry: 0,
      },
    },
  })
}

import type { QueryClient } from '@tanstack/react-query'
import { createRouter } from '@tanstack/react-router'

import { LoadingScreen } from '@/components/common/loading-screen'
import type { RouterContext } from '@/lib/router-context'

import { routeTree } from './routeTree.gen'

export function createAppRouter(queryClient: QueryClient) {
  return createRouter({
    routeTree,
    // `auth` is injected at render time by <RouterProvider context={{ auth }} />.
    context: { queryClient, auth: undefined! } as RouterContext,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
    scrollRestoration: true,
    defaultPendingComponent: LoadingScreen,
  })
}

// Register the router instance for fully-typed Link / navigate everywhere.
declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}

import { useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'

import { configureApiClient, createQueryClient } from '@/api'
import { LoadingScreen } from '@/components/common/loading-screen'
import { Toaster } from '@/components/ui/toaster'
import { AuthProvider, useAuth } from '@/features/auth'

import { createAppRouter } from './router'

// Configure the generated Hey API client before any request is made.
configureApiClient()

/**
 * Bridges the live auth context into the router context (so `beforeLoad` guards
 * can read it) and holds the router until the session is restored.
 */
function RouterWithAuth({
  router,
}: {
  router: ReturnType<typeof createAppRouter>
}) {
  const auth = useAuth()

  if (auth.isBootstrapping) {
    return <LoadingScreen />
  }

  return <RouterProvider router={router} context={{ auth }} />
}

export function App() {
  // Created once per app instance, kept stable across renders.
  const [queryClient] = useState(createQueryClient)
  const [router] = useState(() => createAppRouter(queryClient))

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterWithAuth router={router} />
      </AuthProvider>
      <Toaster />
    </QueryClientProvider>
  )
}

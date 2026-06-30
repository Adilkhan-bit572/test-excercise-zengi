import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { UNAUTHORIZED_EVENT } from '@/api'
import { tokenStorage } from '@/lib/token-storage'

import { isTokenExpired } from './jwt'
import { currentUserQueryOptions, requestAccessToken } from './queries'
import type { AuthContextValue } from './types'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<AuthContextValue | null>(null)

/** Read a valid (non-expired) token from storage, clearing it otherwise. */
function readStoredToken(): string | null {
  const stored = tokenStorage.get()
  if (!stored) return null
  if (isTokenExpired(stored)) {
    tokenStorage.clear()
    return null
  }
  return stored
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(readStoredToken)

  // The current user (and role) is server state, resolved via TanStack Query.
  const userQuery = useQuery(currentUserQueryOptions(token))
  const user = userQuery.data ?? null

  const logout = useCallback(() => {
    tokenStorage.clear()
    setToken(null)
    queryClient.removeQueries({ queryKey: ['current-user'] })
  }, [queryClient])

  const login = useCallback(
    async (loginValue: string, password: string) => {
      const accessToken = await requestAccessToken(loginValue, password)
      tokenStorage.set(accessToken)
      // Resolve the user before flipping the token so the next render is fully
      // authenticated (role known) and route guards pass synchronously.
      await queryClient.prefetchQuery(currentUserQueryOptions(accessToken))
      setToken(accessToken)
    },
    [queryClient],
  )

  // React to 401s raised anywhere in the HTTP layer.
  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, logout)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, logout)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: token !== null && user !== null,
      isAdmin: user?.role === 'admin',
      isMaster: user?.role === 'master',
      isBootstrapping: token !== null && userQuery.isLoading,
      login,
      logout,
    }),
    [user, token, userQuery.isLoading, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

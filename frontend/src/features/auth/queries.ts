import { queryOptions } from '@tanstack/react-query'

import {
  getUserApiV1UsersUserIdGet,
  loginAccessTokenApiV1LoginAccessTokenPost,
} from '@/client'

import { decodeToken } from './jwt'
import type { AuthUser } from './types'

/**
 * Resolve the current user (id + role) for a token.
 *
 * The backend exposes no current-user endpoint and the JWT carries only the
 * subject, so we derive the role from the admin-only `GET /users/{id}`:
 *   - 200 → the caller is an admin; use the returned profile (role + name),
 *   - 403 → the caller lacks privileges, i.e. a master.
 *
 * Tokens are validated for expiry client-side before use, so a 403 here means
 * "valid token, not an admin" rather than "bad token". Replace this with a
 * `GET /users/me` call if the backend adds one.
 */
export async function fetchCurrentUser(token: string): Promise<AuthUser> {
  const payload = decodeToken(token)
  if (!payload) {
    throw new Error('Malformed access token')
  }

  const result = await getUserApiV1UsersUserIdGet({
    path: { user_id: payload.sub },
  })

  if (!result.error && result.data) {
    return {
      id: result.data.id,
      role: result.data.role,
      fullName: result.data.full_name,
      login: result.data.login,
    }
  }

  if (result.response?.status === 403) {
    return { id: payload.sub, role: 'master' }
  }

  throw result.error ?? new Error('Failed to load the current user')
}

export function currentUserQueryOptions(token: string | null) {
  return queryOptions({
    queryKey: ['current-user', token],
    queryFn: () => fetchCurrentUser(token as string),
    enabled: token !== null,
    staleTime: Infinity,
    retry: false,
  })
}

/** Exchange credentials for a JWT access token via the generated SDK. */
export async function requestAccessToken(
  login: string,
  password: string,
): Promise<string> {
  const result = await loginAccessTokenApiV1LoginAccessTokenPost({
    body: { username: login, password },
  })

  if (result.error || !result.data) {
    // On failure the result is the AxiosError itself — throw it so callers can
    // inspect the HTTP status for messaging.
    throw result
  }
  return result.data.access_token
}

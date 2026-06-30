import { config } from './config'

/**
 * Thin wrapper around localStorage for the JWT access token.
 *
 * Shared between the axios request interceptor (which needs the raw token to
 * attach the `Authorization` header) and the auth context (which owns the
 * token lifecycle). Keeping it standalone avoids a circular dependency between
 * the HTTP layer and the auth feature.
 */
export const tokenStorage = {
  get(): string | null {
    return localStorage.getItem(config.tokenStorageKey)
  },
  set(token: string): void {
    localStorage.setItem(config.tokenStorageKey, token)
  },
  clear(): void {
    localStorage.removeItem(config.tokenStorageKey)
  },
}

/**
 * Application-wide configuration sourced from Vite environment variables.
 * Keep this as the single place that reads `import.meta.env`.
 */
export const config = {
  /**
   * Origin of the FastAPI backend (no path). The generated Hey API client
   * already embeds the full `/api/v1/...` path in every request, so the base
   * URL must be the bare origin.
   */
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8080',
  /** localStorage key used to persist the JWT access token. */
  tokenStorageKey: 'nail-salon-crm.access-token',
} as const

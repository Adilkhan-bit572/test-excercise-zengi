import axios from 'axios'

/**
 * Best-effort human-readable message from an unknown error, preferring the
 * FastAPI `{ detail }` payload. Works with both raw AxiosErrors and the
 * AxiosError-shaped failures thrown by `unwrap`.
 */
export function getErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Please try again.'
    }
    const detail = (error.response.data as { detail?: unknown } | undefined)
      ?.detail
    if (typeof detail === 'string') {
      return detail
    }
  }
  return fallback
}

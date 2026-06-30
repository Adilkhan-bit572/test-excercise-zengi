/**
 * Unwrap a Hey API client result.
 *
 * The generated client (with `throwOnError: false`) resolves to either a
 * success shape (`{ data }`) or an AxiosError-shaped failure (`{ error }`).
 * React Query mutations/queries expect their function to *throw* on failure, so
 * this returns the data or throws the failure object (which is an AxiosError and
 * can be read by `getErrorMessage`).
 */
export function unwrap<T>(result: {
  data?: T | undefined
  error?: unknown
}): T {
  if (result.error !== undefined || result.data === undefined) {
    throw result
  }
  return result.data
}

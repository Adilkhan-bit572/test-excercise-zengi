import axios from 'axios'

import { client } from '@/client/client.gen'
import { config } from '@/lib/config'
import { tokenStorage } from '@/lib/token-storage'

/**
 * Event dispatched when the backend rejects a request with 401. The auth
 * context listens for it to clear the session, keeping the HTTP layer decoupled
 * from the router.
 */
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

let configured = false

/**
 * Configure the generated Hey API client once, at app startup:
 *  - point it at the backend origin (the SDK already embeds the full path),
 *  - resolve the bearer token per request from storage (used by `security`
 *    endpoints), so it always reflects the current session,
 *  - surface 401s as an app-wide event.
 */
export function configureApiClient(): void {
  if (configured) return
  configured = true

  client.setConfig({
    baseURL: config.apiBaseUrl,
    auth: () => tokenStorage.get() ?? undefined,
  })

  client.instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
      }
      return Promise.reject(error)
    },
  )
}

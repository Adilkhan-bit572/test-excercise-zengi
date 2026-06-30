import { Toast } from '@base-ui/react/toast'

import { getErrorMessage } from './errors'

/**
 * App-wide toast manager. Created outside React so it can be driven from
 * mutations and other non-component code; rendered by `<Toaster />`.
 */
export const toastManager = Toast.createToastManager()

export const toast = {
  success(title: string, description?: string) {
    return toastManager.add({ title, description, type: 'success' })
  },
  error(title: string, description?: string) {
    return toastManager.add({ title, description, type: 'error', priority: 'high' })
  },
  /** Convenience for mutation `onError`: shows the server message. */
  fromError(error: unknown, fallback?: string) {
    return toastManager.add({
      title: getErrorMessage(error, fallback),
      type: 'error',
      priority: 'high',
    })
  },
}

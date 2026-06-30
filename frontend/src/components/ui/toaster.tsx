import { Toast } from '@base-ui/react/toast'
import { X } from 'lucide-react'

import { toastManager } from '@/lib/toast'
import { cn } from '@/lib/utils'

function ToastList() {
  const { toasts } = Toast.useToastManager()

  return toasts.map((toast) => (
    <Toast.Root
      key={toast.id}
      toast={toast}
      className={cn(
        'flex items-start gap-3 rounded-lg border bg-card p-4 shadow-lg outline-none',
        'transition-all duration-200',
        'data-[starting-style]:translate-x-full data-[starting-style]:opacity-0',
        'data-[ending-style]:translate-x-full data-[ending-style]:opacity-0',
        toast.type === 'error'
          ? 'border-destructive/30'
          : 'border-border',
      )}
    >
      <div className="flex-1 space-y-1">
        <Toast.Title
          className={cn(
            'text-sm font-medium',
            toast.type === 'error' && 'text-destructive',
          )}
        />
        <Toast.Description className="text-sm text-muted-foreground" />
      </div>
      <Toast.Close
        className="text-muted-foreground opacity-70 transition-opacity hover:opacity-100"
        aria-label="Close"
      >
        <X className="size-4" />
      </Toast.Close>
    </Toast.Root>
  ))
}

/** Mounts the toast viewport. Place once near the app root. */
export function Toaster() {
  return (
    <Toast.Provider toastManager={toastManager}>
      <Toast.Portal>
        <Toast.Viewport className="fixed bottom-0 right-0 z-[100] m-4 flex w-full max-w-sm flex-col gap-2">
          <ToastList />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  )
}

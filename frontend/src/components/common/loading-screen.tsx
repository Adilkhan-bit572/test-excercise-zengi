import { Loader2 } from 'lucide-react'

import { cn } from '@/lib/utils'

/** Full-viewport centered spinner for top-level loading / auth bootstrap. */
export function LoadingScreen({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex min-h-svh items-center justify-center bg-background',
        className,
      )}
    >
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  )
}

import type { AppointmentStatus } from '@/client'
import { cn } from '@/lib/utils'

const STATUS_META: Record<AppointmentStatus, { label: string; className: string }> =
  {
    scheduled: {
      label: 'Scheduled',
      className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    },
    completed: {
      label: 'Completed',
      className: 'bg-green-500/10 text-green-600 dark:text-green-400',
    },
    cancelled: {
      label: 'Cancelled',
      className: 'bg-muted text-muted-foreground',
    },
    no_show: {
      label: 'No-show',
      className: 'bg-destructive/10 text-destructive',
    },
  }

export function AppointmentStatusBadge({
  status,
}: {
  status: AppointmentStatus
}) {
  const meta = STATUS_META[status]
  return (
    <span
      className={cn(
        'inline-flex rounded-md px-2 py-0.5 text-xs font-medium',
        meta.className,
      )}
    >
      {meta.label}
    </span>
  )
}

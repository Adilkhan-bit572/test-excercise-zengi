import {
  Ban,
  Check,
  MoreVertical,
  Pencil,
  RotateCcw,
  Trash2,
  User,
  UserX,
} from 'lucide-react'

import type { Appointment, AppointmentStatus } from '@/client'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

import { formatTimeRange } from '../datetime'
import { AppointmentStatusBadge } from './appointment-status-badge'

interface AppointmentItemProps {
  appointment: Appointment
  clientName: string
  canDelete: boolean
  onEdit: (appointment: Appointment) => void
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => void
  onDelete: (appointment: Appointment) => void
}

export function AppointmentItem({
  appointment,
  clientName,
  canDelete,
  onEdit,
  onChangeStatus,
  onDelete,
}: AppointmentItemProps) {
  const { status } = appointment

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
      <div className="w-28 shrink-0 text-sm font-medium tabular-nums">
        {formatTimeRange(appointment.start_at, appointment.end_at)}
      </div>

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <User className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate text-sm">{clientName}</span>
      </div>

      {appointment.comment ? (
        <span className="hidden max-w-[14rem] truncate text-sm text-muted-foreground md:inline">
          {appointment.comment}
        </span>
      ) : null}

      <AppointmentStatusBadge status={status} />

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label="Appointment actions" />
          }
        >
          <MoreVertical />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {status !== 'completed' ? (
            <DropdownMenuItem
              onClick={() => onChangeStatus(appointment, 'completed')}
            >
              <Check className="size-4" />
              Mark completed
            </DropdownMenuItem>
          ) : null}
          {status !== 'no_show' ? (
            <DropdownMenuItem
              onClick={() => onChangeStatus(appointment, 'no_show')}
            >
              <UserX className="size-4" />
              Mark no-show
            </DropdownMenuItem>
          ) : null}
          {status !== 'cancelled' ? (
            <DropdownMenuItem
              onClick={() => onChangeStatus(appointment, 'cancelled')}
            >
              <Ban className="size-4" />
              Cancel
            </DropdownMenuItem>
          ) : null}
          {status !== 'scheduled' ? (
            <DropdownMenuItem
              onClick={() => onChangeStatus(appointment, 'scheduled')}
            >
              <RotateCcw className="size-4" />
              Reopen
            </DropdownMenuItem>
          ) : null}

          <DropdownMenuSeparator />

          <DropdownMenuItem onClick={() => onEdit(appointment)}>
            <Pencil className="size-4" />
            Edit
          </DropdownMenuItem>
          {canDelete ? (
            <DropdownMenuItem
              destructive
              onClick={() => onDelete(appointment)}
            >
              <Trash2 className="size-4" />
              Delete
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

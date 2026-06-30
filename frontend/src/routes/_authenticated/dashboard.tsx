import { useMemo, useState } from 'react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { CalendarClock, CalendarDays } from 'lucide-react'

import type { Appointment, AppointmentStatus } from '@/client'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { PageHeader } from '@/components/common/page-header'
import { QueryStates } from '@/components/common/query-states'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  AppointmentItem,
  appointmentsQueryOptions,
  dateKey,
  todayKey,
  useAppointmentMutations,
  useDirectory,
} from '@/features/appointments'
import { useAuth } from '@/features/auth'

const UPCOMING_LIMIT = 8

export const Route = createFileRoute('/_authenticated/dashboard')({
  component: DashboardPage,
})

function DashboardPage() {
  const { isAdmin, user } = useAuth()
  const navigate = useNavigate()
  const directory = useDirectory()
  const appointmentsQuery = useQuery(
    appointmentsQueryOptions(isAdmin ? undefined : user?.id),
  )
  const { changeStatus, remove } = useAppointmentMutations()

  const [deleting, setDeleting] = useState<Appointment | null>(null)

  const { today, upcoming } = useMemo(() => {
    const all = appointmentsQuery.data ?? []
    const byStart = (a: Appointment, b: Appointment) =>
      a.start_at.localeCompare(b.start_at)
    const todayK = todayKey()

    return {
      today: all
        .filter((appointment) => dateKey(appointment.start_at) === todayK)
        .sort(byStart),
      upcoming: all
        .filter(
          (appointment) =>
            dateKey(appointment.start_at) > todayK &&
            appointment.status === 'scheduled',
        )
        .sort(byStart)
        .slice(0, UPCOMING_LIMIT),
    }
  }, [appointmentsQuery.data])

  const handleStatus = (appointment: Appointment, status: AppointmentStatus) => {
    if (appointment.id) changeStatus.mutate({ id: appointment.id, status })
  }

  const confirmDelete = async () => {
    if (!deleting?.id) return
    try {
      await remove.mutateAsync(deleting.id)
      setDeleting(null)
    } catch {
      // Error toast handled by the mutation.
    }
  }

  const renderList = (appointments: Appointment[], emptyLabel: string) => {
    if (appointments.length === 0) {
      return <p className="text-sm text-muted-foreground">{emptyLabel}</p>
    }
    return (
      <div className="space-y-2">
        {appointments.map((appointment) => (
          <AppointmentItem
            key={appointment.id}
            appointment={appointment}
            clientName={directory.clientName(appointment.client_id)}
            canDelete={isAdmin}
            onEdit={() => navigate({ to: '/appointments' })}
            onChangeStatus={handleStatus}
            onDelete={setDeleting}
          />
        ))}
      </div>
    )
  }

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Today's and upcoming appointments at a glance."
      />

      <QueryStates
        isLoading={appointmentsQuery.isPending}
        isError={appointmentsQuery.isError}
        isEmpty={false}
        onRetry={() => void appointmentsQuery.refetch()}
        emptyTitle=""
      >
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <CalendarDays className="size-4 text-muted-foreground" />
              <CardTitle>Today ({today.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {renderList(today, 'No appointments today.')}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center gap-2">
              <CalendarClock className="size-4 text-muted-foreground" />
              <CardTitle>Upcoming</CardTitle>
            </CardHeader>
            <CardContent>
              {renderList(upcoming, 'Nothing scheduled ahead.')}
            </CardContent>
          </Card>
        </div>
      </QueryStates>

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete appointment?"
        description="This will permanently delete the appointment."
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  )
}

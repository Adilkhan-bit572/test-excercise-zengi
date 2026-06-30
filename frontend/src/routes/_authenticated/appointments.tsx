import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, Plus } from 'lucide-react'

import type { Appointment, AppointmentStatus } from '@/client'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { PageHeader } from '@/components/common/page-header'
import { QueryStates } from '@/components/common/query-states'
import { Button } from '@/components/ui/button'
import {
  AppointmentFormDialog,
  ScheduleFilters,
  ScheduleView,
  appointmentsQueryOptions,
  filterAppointments,
  useAppointmentMutations,
  useDirectory,
} from '@/features/appointments'
import { useAuth } from '@/features/auth'

export const Route = createFileRoute('/_authenticated/appointments')({
  component: AppointmentsPage,
})

function AppointmentsPage() {
  const { isAdmin, user } = useAuth()
  const directory = useDirectory()
  const appointmentsQuery = useQuery(
    appointmentsQueryOptions(isAdmin ? undefined : user?.id),
  )
  const { changeStatus, remove } = useAppointmentMutations()

  const [masterId, setMasterId] = useState('')
  const [date, setDate] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Appointment | null>(null)
  const [deleting, setDeleting] = useState<Appointment | null>(null)

  const all = appointmentsQuery.data ?? []
  const appointments = isAdmin ? filterAppointments(all, { masterId, date }) : all

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (appointment: Appointment) => {
    setEditing(appointment)
    setFormOpen(true)
  }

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

  return (
    <>
      <PageHeader
        title="Appointments"
        description="The salon schedule, grouped by day."
        actions={
          <Button onClick={openCreate}>
            <Plus />
            New appointment
          </Button>
        }
      />

      {isAdmin ? (
        <ScheduleFilters
          masters={directory.masters}
          masterId={masterId}
          onMasterChange={setMasterId}
          date={date}
          onDateChange={setDate}
        />
      ) : null}

      <QueryStates
        isLoading={appointmentsQuery.isPending}
        isError={appointmentsQuery.isError}
        isEmpty={appointments.length === 0}
        onRetry={() => void appointmentsQuery.refetch()}
        emptyIcon={<CalendarDays className="size-8" />}
        emptyTitle="No appointments"
        emptyDescription="Create an appointment to fill the schedule."
      >
        <ScheduleView
          appointments={appointments}
          clientName={directory.clientName}
          masterName={directory.masterName}
          showMaster={isAdmin && masterId === ''}
          canDelete={isAdmin}
          onEdit={openEdit}
          onChangeStatus={handleStatus}
          onDelete={setDeleting}
        />
      </QueryStates>

      <AppointmentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        appointment={editing}
        clients={directory.clients}
        masters={directory.masters}
        lockedMasterId={isAdmin ? undefined : user?.id}
      />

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

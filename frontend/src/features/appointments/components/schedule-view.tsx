import { useMemo } from 'react'
import { Scissors } from 'lucide-react'

import type { Appointment, AppointmentStatus } from '@/client'

import { formatDateHeading } from '../datetime'
import { groupAppointments } from '../grouping'
import { AppointmentItem } from './appointment-item'

interface ScheduleViewProps {
  appointments: Appointment[]
  clientName: (id: string) => string
  masterName: (id: string) => string
  /** Show the master sub-heading (admins viewing all masters). */
  showMaster: boolean
  canDelete: boolean
  onEdit: (appointment: Appointment) => void
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => void
  onDelete: (appointment: Appointment) => void
}

/** Appointments grouped by day, then by master. */
export function ScheduleView({
  appointments,
  clientName,
  masterName,
  showMaster,
  canDelete,
  onEdit,
  onChangeStatus,
  onDelete,
}: ScheduleViewProps) {
  const days = useMemo(() => groupAppointments(appointments), [appointments])

  return (
    <div className="space-y-8">
      {days.map((day) => (
        <section key={day.dateKey} className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            {formatDateHeading(day.dateKey)}
          </h2>

          <div className="space-y-4">
            {day.masters.map((group) => (
              <div key={group.masterId} className="space-y-2">
                {showMaster ? (
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Scissors className="size-3.5 text-muted-foreground" />
                    {masterName(group.masterId)}
                  </div>
                ) : null}
                <div className="space-y-2">
                  {group.appointments.map((appointment) => (
                    <AppointmentItem
                      key={appointment.id}
                      appointment={appointment}
                      clientName={clientName(appointment.client_id)}
                      canDelete={canDelete}
                      onEdit={onEdit}
                      onChangeStatus={onChangeStatus}
                      onDelete={onDelete}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

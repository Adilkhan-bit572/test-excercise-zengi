import type { Appointment } from '@/client'

import { dateKey } from './datetime'

export interface MasterGroup {
  masterId: string
  appointments: Appointment[]
}

export interface DayGroup {
  dateKey: string
  masters: MasterGroup[]
}

/** Group appointments by day, then by master; both sorted chronologically. */
export function groupAppointments(appointments: Appointment[]): DayGroup[] {
  // ISO UTC strings sort lexicographically in chronological order.
  const sorted = [...appointments].sort((a, b) =>
    a.start_at.localeCompare(b.start_at),
  )

  const byDate = new Map<string, Map<string, Appointment[]>>()
  for (const appointment of sorted) {
    const key = dateKey(appointment.start_at)
    const masters = byDate.get(key) ?? new Map<string, Appointment[]>()
    const list = masters.get(appointment.master_id) ?? []
    list.push(appointment)
    masters.set(appointment.master_id, list)
    byDate.set(key, masters)
  }

  return [...byDate.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, masters]) => ({
      dateKey: key,
      masters: [...masters.entries()].map(([masterId, list]) => ({
        masterId,
        appointments: list,
      })),
    }))
}

/** Client-side filter by master and/or day (`YYYY-MM-DD`). */
export function filterAppointments(
  appointments: Appointment[],
  filters: { masterId?: string; date?: string },
): Appointment[] {
  return appointments.filter((appointment) => {
    if (filters.masterId && appointment.master_id !== filters.masterId) {
      return false
    }
    if (filters.date && dateKey(appointment.start_at) !== filters.date) {
      return false
    }
    return true
  })
}

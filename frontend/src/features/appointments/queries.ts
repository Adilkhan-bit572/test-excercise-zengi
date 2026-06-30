import { queryOptions } from '@tanstack/react-query'

import {
  listAppointmentsApiV1AppointmentsGet,
  listAppointmentsByMasterApiV1AppointmentsMasterMasterIdGet,
} from '@/client'
import { unwrap } from '@/lib/api-result'

const LIST_LIMIT = 200

export const appointmentKeys = {
  all: ['appointments'] as const,
  scope: (scope: string) => [...appointmentKeys.all, scope] as const,
}

/**
 * Appointments for the schedule.
 *
 * - Admins fetch every appointment (`masterId` omitted) and filter client-side.
 * - Masters pass their own id so the backend scopes the result to them (the
 *   plain list endpoint returns everyone's appointments).
 *
 * A single query-key shape keeps the return type uniform for `useQuery`.
 */
export function appointmentsQueryOptions(masterId?: string) {
  const scope = masterId ?? 'all'

  return queryOptions({
    queryKey: appointmentKeys.scope(scope),
    queryFn: () =>
      masterId
        ? listAppointmentsByMasterApiV1AppointmentsMasterMasterIdGet({
            path: { master_id: masterId },
          }).then(unwrap)
        : listAppointmentsApiV1AppointmentsGet({
            query: { limit: LIST_LIMIT },
          }).then(unwrap),
  })
}

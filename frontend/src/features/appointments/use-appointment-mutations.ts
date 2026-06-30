import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  cancelAppointmentApiV1AppointmentsAppointmentIdCancelPatch,
  completeAppointmentApiV1AppointmentsAppointmentIdCompletePatch,
  createAppointmentApiV1AppointmentsPost,
  deleteAppointmentApiV1AppointmentsAppointmentIdDelete,
  markNoShowApiV1AppointmentsAppointmentIdNoShowPatch,
  updateAppointmentApiV1AppointmentsAppointmentIdPatch,
  type Appointment,
  type AppointmentCreate,
  type AppointmentStatus,
  type AppointmentUpdate,
} from '@/client'
import { unwrap } from '@/lib/api-result'
import { toast } from '@/lib/toast'

import { appointmentKeys } from './queries'

/** Call the right endpoint for a target status. */
function statusRequest(id: string, status: AppointmentStatus) {
  const path = { appointment_id: id }
  switch (status) {
    case 'completed':
      return completeAppointmentApiV1AppointmentsAppointmentIdCompletePatch({
        path,
      }).then(unwrap)
    case 'cancelled':
      return cancelAppointmentApiV1AppointmentsAppointmentIdCancelPatch({
        path,
      }).then(unwrap)
    case 'no_show':
      return markNoShowApiV1AppointmentsAppointmentIdNoShowPatch({ path }).then(
        unwrap,
      )
    case 'scheduled':
    default:
      // No dedicated "reopen" endpoint — set the status via a plain update.
      return updateAppointmentApiV1AppointmentsAppointmentIdPatch({
        path,
        body: { status: 'scheduled' },
      }).then(unwrap)
  }
}

type CachedQuery = [readonly unknown[], Appointment[] | undefined]

export function useAppointmentMutations() {
  const queryClient = useQueryClient()
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: appointmentKeys.all })

  const create = useMutation({
    mutationFn: (body: AppointmentCreate) =>
      createAppointmentApiV1AppointmentsPost({ body }).then(unwrap),
    onSuccess: () => {
      toast.success('Appointment created')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not create appointment'),
  })

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: AppointmentUpdate }) =>
      updateAppointmentApiV1AppointmentsAppointmentIdPatch({
        path: { appointment_id: id },
        body,
      }).then(unwrap),
    onSuccess: () => {
      toast.success('Appointment updated')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not update appointment'),
  })

  /** Snapshot every appointment cache so an optimistic change can be rolled back. */
  const snapshot = async (): Promise<CachedQuery[]> => {
    await queryClient.cancelQueries({ queryKey: appointmentKeys.all })
    return queryClient.getQueriesData<Appointment[]>({
      queryKey: appointmentKeys.all,
    })
  }

  const restore = (previous?: CachedQuery[]) => {
    previous?.forEach(([key, data]) => queryClient.setQueryData(key, data))
  }

  // Optimistic: status flips immediately, rolls back on error.
  const changeStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      statusRequest(id, status),
    onMutate: async ({ id, status }) => {
      const previous = await snapshot()
      queryClient.setQueriesData<Appointment[]>(
        { queryKey: appointmentKeys.all },
        (old) =>
          old?.map((item) => (item.id === id ? { ...item, status } : item)),
      )
      return { previous }
    },
    onError: (error, _vars, context) => {
      restore(context?.previous)
      toast.fromError(error, 'Could not change status')
    },
    onSettled: () => void invalidate(),
  })

  // Optimistic: row disappears immediately, restored on error. (Admin only.)
  const remove = useMutation({
    mutationFn: (id: string) =>
      deleteAppointmentApiV1AppointmentsAppointmentIdDelete({
        path: { appointment_id: id },
      }).then(unwrap),
    onMutate: async (id) => {
      const previous = await snapshot()
      queryClient.setQueriesData<Appointment[]>(
        { queryKey: appointmentKeys.all },
        (old) => old?.filter((item) => item.id !== id),
      )
      return { previous }
    },
    onError: (error, _id, context) => {
      restore(context?.previous)
      toast.fromError(error, 'Could not delete appointment')
    },
    onSuccess: () => toast.success('Appointment deleted'),
    onSettled: () => void invalidate(),
  })

  return { create, update, changeStatus, remove }
}

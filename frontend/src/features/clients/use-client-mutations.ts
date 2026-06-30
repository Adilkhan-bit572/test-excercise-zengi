import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  createClientApiV1ClientsPost,
  deleteClientApiV1ClientsClientIdDelete,
  updateClientApiV1ClientsClientIdPatch,
  type ClientCreate,
  type ClientUpdate,
} from '@/client'
import { unwrap } from '@/lib/api-result'
import { toast } from '@/lib/toast'

import { clientKeys } from './queries'

/** Create, update, and delete mutations for clients, with toasts + invalidation. */
export function useClientMutations() {
  const queryClient = useQueryClient()

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: clientKeys.all })

  const create = useMutation({
    mutationFn: (body: ClientCreate) =>
      createClientApiV1ClientsPost({ body }).then(unwrap),
    onSuccess: () => {
      toast.success('Client created')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not create client'),
  })

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: ClientUpdate }) =>
      updateClientApiV1ClientsClientIdPatch({
        path: { client_id: id },
        body,
      }).then(unwrap),
    onSuccess: () => {
      toast.success('Client updated')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not update client'),
  })

  const remove = useMutation({
    mutationFn: (id: string) =>
      deleteClientApiV1ClientsClientIdDelete({
        path: { client_id: id },
      }).then(unwrap),
    onSuccess: () => {
      toast.success('Client deleted')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not delete client'),
  })

  return { create, update, remove }
}

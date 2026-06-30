import { useMutation, useQueryClient } from '@tanstack/react-query'

import {
  createUserApiV1UsersPost,
  deleteUserApiV1UsersUserIdDelete,
  updateUserApiV1UsersUserIdPatch,
  type UserCreate,
  type UserUpdate,
} from '@/client'
import { unwrap } from '@/lib/api-result'
import { toast } from '@/lib/toast'

import { userKeys } from './queries'

/** Create, update, and delete mutations for users, with toasts + invalidation. */
export function useUserMutations() {
  const queryClient = useQueryClient()

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: userKeys.all })

  const create = useMutation({
    mutationFn: (body: UserCreate) =>
      createUserApiV1UsersPost({ body }).then(unwrap),
    onSuccess: () => {
      toast.success('User created')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not create user'),
  })

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: UserUpdate }) =>
      updateUserApiV1UsersUserIdPatch({
        path: { user_id: id },
        body,
      }).then(unwrap),
    onSuccess: () => {
      toast.success('User updated')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not update user'),
  })

  const remove = useMutation({
    mutationFn: (id: string) =>
      deleteUserApiV1UsersUserIdDelete({ path: { user_id: id } }).then(unwrap),
    onSuccess: () => {
      toast.success('User deleted')
      void invalidate()
    },
    onError: (error) => toast.fromError(error, 'Could not delete user'),
  })

  return { create, update, remove }
}

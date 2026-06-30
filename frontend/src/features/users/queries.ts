import { queryOptions } from '@tanstack/react-query'

import { listUsersApiV1UsersGet } from '@/client'
import { unwrap } from '@/lib/api-result'

const LIST_LIMIT = 100

export const userKeys = {
  all: ['users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
}

export function usersQueryOptions() {
  return queryOptions({
    queryKey: userKeys.list(),
    queryFn: () =>
      listUsersApiV1UsersGet({ query: { limit: LIST_LIMIT } }).then(unwrap),
  })
}

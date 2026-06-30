import { queryOptions } from '@tanstack/react-query'

import {
  listClientsApiV1ClientsGet,
  searchClientsApiV1ClientsSearchGet,
} from '@/client'
import { unwrap } from '@/lib/api-result'

const LIST_LIMIT = 100

export const clientKeys = {
  all: ['clients'] as const,
  /** Keyed by the (trimmed) search term; empty term = full list. */
  byTerm: (term: string) => [...clientKeys.all, term] as const,
}

/**
 * Clients list, optionally filtered by a search term. An empty term lists all
 * clients; otherwise the dedicated search endpoint is used. A single query-key
 * shape keeps the return type uniform for `useQuery`.
 */
export function clientsQueryOptions(search: string) {
  const term = search.trim()

  return queryOptions({
    queryKey: clientKeys.byTerm(term),
    queryFn: () =>
      term.length > 0
        ? searchClientsApiV1ClientsSearchGet({ query: { name: term } }).then(
            unwrap,
          )
        : listClientsApiV1ClientsGet({ query: { limit: LIST_LIMIT } }).then(
            unwrap,
          ),
  })
}

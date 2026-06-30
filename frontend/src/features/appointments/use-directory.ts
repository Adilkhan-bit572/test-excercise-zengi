import { useQuery } from '@tanstack/react-query'

import type { Client, UserPublic } from '@/client'
import { useAuth } from '@/features/auth'
import { clientsQueryOptions } from '@/features/clients'
import { usersQueryOptions } from '@/features/users'

/**
 * Resolves client/master names for the schedule. Clients are readable by anyone;
 * the users list is admin-only, so it is fetched only for admins (a master would
 * otherwise hit a 403). Masters resolve their own name from the auth context.
 */
export function useDirectory() {
  const { isAdmin, user } = useAuth()

  const clientsQuery = useQuery(clientsQueryOptions(''))
  const usersQuery = useQuery({ ...usersQueryOptions(), enabled: isAdmin })

  const clients: Client[] = clientsQuery.data ?? []
  const masters: UserPublic[] = (usersQuery.data ?? []).filter(
    (candidate) => candidate.role === 'master',
  )

  const clientName = (id: string) =>
    clients.find((client) => client.id === id)?.name ?? 'Unknown client'

  const masterName = (id: string) => {
    if (id === user?.id) return user?.fullName ?? 'You'
    return (
      usersQuery.data?.find((candidate) => candidate.id === id)?.full_name ??
      'Master'
    )
  }

  return { isAdmin, clients, masters, clientName, masterName }
}

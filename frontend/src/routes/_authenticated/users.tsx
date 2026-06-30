import { useState } from 'react'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Plus, UserRound } from 'lucide-react'

import type { UserPublic } from '@/client'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { PageHeader } from '@/components/common/page-header'
import { QueryStates } from '@/components/common/query-states'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth'
import {
  UserFormDialog,
  UsersTable,
  usersQueryOptions,
  useUserMutations,
} from '@/features/users'

/**
 * Admin-only page. The guard fails safe: a non-admin (master) is redirected to
 * the dashboard. See `features/auth` for how the role is resolved.
 */
export const Route = createFileRoute('/_authenticated/users')({
  beforeLoad: ({ context }) => {
    if (!context.auth.isAdmin) {
      throw redirect({ to: '/dashboard' })
    }
  },
  component: UsersPage,
})

function UsersPage() {
  const { user: currentUser } = useAuth()
  const usersQuery = useQuery(usersQueryOptions())
  const { remove } = useUserMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<UserPublic | null>(null)
  const [deleting, setDeleting] = useState<UserPublic | null>(null)

  const users = usersQuery.data ?? []

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (user: UserPublic) => {
    setEditing(user)
    setFormOpen(true)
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
        title="Users"
        description="Manage administrators and masters."
        actions={
          <Button onClick={openCreate}>
            <Plus />
            New user
          </Button>
        }
      />

      <QueryStates
        isLoading={usersQuery.isPending}
        isError={usersQuery.isError}
        isEmpty={users.length === 0}
        onRetry={() => void usersQuery.refetch()}
        emptyIcon={<UserRound className="size-8" />}
        emptyTitle="No users yet"
        emptyDescription="Create your first user to get started."
      >
        <UsersTable
          users={users}
          currentUserId={currentUser?.id}
          onEdit={openEdit}
          onDelete={setDeleting}
        />
      </QueryStates>

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        user={editing}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete user?"
        description={
          deleting
            ? `This will permanently delete ${deleting.full_name}.`
            : undefined
        }
        confirmLabel="Delete"
        destructive
        loading={remove.isPending}
        onConfirm={confirmDelete}
      />
    </>
  )
}

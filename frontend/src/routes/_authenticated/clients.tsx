import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search, UsersRound } from 'lucide-react'

import type { Client } from '@/client'
import { ConfirmDialog } from '@/components/common/confirm-dialog'
import { PageHeader } from '@/components/common/page-header'
import { QueryStates } from '@/components/common/query-states'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ClientFormDialog,
  ClientsTable,
  clientsQueryOptions,
  useClientMutations,
} from '@/features/clients'
import { useDebouncedValue } from '@/hooks/use-debounced-value'

export const Route = createFileRoute('/_authenticated/clients')({
  component: ClientsPage,
})

function ClientsPage() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebouncedValue(search, 300)
  const clientsQuery = useQuery(clientsQueryOptions(debouncedSearch))
  const { remove } = useClientMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState<Client | null>(null)

  const clients = clientsQuery.data ?? []
  const isSearching = debouncedSearch.trim().length > 0

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (client: Client) => {
    setEditing(client)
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
        title="Clients"
        description="Search and manage the salon's clients."
        actions={
          <Button onClick={openCreate}>
            <Plus />
            New client
          </Button>
        }
      />

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Search by name…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <QueryStates
        isLoading={clientsQuery.isPending}
        isError={clientsQuery.isError}
        isEmpty={clients.length === 0}
        onRetry={() => void clientsQuery.refetch()}
        emptyIcon={<UsersRound className="size-8" />}
        emptyTitle={isSearching ? 'No matching clients' : 'No clients yet'}
        emptyDescription={
          isSearching
            ? 'Try a different name.'
            : 'Create your first client to get started.'
        }
      >
        <ClientsTable
          clients={clients}
          onEdit={openEdit}
          onDelete={setDeleting}
        />
      </QueryStates>

      <ClientFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        client={editing}
      />

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) setDeleting(null)
        }}
        title="Delete client?"
        description={
          deleting
            ? `This will permanently delete ${deleting.name}.`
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

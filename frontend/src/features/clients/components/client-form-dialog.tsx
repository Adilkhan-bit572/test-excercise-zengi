import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import type { Client } from '@/client'
import { TextField } from '@/components/form/text-field'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { clientFormSchema, type ClientFormValues } from '../schema'
import { useClientMutations } from '../use-client-mutations'

interface ClientFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When provided, the dialog edits this client; otherwise it creates one. */
  client?: Client | null
}

const EMPTY: ClientFormValues = { name: '', phone: '' }

export function ClientFormDialog({
  open,
  onOpenChange,
  client,
}: ClientFormDialogProps) {
  const isEdit = Boolean(client)
  const { create, update } = useClientMutations()
  const isSubmitting = create.isPending || update.isPending

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: EMPTY,
  })

  // Sync form values whenever the dialog opens for a (possibly new) client.
  useEffect(() => {
    if (open) {
      form.reset(client ? { name: client.name, phone: client.phone } : EMPTY)
    }
  }, [open, client, form])

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (client?.id) {
        await update.mutateAsync({ id: client.id, body: values })
      } else {
        await create.mutateAsync(values)
      }
      onOpenChange(false)
    } catch {
      // Error toast is handled by the mutation; keep the dialog open.
    }
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit client' : 'New client'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update this client’s details.'
              : 'Add a client to the salon.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <TextField
            control={form.control}
            name="name"
            label="Name"
            autoComplete="name"
            disabled={isSubmitting}
          />
          <TextField
            control={form.control}
            name="phone"
            label="Phone"
            type="tel"
            autoComplete="tel"
            disabled={isSubmitting}
          />
          <DialogFooter>
            <DialogClose
              render={
                <Button type="button" variant="outline" disabled={isSubmitting} />
              }
            >
              Cancel
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import type { Appointment, Client, UserPublic } from '@/client'
import { SelectField } from '@/components/form/select-field'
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

import { isoToLocalInput, localInputToIso } from '../datetime'
import { appointmentFormSchema, type AppointmentFormValues } from '../schema'
import { useAppointmentMutations } from '../use-appointment-mutations'

interface AppointmentFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  appointment?: Appointment | null
  clients: Client[]
  masters: UserPublic[]
  /** Forces the master (master role creating their own appointment). */
  lockedMasterId?: string
}

export function AppointmentFormDialog({
  open,
  onOpenChange,
  appointment,
  clients,
  masters,
  lockedMasterId,
}: AppointmentFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {appointment ? 'Edit appointment' : 'New appointment'}
          </DialogTitle>
          <DialogDescription>
            {appointment
              ? 'Update the time or comment. Use the status actions to change status.'
              : 'Schedule an appointment for a client.'}
          </DialogDescription>
        </DialogHeader>
        <AppointmentFormBody
          key={appointment?.id ?? 'new'}
          appointment={appointment}
          clients={clients}
          masters={masters}
          lockedMasterId={lockedMasterId}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function AppointmentFormBody({
  appointment,
  clients,
  masters,
  lockedMasterId,
  onClose,
}: {
  appointment?: Appointment | null
  clients: Client[]
  masters: UserPublic[]
  lockedMasterId?: string
  onClose: () => void
}) {
  const isEdit = Boolean(appointment)
  const { create, update } = useAppointmentMutations()
  const isSubmitting = create.isPending || update.isPending

  const form = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentFormSchema),
    defaultValues: appointment
      ? {
          client_id: appointment.client_id,
          master_id: appointment.master_id,
          start_at: isoToLocalInput(appointment.start_at),
          end_at: isoToLocalInput(appointment.end_at),
          comment: appointment.comment ?? '',
        }
      : {
          client_id: '',
          master_id: lockedMasterId ?? '',
          start_at: '',
          end_at: '',
          comment: '',
        },
  })

  const clientOptions = clients.map((client) => ({
    value: client.id ?? '',
    label: `${client.name} · ${client.phone}`,
  }))
  const masterOptions = masters.map((master) => ({
    value: master.id,
    label: master.full_name,
  }))

  const onSubmit = form.handleSubmit(async (values) => {
    const comment = values.comment ? values.comment : null
    try {
      if (appointment?.id) {
        await update.mutateAsync({
          id: appointment.id,
          body: {
            start_at: localInputToIso(values.start_at),
            end_at: localInputToIso(values.end_at),
            comment,
          },
        })
      } else {
        await create.mutateAsync({
          client_id: values.client_id,
          master_id: values.master_id,
          start_at: localInputToIso(values.start_at),
          end_at: localInputToIso(values.end_at),
          comment,
        })
      }
      onClose()
    } catch {
      // Error toast handled by the mutation; keep the dialog open.
    }
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <SelectField
        control={form.control}
        name="client_id"
        label="Client"
        options={clientOptions}
        placeholder="Select a client"
        disabled={isSubmitting || isEdit}
      />

      {lockedMasterId ? null : (
        <SelectField
          control={form.control}
          name="master_id"
          label="Master"
          options={masterOptions}
          placeholder="Select a master"
          disabled={isSubmitting || isEdit}
        />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          control={form.control}
          name="start_at"
          label="Start"
          type="datetime-local"
          disabled={isSubmitting}
        />
        <TextField
          control={form.control}
          name="end_at"
          label="End"
          type="datetime-local"
          disabled={isSubmitting}
        />
      </div>

      <TextField
        control={form.control}
        name="comment"
        label="Comment (optional)"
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
  )
}

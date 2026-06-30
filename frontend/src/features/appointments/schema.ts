import { z } from 'zod'

import type { SelectOption } from '@/components/form/select-field'

export const appointmentFormSchema = z
  .object({
    client_id: z.string().min(1, 'Client is required'),
    master_id: z.string().min(1, 'Master is required'),
    start_at: z.string().min(1, 'Start time is required'),
    end_at: z.string().min(1, 'End time is required'),
    comment: z.string().max(500).optional().or(z.literal('')),
  })
  .refine(
    (values) =>
      !values.start_at ||
      !values.end_at ||
      new Date(values.end_at) > new Date(values.start_at),
    { message: 'End time must be after the start time', path: ['end_at'] },
  )

export type AppointmentFormValues = z.infer<typeof appointmentFormSchema>

export const statusOptions: SelectOption[] = [
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'no_show', label: 'No-show' },
]

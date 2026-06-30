import { z } from 'zod'

export const clientFormSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  phone: z.string().trim().min(1, 'Phone is required').max(40),
})

export type ClientFormValues = z.infer<typeof clientFormSchema>

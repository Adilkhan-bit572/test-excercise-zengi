import { z } from 'zod'

import type { SelectOption } from '@/components/form/select-field'

const PASSWORD_MIN = 6

/**
 * Build the user form schema. On create a password is required; on edit it is
 * optional (an empty value means "keep the current password").
 */
export function buildUserFormSchema(requirePassword: boolean) {
  const password = z
    .string()
    .min(PASSWORD_MIN, `Password must be at least ${PASSWORD_MIN} characters`)

  return z.object({
    full_name: z.string().trim().min(1, 'Full name is required').max(120),
    login: z.string().trim().min(1, 'Login is required').max(120),
    role: z.enum(['admin', 'master']),
    password: requirePassword ? password : password.or(z.literal('')),
  })
}

export type UserFormValues = z.infer<ReturnType<typeof buildUserFormSchema>>

export const roleOptions: SelectOption[] = [
  { value: 'admin', label: 'Admin' },
  { value: 'master', label: 'Master' },
]

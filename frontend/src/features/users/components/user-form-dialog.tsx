import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import type { UserPublic, UserUpdate } from '@/client'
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

import { buildUserFormSchema, roleOptions, type UserFormValues } from '../schema'
import { useUserMutations } from '../use-user-mutations'

interface UserFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** When provided, the dialog edits this user; otherwise it creates one. */
  user?: UserPublic | null
}

export function UserFormDialog({ open, onOpenChange, user }: UserFormDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? 'Edit user' : 'New user'}</DialogTitle>
          <DialogDescription>
            {user
              ? 'Update this user’s details and role.'
              : 'Add an administrator or master.'}
          </DialogDescription>
        </DialogHeader>
        {/* Remount per target so the form state + password rules reset cleanly. */}
        <UserFormBody
          key={user?.id ?? 'new'}
          user={user}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  )
}

function UserFormBody({
  user,
  onClose,
}: {
  user?: UserPublic | null
  onClose: () => void
}) {
  const isEdit = Boolean(user)
  const schema = useMemo(() => buildUserFormSchema(!isEdit), [isEdit])
  const { create, update } = useUserMutations()
  const isSubmitting = create.isPending || update.isPending

  const form = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: user
      ? { full_name: user.full_name, login: user.login, role: user.role, password: '' }
      : { full_name: '', login: '', role: 'master', password: '' },
  })

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (user?.id) {
        const body: UserUpdate = {
          full_name: values.full_name,
          login: values.login,
          role: values.role,
        }
        if (values.password) body.password = values.password
        await update.mutateAsync({ id: user.id, body })
      } else {
        await create.mutateAsync({
          full_name: values.full_name,
          login: values.login,
          role: values.role,
          password: values.password,
        })
      }
      onClose()
    } catch {
      // Error toast handled by the mutation; keep the dialog open.
    }
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <TextField
        control={form.control}
        name="full_name"
        label="Full name"
        autoComplete="name"
        disabled={isSubmitting}
      />
      <TextField
        control={form.control}
        name="login"
        label="Login"
        autoComplete="off"
        disabled={isSubmitting}
      />
      <SelectField
        control={form.control}
        name="role"
        label="Role"
        options={roleOptions}
        disabled={isSubmitting}
      />
      <TextField
        control={form.control}
        name="password"
        label={isEdit ? 'New password (optional)' : 'Password'}
        type="password"
        autoComplete="new-password"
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

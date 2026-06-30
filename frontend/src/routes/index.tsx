import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  beforeLoad: () => {
    // The dashboard is the app's home; auth is enforced by `_authenticated`.
    throw redirect({ to: '/dashboard' })
  },
})

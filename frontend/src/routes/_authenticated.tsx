import { createFileRoute, redirect } from '@tanstack/react-router'

import { DashboardLayout } from '@/layouts/dashboard-layout'

/**
 * Pathless layout route guarding every authenticated page. Children render
 * inside the dashboard shell; unauthenticated visitors are sent to /login with
 * a `redirect` back to where they were headed.
 */
export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({
        to: '/login',
        search: { redirect: location.href },
      })
    }
  },
  component: DashboardLayout,
})

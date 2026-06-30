import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'

import { PageHeader } from '@/components/common/page-header'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useCurrentUser, useAuth } from '@/features/auth'

export const Route = createFileRoute('/_authenticated/profile')({
  component: ProfilePage,
})

function ProfilePage() {
  const { user } = useCurrentUser()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    void navigate({ to: '/login' })
  }

  return (
    <>
      <PageHeader title="Profile" description="Your account details." />
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>{user?.fullName ?? 'Current user'}</CardTitle>
          <CardDescription>{user?.role ?? 'Role unavailable'}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1 text-sm">
            <p className="text-muted-foreground">User ID</p>
            <p className="font-mono break-all">{user?.id ?? '—'}</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut />
            Logout
          </Button>
        </CardContent>
      </Card>
    </>
  )
}

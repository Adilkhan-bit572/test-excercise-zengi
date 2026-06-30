import { Link, useNavigate } from '@tanstack/react-router'
import { LogOut, Menu, UserRound } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/features/auth'

interface HeaderProps {
  /** Opens the mobile navigation drawer. */
  onMenuClick: () => void
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    void navigate({ to: '/login' })
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        aria-label="Open navigation"
        onClick={onMenuClick}
      >
        <Menu />
      </Button>

      <div className="flex-1" />

      <Button render={<Link to="/profile" />} variant="ghost" size="sm">
        <UserRound />
        <span className="max-w-[12rem] truncate">
          {user?.fullName ?? 'My profile'}
        </span>
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={handleLogout}
        aria-label="Log out"
      >
        <LogOut />
        <span className="hidden sm:inline">Logout</span>
      </Button>
    </header>
  )
}

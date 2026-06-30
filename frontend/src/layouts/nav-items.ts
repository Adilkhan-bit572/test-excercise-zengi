import {
  CalendarDays,
  LayoutDashboard,
  UserRound,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import type { LinkProps } from '@tanstack/react-router'

export interface NavItem {
  label: string
  to: LinkProps['to']
  icon: LucideIcon
  /** Restricts the item to admin users. */
  adminOnly?: boolean
}

/** Primary sidebar navigation. Order matters — it is the display order. */
export const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Appointments', to: '/appointments', icon: CalendarDays },
  { label: 'Clients', to: '/clients', icon: UsersRound },
  { label: 'Users', to: '/users', icon: UserRound, adminOnly: true },
]

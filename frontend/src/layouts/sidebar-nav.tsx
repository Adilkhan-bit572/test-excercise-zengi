import { Link } from '@tanstack/react-router'
import { Scissors } from 'lucide-react'

import { useAuth } from '@/features/auth'
import { cn } from '@/lib/utils'

import { navItems } from './nav-items'

/**
 * Sidebar navigation content. Rendered both in the fixed desktop sidebar and
 * inside the mobile drawer, so it owns no positioning of its own.
 */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const { isAdmin } = useAuth()
  const items = navItems.filter((item) => !item.adminOnly || isAdmin)

  return (
    <div className="flex h-full flex-col gap-2">
      <div className="flex h-14 items-center gap-2 px-4">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Scissors className="size-4" />
        </div>
        <span className="font-semibold tracking-tight">Nail Salon CRM</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-2">
        {items.map(({ label, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors',
              'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            )}
            activeProps={{
              className: 'bg-sidebar-accent text-sidebar-accent-foreground',
            }}
          >
            <Icon className="size-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  )
}

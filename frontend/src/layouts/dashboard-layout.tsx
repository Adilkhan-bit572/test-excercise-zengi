import { useState } from 'react'
import { Outlet } from '@tanstack/react-router'
import { X } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useIsMobile } from '@/hooks/use-is-mobile'

import { Header } from './header'
import { SidebarNav } from './sidebar-nav'

/**
 * Responsive application shell: a fixed sidebar on desktop and a slide-over
 * drawer on mobile, with a sticky header and the routed content in the middle.
 */
export function DashboardLayout() {
  const isMobile = useIsMobile()
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Derive visibility so the drawer never lingers on the desktop layout
  // (avoids syncing state via an effect).
  const showDrawer = isMobile && drawerOpen

  return (
    <div className="flex min-h-svh bg-background">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:block">
        <div className="sticky top-0 h-svh">
          <SidebarNav />
        </div>
      </aside>

      {/* Mobile drawer */}
      {showDrawer ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <div className="absolute inset-y-0 left-0 w-64 bg-sidebar shadow-lg">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-2"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
            >
              <X />
            </Button>
            <SidebarNav onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      ) : null}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header onMenuClick={() => setDrawerOpen(true)} />
        <main className="flex-1 p-4 md:p-6">
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

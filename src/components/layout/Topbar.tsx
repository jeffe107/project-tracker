import { useLocation, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { CalendarDays, Menu, Moon, Plus, Sun } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useUIStore } from '@/store/useUIStore'
import { cn } from '@/lib/utils'

function titleFor(pathname: string) {
  if (pathname === '/') return 'Dashboard'
  if (pathname.startsWith('/projects')) return 'Projects'
  if (pathname.startsWith('/log')) return 'Daily Log'
  if (pathname.startsWith('/reflections')) return 'Reflections'
  if (pathname.startsWith('/settings')) return 'Settings'
  return 'Workspace'
}

export function Topbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)
  const theme = useUIStore((s) => s.theme)
  const toggleTheme = useUIStore((s) => s.toggleTheme)

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            className="rounded-lg p-2 text-muted hover:bg-elevated hover:text-content lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-subtle">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden text-line-strong sm:inline">/</span>
              <span className="truncate text-muted">{titleFor(location.pathname)}</span>
            </div>
            <p className="truncate text-sm font-semibold text-content">
              {format(new Date(), 'EEEE, MMMM d')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2 text-xs font-medium text-muted md:flex">
            <CalendarDays size={15} className="text-subtle" />
            {format(new Date(), 'yyyy')}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-muted transition hover:text-content',
            )}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Button
            size="md"
            className="h-9"
            onClick={() => navigate('/log?new=1')}
          >
            <Plus size={16} />
            <span className="hidden sm:inline">Log activity</span>
            <span className="sm:hidden">Log</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

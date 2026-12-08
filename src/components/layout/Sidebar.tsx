import { NavLink } from 'react-router-dom'
import {
  CalendarCheck2,
  FolderKanban,
  LayoutDashboard,
  NotebookPen,
  Orbit,
  Settings2,
  Sparkles,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useStore } from '@/store/useStore'
import { useUIStore } from '@/store/useUIStore'
import { loggingStreak } from '@/lib/metrics'

const nav = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/projects', label: 'Projects', icon: FolderKanban },
  { to: '/log', label: 'Daily Log', icon: CalendarCheck2 },
  { to: '/reflections', label: 'Reflections', icon: NotebookPen },
  { to: '/settings', label: 'Settings', icon: Settings2 },
]

export function Sidebar() {
  const sidebarOpen = useUIStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUIStore((s) => s.setSidebarOpen)
  const projects = useStore((s) => s.projects)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)
  const streak = loggingStreak({ activities, reflections })

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-40 bg-ink-950/60 backdrop-blur-sm transition-opacity lg:hidden',
          sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={() => setSidebarOpen(false)}
        aria-hidden
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col border-r border-line bg-surface/95 backdrop-blur-xl transition-transform duration-300 lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <NavLink to="/" className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-violet-500 text-white shadow-glow">
              <Orbit size={22} />
            </span>
            <span>
              <span className="block font-display text-base font-bold leading-tight tracking-tight text-content">
                Orbit
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-subtle">
                Project Tracker
              </span>
            </span>
          </NavLink>
          <button
            type="button"
            className="rounded-lg p-1.5 text-subtle hover:bg-elevated hover:text-content lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="mt-4 flex-1 space-y-1 px-3">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-subtle">
            Workspace
          </p>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-brand-500/10 text-brand-600 dark:text-brand-200'
                    : 'text-muted hover:bg-elevated hover:text-content',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-brand-500 transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <item.icon size={18} className="shrink-0" />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-3">
          <div className="relative overflow-hidden rounded-2xl border border-line bg-elevated p-4">
            <div className="pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-brand-500/20 blur-2xl" />
            <div className="relative flex items-center gap-2 text-xs font-semibold text-content">
              <Sparkles size={15} className="text-brand-400" />
              Daily streak
            </div>
            <p className="relative mt-2 font-display text-2xl font-bold text-content">
              {streak} <span className="text-sm font-medium text-muted">days</span>
            </p>
            <p className="relative mt-1 text-[11px] leading-relaxed text-subtle">
              {streak > 0
                ? 'Keep logging to protect your streak.'
                : 'Log an activity today to start.'}
            </p>
          </div>
        </div>

        <div className="border-t border-line px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-ink-600 to-ink-800 text-xs font-bold text-white">
              ME
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-content">My workspace</p>
              <p className="truncate text-[11px] text-subtle">
                {projects.length} projects tracked
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}

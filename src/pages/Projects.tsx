import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  CalendarClock,
  FolderKanban,
  Plus,
  Search,
  Target,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar } from '@/components/ui/Progress'
import { EmptyState } from '@/components/ui/EmptyState'
import { ProjectFormModal } from '@/components/projects/ProjectFormModal'
import { useStore } from '@/store/useStore'
import { projectSummaries } from '@/lib/metrics'
import {
  cn,
  formatHours,
  formatShort,
  projectStatusMeta,
  relativeDay,
} from '@/lib/utils'
import type { ProjectStatus } from '@/types'

type Filter = 'all' | ProjectStatus

const filters: Array<{ value: Filter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
]

export function Projects() {
  const navigate = useNavigate()
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const tasks = useStore((s) => s.tasks)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)

  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const summaries = projectSummaries({
    projects,
    objectives,
    tasks,
    activities,
    reflections,
  })
  const normalized = query.trim().toLowerCase()
  const visible = summaries
    .filter((s) => filter === 'all' || s.project.status === filter)
    .filter(
      (s) =>
        !normalized ||
        s.project.name.toLowerCase().includes(normalized) ||
        s.project.description.toLowerCase().includes(normalized),
    )
    .sort((a, b) => {
      const order: Record<ProjectStatus, number> = {
        active: 0,
        paused: 1,
        completed: 2,
        archived: 3,
      }
      return (
        order[a.project.status] - order[b.project.status] ||
        a.project.name.localeCompare(b.project.name)
      )
    })

  return (
    <div>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Every initiative you are involved in, with live progress measured from the tasks and activities underneath it."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus size={16} />
            New project
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((item) => {
            const count =
              item.value === 'all'
                ? projects.length
                : projects.filter((p) => p.status === item.value).length
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setFilter(item.value)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition',
                  filter === item.value
                    ? 'border-brand-500/30 bg-brand-500/10 text-brand-600 dark:text-brand-200'
                    : 'border-line bg-surface text-muted hover:text-content',
                )}
              >
                {item.label}
                <span className="text-[10px] text-subtle">{count}</span>
              </button>
            )
          })}
        </div>
        <div className="relative sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          />
          <input
            className="input pl-9"
            placeholder="Search projects…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={22} />}
          title={projects.length === 0 ? 'Start your first project' : 'No matches'}
          description={
            projects.length === 0
              ? 'Create a project to group your objectives, tasks and daily activities.'
              : 'Try a different filter or search term.'
          }
          action={
            projects.length === 0 ? (
              <Button size="sm" onClick={() => setModalOpen(true)}>
                <Plus size={15} />
                New project
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ project, objectives: objs, progress, openTasks, actualHours }) => {
            const meta = projectStatusMeta[project.status]
            return (
              <Link
                key={project.id}
                to={`/projects/${project.id}`}
                className="card card-hover group relative flex flex-col overflow-hidden p-5"
              >
                <div
                  className="pointer-events-none absolute -right-10 -top-14 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity group-hover:opacity-40"
                  style={{ backgroundColor: project.color }}
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-9 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: project.color }}
                    />
                    <h3 className="truncate font-display text-base font-bold text-content">
                      {project.name}
                    </h3>
                  </div>
                  <Badge className={meta.className}>{meta.label}</Badge>
                </div>

                <p className="relative mt-3 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted">
                  {project.description || 'No description yet.'}
                </p>

                <div className="relative mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-subtle">Progress</span>
                    <span className="font-semibold text-content">
                      {progress.percent}%
                    </span>
                  </div>
                  <ProgressBar value={progress.percent} color={project.color} size="sm" />
                </div>

                <div className="relative mt-4 grid grid-cols-3 gap-2 rounded-xl border border-line bg-elevated/60 p-3 text-center">
                  <div>
                    <p className="font-display text-sm font-bold text-content">
                      {objs.length}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-subtle">
                      Objectives
                    </p>
                  </div>
                  <div className="border-x border-line">
                    <p className="font-display text-sm font-bold text-content">
                      {openTasks}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-subtle">
                      Open tasks
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-content">
                      {formatHours(actualHours)}
                    </p>
                    <p className="text-[10px] uppercase tracking-wide text-subtle">
                      Logged
                    </p>
                  </div>
                </div>

                <div className="relative mt-4 flex items-center justify-between text-[11px] text-subtle">
                  <span className="flex items-center gap-1.5">
                    <CalendarClock size={13} />
                    {formatShort(project.targetDate)}
                    <span className="text-line-strong">·</span>
                    {relativeDay(project.targetDate)}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-brand-500 opacity-0 transition group-hover:opacity-100 dark:text-brand-300">
                    Open
                    <ArrowUpRight size={13} />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <div className="mt-6 flex items-center gap-2 text-xs text-subtle">
        <Target size={14} />
        Progress is weighted by estimated task effort, so bigger tasks count
        more toward completion.
      </div>

      <ProjectFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={(id) => navigate(`/projects/${id}`)}
      />
    </div>
  )
}

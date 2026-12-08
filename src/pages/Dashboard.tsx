import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Flame,
  FolderKanban,
  ListTodo,
  Minus,
  Plus,
  Target,
  X,
} from 'lucide-react'
import { format } from 'date-fns'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/ui/StatCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { EmptyState } from '@/components/ui/EmptyState'
import { HoursTrend } from '@/components/charts/HoursTrend'
import { StatusDonut } from '@/components/charts/StatusDonut'
import { useStore } from '@/store/useStore'
import {
  activityBreakdown,
  dailySeries,
  overview,
  priorityTasks,
  projectSummaries,
  upcomingDeadlines,
} from '@/lib/metrics'
import {
  activityStatusMeta,
  cn,
  formatHours,
  pct,
  projectStatusMeta,
} from '@/lib/utils'
import type { Activity, ActivityStatus } from '@/types'

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export function Dashboard() {
  const navigate = useNavigate()
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const tasks = useStore((s) => s.tasks)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)
  const updateActivity = useStore((s) => s.updateActivity)
  const updateTask = useStore((s) => s.updateTask)

  const [range, setRange] = useState<7 | 14>(7)

  const state = { projects, objectives, tasks, activities, reflections }
  const stats = overview(state)
  const series = dailySeries(state, range)
  const breakdown = activityBreakdown(state, 30)
  const deadlines = upcomingDeadlines(state, 4)
  const priority = priorityTasks(state, 5)
  const summaries = projectSummaries(state)
    .filter((s) => s.project.status === 'active' || s.project.status === 'paused')
    .sort((a, b) => b.progress.percent - a.progress.percent)
    .slice(0, 4)

  const donutData = (
    ['done', 'partial', 'planned', 'missed'] as ActivityStatus[]
  ).map((status) => ({
    name: activityStatusMeta[status].label,
    value: breakdown[status],
    color: activityStatusMeta[status].dot,
  }))
  const donutTotal = donutData.reduce((sum, d) => sum + d.value, 0)

  const todaySorted = [...stats.todayActivities].sort(
    (a, b) =>
      statusWeight[a.status] - statusWeight[b.status] ||
      a.createdAt.localeCompare(b.createdAt),
  )

  const setStatus = (activity: Activity, status: ActivityStatus) => {
    if (activity.status === status) return
    const actualHours =
      status === 'done'
        ? activity.plannedHours
        : status === 'partial'
          ? Math.round(activity.plannedHours * 0.5 * 10) / 10
          : 0
    updateActivity(activity.id, { status, actualHours })
  }

  return (
    <div>
      <PageHeader
        eyebrow={format(new Date(), 'EEEE · MMM d')}
        title={`${greeting()}, let's move things forward`}
        description="Here is how your projects are tracking today. Plan the work, mark what got done and keep your momentum visible."
        actions={
          <>
            <Button variant="secondary" onClick={() => navigate('/projects')}>
              <FolderKanban size={16} />
              Projects
            </Button>
            <Button onClick={() => navigate('/log?new=1')}>
              <Plus size={16} />
              Log activity
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active projects"
          value={stats.activeProjects}
          icon={<FolderKanban size={18} />}
          tone="brand"
          hint={`${stats.totalProjects} total · ${stats.openObjectives} open objectives`}
        />
        <StatCard
          label="Task completion"
          value={`${stats.taskCompletion}%`}
          icon={<CheckCircle2 size={18} />}
          tone="emerald"
          hint={`${stats.doneTasks} of ${stats.totalTasks} tasks done`}
        />
        <StatCard
          label="Hours this week"
          value={formatHours(stats.weekActual)}
          icon={<Clock3 size={18} />}
          tone="violet"
          hint={`${formatHours(stats.weekPlanned)} planned · ${stats.weekSuccess}% success`}
        />
        <StatCard
          label="Logging streak"
          value={`${stats.streak}d`}
          icon={<Flame size={18} />}
          tone="amber"
          hint={`${stats.reflectionsCount} reflections recorded`}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Focus hours"
            subtitle="Planned vs completed effort"
            action={
              <div className="flex rounded-lg border border-line bg-elevated p-0.5">
                {([7, 14] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRange(value)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-[11px] font-semibold transition',
                      range === value
                        ? 'bg-surface text-content shadow-sm'
                        : 'text-subtle hover:text-content',
                    )}
                  >
                    {value}D
                  </button>
                ))}
              </div>
            }
          />
          <div className="px-4 pb-5 pt-4">
            <div className="mb-2 flex items-center gap-4 px-1 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-brand-500" />
                Planned
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Completed
              </span>
              <span className="ml-auto font-medium text-subtle">
                {formatHours(series.reduce((s, d) => s + d.actual, 0))} logged
              </span>
            </div>
            <HoursTrend data={series} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Activity mix"
            subtitle="Status distribution · last 30 days"
          />
          <div className="px-5 pb-5 pt-3">
            <StatusDonut
              data={donutData}
              centerValue={donutTotal}
              centerLabel="activities"
            />
            <div className="mt-3 space-y-2">
              {donutData.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-muted">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    {item.name}
                  </span>
                  <span className="font-semibold text-content">
                    {item.value}
                    <span className="ml-1.5 font-normal text-subtle">
                      {pct(item.value, donutTotal)}%
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Today's plan"
            subtitle={`${formatHours(stats.todayActual)} of ${formatHours(
              stats.todayPlanned,
            )} completed · ${stats.todaySuccess}% success`}
            icon={<Target size={16} />}
            action={
              <Link
                to="/log"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-500 hover:text-brand-400 dark:text-brand-300"
              >
                Open log
                <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="p-3">
            {todaySorted.length === 0 ? (
              <EmptyState
                icon={<ListTodo size={20} />}
                title="Nothing planned yet"
                description="Set the activities you intend to do today so you can measure how the day went."
                action={
                  <Button size="sm" onClick={() => navigate('/log?new=1')}>
                    <Plus size={15} />
                    Plan today
                  </Button>
                }
                className="border-0"
              />
            ) : (
              <ul className="space-y-1.5">
                {todaySorted.map((activity) => {
                  const project = projects.find((p) => p.id === activity.projectId)
                  const meta = activityStatusMeta[activity.status]
                  return (
                    <li
                      key={activity.id}
                      className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-elevated"
                    >
                      <span
                        className="h-8 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: project?.color ?? '#8591a9' }}
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'truncate text-sm font-medium text-content',
                            activity.status === 'done' && 'text-muted line-through',
                          )}
                        >
                          {activity.title}
                        </p>
                        <p className="truncate text-[11px] text-subtle">
                          {project?.name ?? 'Unknown project'} ·{' '}
                          {formatHours(activity.plannedHours)} planned
                        </p>
                      </div>
                      <Badge className={meta.className} dot={meta.dot}>
                        {meta.label}
                      </Badge>
                      <div className="flex items-center gap-1">
                        <QuickStatus
                          icon={<Check size={14} />}
                          active={activity.status === 'done'}
                          activeClass="bg-emerald-500/20 text-emerald-500"
                          onClick={() => setStatus(activity, 'done')}
                          label="Mark done"
                        />
                        <QuickStatus
                          icon={<Minus size={14} />}
                          active={activity.status === 'partial'}
                          activeClass="bg-amber-500/20 text-amber-500"
                          onClick={() => setStatus(activity, 'partial')}
                          label="Mark partial"
                        />
                        <QuickStatus
                          icon={<X size={14} />}
                          active={activity.status === 'missed'}
                          activeClass="bg-rose-500/20 text-rose-500"
                          onClick={() => setStatus(activity, 'missed')}
                          label="Mark missed"
                        />
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming deadlines"
            subtitle="Objectives approaching"
            icon={<CalendarClock size={16} />}
          />
          <div className="p-3">
            {deadlines.length === 0 ? (
              <EmptyState
                icon={<CalendarClock size={20} />}
                title="No deadlines"
                description="Give your objectives due dates to see them here."
                className="border-0"
              />
            ) : (
              <ul className="space-y-1">
                {deadlines.map(({ objective, project, daysLeft, progress }) => (
                  <li key={objective.id}>
                    <Link
                      to={`/projects/${objective.projectId}`}
                      className="block rounded-xl px-2.5 py-2.5 transition hover:bg-elevated"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-medium text-content">
                          {objective.title}
                        </p>
                        <span
                          className={cn(
                            'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold',
                            daysLeft < 0
                              ? 'bg-rose-500/10 text-rose-500'
                              : daysLeft <= 3
                                ? 'bg-rose-500/10 text-rose-500'
                                : daysLeft <= 7
                                  ? 'bg-amber-500/10 text-amber-500'
                                  : 'bg-elevated text-subtle',
                          )}
                        >
                          {daysLeft < 0
                            ? `${Math.abs(daysLeft)}d late`
                            : daysLeft === 0
                              ? 'Today'
                              : `${daysLeft}d`}
                        </span>
                      </div>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-subtle">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: project?.color }}
                        />
                        {project?.name}
                      </p>
                      <div className="mt-2 flex items-center gap-2">
                        <ProgressBar
                          value={progress.percent}
                          color={project?.color}
                          size="sm"
                        />
                        <span className="w-8 shrink-0 text-right text-[10px] font-semibold text-subtle">
                          {progress.percent}%
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Priority tasks"
            subtitle="Highest leverage open work"
            icon={<ListTodo size={16} />}
          />
          <div className="p-3">
            {priority.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 size={20} />}
                title="All clear"
                description="There are no open tasks. Add objectives and tasks to keep the board moving."
                className="border-0"
              />
            ) : (
              <ul className="space-y-1">
                {priority.map(({ task, project, objective }) => (
                  <li
                    key={task.id}
                    className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 transition hover:bg-elevated"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        updateTask(task.id, { status: 'done' })
                      }
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line-strong text-transparent transition hover:border-emerald-500 hover:bg-emerald-500/10 hover:text-emerald-500"
                      aria-label="Complete task"
                    >
                      <Check size={12} />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-content">
                        {task.title}
                      </p>
                      <p className="truncate text-[11px] text-subtle">
                        {project?.name} · {objective?.title}
                      </p>
                    </div>
                    <Badge
                      className={cn(
                        'hidden ring-0 sm:inline-flex',
                        task.priority === 'high'
                          ? 'bg-rose-500/10 text-rose-500'
                          : task.priority === 'medium'
                            ? 'bg-amber-500/10 text-amber-500'
                            : 'bg-elevated text-subtle',
                      )}
                    >
                      {task.priority}
                    </Badge>
                    <span className="w-10 shrink-0 text-right text-xs font-medium text-muted">
                      {formatHours(task.estimateHours)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Project progress"
            subtitle="Weighted by estimated effort"
            icon={<FolderKanban size={16} />}
            action={
              <Link
                to="/projects"
                className="text-xs font-semibold text-brand-500 hover:text-brand-400 dark:text-brand-300"
              >
                All
              </Link>
            }
          />
          <div className="space-y-4 p-5">
            {summaries.length === 0 ? (
              <EmptyState
                icon={<FolderKanban size={20} />}
                title="No projects yet"
                className="border-0"
              />
            ) : (
              summaries.map(({ project, progress, openTasks }) => (
                <Link
                  key={project.id}
                  to={`/projects/${project.id}`}
                  className="block"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="truncate text-sm font-medium text-content">
                        {project.name}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-muted">
                      {progress.percent}%
                    </span>
                  </div>
                  <ProgressBar
                    value={progress.percent}
                    color={project.color}
                    size="sm"
                    className="mt-2"
                  />
                  <p className="mt-1.5 text-[11px] text-subtle">
                    {progress.done}/{progress.total} tasks · {openTasks} open ·{' '}
                    {projectStatusMeta[project.status].label}
                  </p>
                </Link>
              ))
            )}
          </div>
        </Card>
      </div>

      <div className="mt-4 rounded-2xl border border-brand-500/20 bg-gradient-to-r from-brand-500/10 via-violet-500/5 to-transparent p-5">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <ProgressRing value={stats.weekSuccess} size={64} stroke={7} />
          <div className="flex-1">
            <p className="text-sm font-semibold text-content">
              Weekly momentum
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              You completed {formatHours(stats.weekActual)} of the{' '}
              {formatHours(stats.weekPlanned)} planned this week. End each day
              with a reflection to keep the trend honest.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => navigate('/reflections')}>
            Reflect on today
            <ArrowRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  )
}

function QuickStatus({
  icon,
  active,
  activeClass,
  onClick,
  label,
}: {
  icon: ReactNode
  active: boolean
  activeClass: string
  onClick: () => void
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className={cn(
        'flex h-7 w-7 items-center justify-center rounded-lg text-subtle transition hover:bg-elevated hover:text-content',
        active && activeClass,
      )}
    >
      {icon}
    </button>
  )
}

const statusWeight: Record<ActivityStatus, number> = {
  planned: 0,
  partial: 1,
  missed: 2,
  done: 3,
}


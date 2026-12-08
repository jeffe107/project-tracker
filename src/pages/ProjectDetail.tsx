import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Clock3,
  Flag,
  ListTodo,
  Pencil,
  Plus,
  Target,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { ProgressBar, ProgressRing } from '@/components/ui/Progress'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ProjectFormModal } from '@/components/projects/ProjectFormModal'
import { ObjectiveFormModal } from '@/components/projects/ObjectiveFormModal'
import { TaskFormModal } from '@/components/projects/TaskFormModal'
import { useStore } from '@/store/useStore'
import { objectiveProgress, projectProgress } from '@/lib/metrics'
import {
  activityStatusMeta,
  cn,
  formatDate,
  formatHours,
  formatShort,
  objectiveStatusMeta,
  priorityMeta,
  projectStatusMeta,
  relativeDay,
  taskStatusMeta,
} from '@/lib/utils'
import type { Objective, Task } from '@/types'

type Confirm =
  | { type: 'project'; id: string; title: string }
  | { type: 'objective'; id: string; title: string }
  | { type: 'task'; id: string; title: string }

export function ProjectDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const tasks = useStore((s) => s.tasks)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)
  const updateTask = useStore((s) => s.updateTask)
  const deleteTask = useStore((s) => s.deleteTask)
  const deleteObjective = useStore((s) => s.deleteObjective)
  const deleteProject = useStore((s) => s.deleteProject)

  const [projectModal, setProjectModal] = useState(false)
  const [objModal, setObjModal] = useState<{ open: boolean; objective?: Objective }>({
    open: false,
  })
  const [taskModal, setTaskModal] = useState<{
    open: boolean
    task?: Task
    objectiveId?: string
  }>({ open: false })
  const [confirm, setConfirm] = useState<Confirm | null>(null)

  const project = projects.find((p) => p.id === id)

  if (!project) {
    return (
      <EmptyState
        icon={<Target size={22} />}
        title="Project not found"
        description="This project may have been deleted. Head back to the portfolio to pick another one."
        action={
          <Button size="sm" onClick={() => navigate('/projects')}>
            Back to projects
          </Button>
        }
      />
    )
  }

  const projectObjectives = objectives
    .filter((o) => o.projectId === project.id)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1))
  const projectTasks = tasks.filter((t) => t.projectId === project.id)
  const projectActivities = activities
    .filter((a) => a.projectId === project.id)
    .sort((a, b) => b.date.localeCompare(a.date))
  const progress = projectProgress(
    { projects, objectives, tasks, activities, reflections },
    project.id,
  )
  const doneTasks = projectTasks.filter((t) => t.status === 'done').length
  const loggedHours = projectActivities.reduce((s, a) => s + a.actualHours, 0)
  const openObjectives = projectObjectives.filter((o) => o.status !== 'done').length
  const statusMeta = projectStatusMeta[project.status]

  return (
    <div>
      <Link
        to="/projects"
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-content"
      >
        <ArrowLeft size={14} />
        All projects
      </Link>

      <PageHeader
        eyebrow="Project"
        title={project.name}
        description={project.description || 'No description yet.'}
        actions={
          <>
            <Button variant="secondary" onClick={() => setProjectModal(true)}>
              <Pencil size={15} />
              Edit
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="text-rose-500 hover:bg-rose-500/10 hover:text-rose-500"
              onClick={() =>
                setConfirm({ type: 'project', id: project.id, title: project.name })
              }
              aria-label="Delete project"
            >
              <Trash2 size={16} />
            </Button>
            <Button
              onClick={() => setObjModal({ open: true })}
            >
              <Plus size={16} />
              Objective
            </Button>
          </>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
        <span className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          {formatDate(project.startDate)} → {formatDate(project.targetDate)}
        </span>
        <span className="flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1">
          <CalendarClock size={13} className="text-subtle" />
          {relativeDay(project.targetDate)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Progress',
            value: `${progress.percent}%`,
            hint: `${progress.done}/${progress.total} tasks`,
            icon: <Target size={16} />,
          },
          {
            label: 'Objectives',
            value: openObjectives,
            hint: `${projectObjectives.length} total`,
            icon: <Flag size={16} />,
          },
          {
            label: 'Tasks done',
            value: `${doneTasks}/${projectTasks.length}`,
            hint: `${projectTasks.length - doneTasks} open`,
            icon: <CheckCircle2 size={16} />,
          },
          {
            label: 'Logged',
            value: formatHours(loggedHours),
            hint: `${projectActivities.length} activities`,
            icon: <Clock3 size={16} />,
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
                {stat.label}
              </p>
              <span className="text-subtle">{stat.icon}</span>
            </div>
            <p className="mt-2 font-display text-xl font-bold text-content">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[11px] text-subtle">{stat.hint}</p>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardHeader
              title="Objectives & tasks"
              subtitle={`${projectObjectives.length} objectives · ${projectTasks.length} tasks`}
              icon={<Target size={16} />}
            />
            <div className="space-y-3 p-4">
              {projectObjectives.length === 0 ? (
                <EmptyState
                  icon={<Target size={20} />}
                  title="No objectives yet"
                  description="Add your first objective, then break it down into tasks."
                  action={
                    <Button size="sm" onClick={() => setObjModal({ open: true })}>
                      <Plus size={15} />
                      Add objective
                    </Button>
                  }
                  className="border-0"
                />
              ) : (
                projectObjectives.map((objective) => {
                  const objTasks = projectTasks.filter(
                    (t) => t.objectiveId === objective.id,
                  )
                  const prog = objectiveProgress(
                    { projects, objectives, tasks, activities, reflections },
                    objective.id,
                  )
                  const objMeta = objectiveStatusMeta[objective.status]
                  return (
                    <div
                      key={objective.id}
                      className="rounded-2xl border border-line bg-elevated/40 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-content">
                              {objective.title}
                            </h3>
                            <Badge className={objMeta.className}>
                              {objMeta.label}
                            </Badge>
                          </div>
                          {objective.description ? (
                            <p className="mt-1 text-xs leading-relaxed text-muted">
                              {objective.description}
                            </p>
                          ) : null}
                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-subtle">
                            <span className="flex items-center gap-1">
                              <CalendarClock size={12} />
                              {objective.dueDate
                                ? formatShort(objective.dueDate)
                                : 'No due date'}
                            </span>
                            <span>
                              {prog.done}/{prog.total} done · {prog.percent}% by effort
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setTaskModal({ open: true, objectiveId: objective.id })
                            }
                            className="flex h-8 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold text-brand-500 transition hover:bg-brand-500/10 dark:text-brand-300"
                          >
                            <Plus size={13} />
                            Task
                          </button>
                          <button
                            type="button"
                            onClick={() => setObjModal({ open: true, objective })}
                            className="rounded-lg p-1.5 text-subtle transition hover:bg-surface hover:text-content"
                            aria-label="Edit objective"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({
                                type: 'objective',
                                id: objective.id,
                                title: objective.title,
                              })
                            }
                            className="rounded-lg p-1.5 text-subtle transition hover:bg-rose-500/10 hover:text-rose-500"
                            aria-label="Delete objective"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>

                      <ProgressBar
                        value={prog.percent}
                        color={project.color}
                        size="sm"
                        className="mt-3"
                      />

                      <div className="mt-3 space-y-1">
                        {objTasks.length === 0 ? (
                          <p className="rounded-lg border border-dashed border-line px-3 py-2 text-[11px] text-subtle">
                            No tasks yet. Add one to start measuring progress.
                          </p>
                        ) : (
                          objTasks.map((task) => {
                            const done = task.status === 'done'
                            return (
                              <div
                                key={task.id}
                                className="group flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition hover:bg-surface"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateTask(task.id, {
                                      status: done ? 'todo' : 'done',
                                    })
                                  }
                                  className={cn(
                                    'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition',
                                    done
                                      ? 'border-emerald-500 bg-emerald-500 text-white'
                                      : 'border-line-strong text-transparent hover:border-emerald-500 hover:text-emerald-500',
                                  )}
                                  aria-label="Toggle task"
                                >
                                  <Check size={12} />
                                </button>
                                <div className="min-w-0 flex-1">
                                  <p
                                    className={cn(
                                      'truncate text-xs font-medium text-content',
                                      done && 'text-muted line-through',
                                    )}
                                  >
                                    {task.title}
                                  </p>
                                </div>
                                <span
                                  className={cn(
                                    'hidden text-[10px] font-semibold uppercase tracking-wide sm:inline',
                                    priorityMeta[task.priority].className,
                                  )}
                                >
                                  {priorityMeta[task.priority].label}
                                </span>
                                <Badge
                                  className={cn(
                                    'hidden ring-0 md:inline-flex',
                                    taskStatusMeta[task.status].className,
                                  )}
                                >
                                  {taskStatusMeta[task.status].label}
                                </Badge>
                                <span className="w-9 shrink-0 text-right text-[11px] text-subtle">
                                  {formatHours(task.estimateHours)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setTaskModal({ open: true, task })}
                                  className="rounded p-1 text-subtle opacity-100 transition hover:text-content sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                  aria-label="Edit task"
                                >
                                  <Pencil size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setConfirm({
                                      type: 'task',
                                      id: task.id,
                                      title: task.title,
                                    })
                                  }
                                  className="rounded p-1 text-subtle opacity-100 transition hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                                  aria-label="Delete task"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )
                          })
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-content">Overall progress</p>
              <Badge className={statusMeta.className}>{statusMeta.label}</Badge>
            </div>
            <div className="mt-4 flex items-center justify-center">
              <ProgressRing
                value={progress.percent}
                color={project.color}
                size={150}
                sublabel="complete"
              />
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <ListTodo size={13} /> Open tasks
                </span>
                <span className="font-semibold text-content">
                  {projectTasks.length - doneTasks}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <Target size={13} /> Open objectives
                </span>
                <span className="font-semibold text-content">{openObjectives}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-muted">
                  <Clock3 size={13} /> Hours logged
                </span>
                <span className="font-semibold text-content">
                  {formatHours(loggedHours)}
                </span>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Recent activity"
              subtitle="Latest entries for this project"
              icon={<Clock3 size={16} />}
              action={
                <Link
                  to="/log"
                  className="text-xs font-semibold text-brand-500 hover:text-brand-400 dark:text-brand-300"
                >
                  Log
                </Link>
              }
            />
            <div className="p-3">
              {projectActivities.length === 0 ? (
                <EmptyState
                  icon={<Clock3 size={20} />}
                  title="No activity yet"
                  description="Daily activities will appear here once you start logging."
                  className="border-0"
                />
              ) : (
                <ul className="space-y-1">
                  {projectActivities.slice(0, 6).map((activity) => {
                    const meta = activityStatusMeta[activity.status]
                    return (
                      <li
                        key={activity.id}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-2 transition hover:bg-elevated"
                      >
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: meta.dot }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-medium text-content">
                            {activity.title}
                          </p>
                          <p className="text-[10px] text-subtle">
                            {formatShort(activity.date)} ·{' '}
                            {formatHours(activity.actualHours)} logged
                          </p>
                        </div>
                        <Badge className={cn('ring-0', meta.className)}>
                          {meta.label}
                        </Badge>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>

      <ProjectFormModal
        open={projectModal}
        onClose={() => setProjectModal(false)}
        project={project}
      />
      <ObjectiveFormModal
        open={objModal.open}
        onClose={() => setObjModal({ open: false })}
        projectId={project.id}
        objective={objModal.objective}
      />
      <TaskFormModal
        open={taskModal.open}
        onClose={() => setTaskModal({ open: false })}
        projectId={project.id}
        objectives={projectObjectives}
        task={taskModal.task}
        defaultObjectiveId={taskModal.objectiveId}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={
          confirm?.type === 'project'
            ? 'Delete project?'
            : confirm?.type === 'objective'
              ? 'Delete objective?'
              : 'Delete task?'
        }
        message={
          <>
            <span className="font-semibold text-content">{confirm?.title}</span>
            {confirm?.type === 'project'
              ? ' and all of its objectives, tasks and activities will be permanently removed.'
              : confirm?.type === 'objective'
                ? ' and its tasks will be permanently removed. Linked activities stay but lose the objective reference.'
                : ' will be permanently removed.'}
          </>
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (!confirm) return
          if (confirm.type === 'project') {
            deleteProject(confirm.id)
            navigate('/projects')
          } else if (confirm.type === 'objective') {
            deleteObjective(confirm.id)
          } else {
            deleteTask(confirm.id)
          }
        }}
      />
    </div>
  )
}

import { differenceInCalendarDays, format } from 'date-fns'
import type {
  Activity,
  ActivityStatus,
  AppState,
  Objective,
  ObjectiveStatus,
  Project,
  Task,
} from '@/types'
import { formatDate, lastNDays, parseDate, pct, todayISO, weekStart } from './utils'

export interface Progress {
  total: number
  done: number
  percent: number
}

function taskWeight(task: Task) {
  const hours = Number.isFinite(task.estimateHours) ? task.estimateHours : 0
  return Math.max(hours, 0.5)
}

export function effortProgress(tasks: Task[]): Progress {
  if (tasks.length === 0) return { total: 0, done: 0, percent: 0 }
  const totalWeight = tasks.reduce((sum, task) => sum + taskWeight(task), 0)
  const doneTasks = tasks.filter((task) => task.status === 'done')
  const doneWeight = doneTasks.reduce((sum, task) => sum + taskWeight(task), 0)
  return {
    total: tasks.length,
    done: doneTasks.length,
    percent: pct(doneWeight, totalWeight),
  }
}

export function projectProgress(state: AppState, projectId: string): Progress {
  return effortProgress(state.tasks.filter((task) => task.projectId === projectId))
}

export function objectiveProgress(state: AppState, objectiveId: string): Progress {
  return effortProgress(state.tasks.filter((task) => task.objectiveId === objectiveId))
}

export function deriveObjectiveStatuses(
  objectives: Objective[],
  tasks: Task[],
): Objective[] {
  return objectives.map((objective) => {
    const related = tasks.filter((task) => task.objectiveId === objective.id)
    if (related.length === 0) return objective
    const allDone = related.every((task) => task.status === 'done')
    const anyStarted = related.some((task) => task.status !== 'todo')
    const status: ObjectiveStatus = allDone ? 'done' : anyStarted ? 'in_progress' : 'todo'
    return objective.status === status ? objective : { ...objective, status }
  })
}

export interface ProjectSummary {
  project: Project
  objectives: Objective[]
  progress: Progress
  openTasks: number
  openObjectives: number
  actualHours: number
  plannedHours: number
  lastActivityDate: string | null
  activityCount: number
}

export function projectSummaries(state: AppState): ProjectSummary[] {
  return state.projects.map((project) => {
    const objectives = state.objectives.filter((o) => o.projectId === project.id)
    const tasks = state.tasks.filter((t) => t.projectId === project.id)
    const activities = state.activities.filter((a) => a.projectId === project.id)
    const last = activities
      .map((a) => a.date)
      .sort((a, b) => (a < b ? 1 : -1))[0]
    return {
      project,
      objectives,
      progress: projectProgress(state, project.id),
      openTasks: tasks.filter((t) => t.status !== 'done').length,
      openObjectives: objectives.filter((o) => o.status !== 'done').length,
      actualHours: activities.reduce((s, a) => s + a.actualHours, 0),
      plannedHours: activities.reduce((s, a) => s + a.plannedHours, 0),
      lastActivityDate: last ?? null,
      activityCount: activities.length,
    }
  })
}

export interface DaySeriesPoint {
  date: string
  label: string
  planned: number
  actual: number
  total: number
  done: number
  partial: number
  missed: number
}

export function dailySeries(state: AppState, days = 14): DaySeriesPoint[] {
  const dates = lastNDays(days)
  return dates.map((date) => {
    const items = state.activities.filter((a) => a.date === date)
    return {
      date,
      label: formatDate(date, days > 7 ? 'MMM d' : 'EEE'),
      planned: round(items.reduce((s, a) => s + a.plannedHours, 0)),
      actual: round(items.reduce((s, a) => s + a.actualHours, 0)),
      total: items.length,
      done: countStatus(items, 'done'),
      partial: countStatus(items, 'partial'),
      missed: countStatus(items, 'missed'),
    }
  })
}

export function activityBreakdown(state: AppState, days = 30) {
  const cutoff = lastNDays(days)[0]
  const items = state.activities.filter((a) => a.date >= cutoff)
  const base: Record<ActivityStatus, number> = {
    planned: 0,
    done: 0,
    partial: 0,
    missed: 0,
  }
  for (const item of items) base[item.status] += 1
  return base
}

export function successRate(activities: Activity[]) {
  const resolved = activities.filter((a) => a.status !== 'planned')
  const weighted = resolved.reduce((sum, a) => {
    if (a.status === 'done') return sum + 1
    if (a.status === 'partial') return sum + 0.5
    return sum
  }, 0)
  return pct(weighted, resolved.length)
}

export interface Overview {
  activeProjects: number
  totalProjects: number
  totalObjectives: number
  openObjectives: number
  totalTasks: number
  doneTasks: number
  taskCompletion: number
  todayActivities: Activity[]
  todayPlanned: number
  todayActual: number
  todaySuccess: number
  weekPlanned: number
  weekActual: number
  weekSuccess: number
  streak: number
  reflectionsCount: number
}

export function overview(state: AppState): Overview {
  const today = todayISO()
  const weekKey = format(weekStart(), 'yyyy-MM-dd')
  const todayActivities = state.activities.filter((a) => a.date === today)
  const weekActivities = state.activities.filter(
    (a) => a.date >= weekKey && a.date <= today,
  )
  const doneTasks = state.tasks.filter((t) => t.status === 'done').length
  return {
    activeProjects: state.projects.filter((p) => p.status === 'active').length,
    totalProjects: state.projects.length,
    totalObjectives: state.objectives.length,
    openObjectives: state.objectives.filter((o) => o.status !== 'done').length,
    totalTasks: state.tasks.length,
    doneTasks,
    taskCompletion: pct(doneTasks, state.tasks.length),
    todayActivities,
    todayPlanned: round(todayActivities.reduce((s, a) => s + a.plannedHours, 0)),
    todayActual: round(todayActivities.reduce((s, a) => s + a.actualHours, 0)),
    todaySuccess: successRate(todayActivities),
    weekPlanned: round(weekActivities.reduce((s, a) => s + a.plannedHours, 0)),
    weekActual: round(weekActivities.reduce((s, a) => s + a.actualHours, 0)),
    weekSuccess: successRate(weekActivities),
    streak: loggingStreak(state),
    reflectionsCount: state.reflections.length,
  }
}

export function loggingStreak(state: Pick<AppState, 'activities' | 'reflections'>) {
  const dates = new Set(state.activities.map((a) => a.date))
  state.reflections.forEach((r) => dates.add(r.date))
  let streak = 0
  const today = new Date()
  for (let i = 0; i < 366; i += 1) {
    const day = new Date(today)
    day.setDate(day.getDate() - i)
    const key = format(day, 'yyyy-MM-dd')
    if (dates.has(key)) {
      streak += 1
    } else if (i === 0) {
      continue
    } else {
      break
    }
  }
  return streak
}

export interface Deadline {
  objective: Objective
  project?: Project
  daysLeft: number
  progress: Progress
}

export function upcomingDeadlines(state: AppState, limit = 5): Deadline[] {
  return state.objectives
    .filter((o) => o.status !== 'done' && o.dueDate)
    .map((objective) => ({
      objective,
      project: state.projects.find((p) => p.id === objective.projectId),
      daysLeft: differenceInCalendarDays(parseDate(objective.dueDate), new Date()),
      progress: objectiveProgress(state, objective.id),
    }))
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, limit)
}

export interface TaskWithContext {
  task: Task
  project?: Project
  objective?: Objective
}

export function priorityTasks(state: AppState, limit = 5): TaskWithContext[] {
  const rank = { high: 0, medium: 1, low: 2 }
  return state.tasks
    .filter((t) => t.status !== 'done')
    .map((task) => ({
      task,
      project: state.projects.find((p) => p.id === task.projectId),
      objective: state.objectives.find((o) => o.id === task.objectiveId),
    }))
    .sort((a, b) => {
      if (rank[a.task.priority] !== rank[b.task.priority]) {
        return rank[a.task.priority] - rank[b.task.priority]
      }
      return b.task.estimateHours - a.task.estimateHours
    })
    .slice(0, limit)
}

function countStatus(items: Activity[], status: ActivityStatus) {
  return items.filter((a) => a.status === status).length
}

function round(n: number) {
  return Math.round(n * 10) / 10
}

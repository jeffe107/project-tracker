import type {
  Activity,
  ActivityStatus,
  AppState,
  Objective,
  ObjectiveStatus,
  Project,
  ProjectStatus,
  Reflection,
  Task,
  TaskPriority,
  TaskStatus,
} from '@/types'
import { deriveObjectiveStatuses } from '@/lib/metrics'
import { uid } from '@/lib/utils'

const projectStatuses = new Set<ProjectStatus>(['active', 'paused', 'completed', 'archived'])
const objectiveStatuses = new Set<ObjectiveStatus>(['todo', 'in_progress', 'done'])
const taskStatuses = new Set<TaskStatus>(['todo', 'in_progress', 'done'])
const priorities = new Set<TaskPriority>(['low', 'medium', 'high'])
const activityStatuses = new Set<ActivityStatus>(['planned', 'done', 'partial', 'missed'])

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function list(value: unknown) {
  return Array.isArray(value) ? value : []
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

function dateOnly(value: unknown) {
  const raw = text(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : ''
}

function hours(value: unknown, fallback = 0) {
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number) || number < 0) return fallback
  return Math.round(number * 10) / 10
}

function oneOf<T extends string>(value: unknown, allowed: Set<T>, fallback: T): T {
  return typeof value === 'string' && allowed.has(value as T) ? (value as T) : fallback
}

function dedupe<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>()
  return items.filter((item) => {
    if (!item.id || seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

export function sanitizeState(input: unknown): AppState {
  const source = record(input) ?? {}
  const projects = dedupe(
    list(source.projects).flatMap((item) => {
      const row = record(item)
      if (!row) return []
      const name = text(row.name)
      if (!name) return []
      const project: Project = {
        id: text(row.id) || uid('p'),
        name,
        description: text(row.description),
        color: /^#[0-9a-fA-F]{6}$/.test(text(row.color)) ? text(row.color) : '#3b66f6',
        status: oneOf(row.status, projectStatuses, 'active'),
        startDate: dateOnly(row.startDate),
        targetDate: dateOnly(row.targetDate),
        createdAt: text(row.createdAt) || new Date().toISOString(),
      }
      return [project]
    }),
  )
  const projectIds = new Set(projects.map((project) => project.id))

  const objectives = dedupe(
    list(source.objectives).flatMap((item) => {
      const row = record(item)
      if (!row) return []
      const title = text(row.title)
      const projectId = text(row.projectId)
      if (!title || !projectIds.has(projectId)) return []
      const objective: Objective = {
        id: text(row.id) || uid('o'),
        projectId,
        title,
        description: text(row.description),
        status: oneOf(row.status, objectiveStatuses, 'todo'),
        dueDate: dateOnly(row.dueDate),
        createdAt: text(row.createdAt) || new Date().toISOString(),
      }
      return [objective]
    }),
  )
  const objectiveIds = new Set(objectives.map((objective) => objective.id))

  const tasks = dedupe(
    list(source.tasks).flatMap((item) => {
      const row = record(item)
      if (!row) return []
      const title = text(row.title)
      const projectId = text(row.projectId)
      const objectiveId = text(row.objectiveId)
      if (!title || !projectIds.has(projectId) || !objectiveIds.has(objectiveId)) return []
      const task: Task = {
        id: text(row.id) || uid('t'),
        projectId,
        objectiveId,
        title,
        status: oneOf(row.status, taskStatuses, 'todo'),
        priority: oneOf(row.priority, priorities, 'medium'),
        estimateHours: Math.max(hours(row.estimateHours, 1), 0.5),
        createdAt: text(row.createdAt) || new Date().toISOString(),
      }
      return [task]
    }),
  )
  const taskIds = new Set(tasks.map((task) => task.id))

  const activities = dedupe(
    list(source.activities).flatMap((item) => {
      const row = record(item)
      if (!row) return []
      const title = text(row.title)
      const projectId = text(row.projectId)
      const date = dateOnly(row.date)
      if (!title || !date || !projectIds.has(projectId)) return []
      const objectiveId = text(row.objectiveId)
      const taskId = text(row.taskId)
      const activity: Activity = {
        id: text(row.id) || uid('a'),
        date,
        projectId,
        objectiveId: objectiveIds.has(objectiveId) ? objectiveId : null,
        taskId: taskIds.has(taskId) ? taskId : null,
        title,
        plannedHours: hours(row.plannedHours),
        actualHours: hours(row.actualHours),
        status: oneOf(row.status, activityStatuses, 'planned'),
        notes: text(row.notes),
        createdAt: text(row.createdAt) || new Date().toISOString(),
      }
      return [activity]
    }),
  )

  const reflections = dedupe(
    list(source.reflections).flatMap((item) => {
      const row = record(item)
      if (!row) return []
      const date = dateOnly(row.date)
      if (!date) return []
      const momentum = Math.round(hours(row.momentum, 3))
      const reflection: Reflection = {
        id: text(row.id) || uid('r'),
        date,
        achievements: text(row.achievements),
        failures: text(row.failures),
        missing: text(row.missing),
        momentum: Math.min(5, Math.max(1, momentum || 3)),
        createdAt: text(row.createdAt) || new Date().toISOString(),
      }
      return [reflection]
    }),
  ).sort((a, b) => b.date.localeCompare(a.date))

  const seenDates = new Set<string>()
  const uniqueReflections = reflections.filter((reflection) => {
    if (seenDates.has(reflection.date)) return false
    seenDates.add(reflection.date)
    return true
  })

  return {
    projects,
    objectives: deriveObjectiveStatuses(objectives, tasks),
    tasks,
    activities,
    reflections: uniqueReflections,
  }
}

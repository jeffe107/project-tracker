import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  Activity,
  AppState,
  Objective,
  Project,
  Reflection,
  Task,
} from '@/types'
import { deriveObjectiveStatuses } from '@/lib/metrics'
import { sanitizeState } from '@/lib/snapshot'
import { createSeedState } from '@/lib/seed'
import { uid } from '@/lib/utils'

type NewProject = Omit<Project, 'id' | 'createdAt'>
type NewObjective = Omit<Objective, 'id' | 'createdAt'>
type NewTask = Omit<Task, 'id' | 'createdAt'>
type NewActivity = Omit<Activity, 'id' | 'createdAt'>
type NewReflection = Omit<Reflection, 'id' | 'createdAt'>

interface Actions {
  addProject: (input: NewProject) => string
  updateProject: (id: string, patch: Partial<NewProject>) => void
  deleteProject: (id: string) => void

  addObjective: (input: NewObjective) => string
  updateObjective: (id: string, patch: Partial<NewObjective>) => void
  deleteObjective: (id: string) => void

  addTask: (input: NewTask) => string
  updateTask: (id: string, patch: Partial<NewTask>) => void
  deleteTask: (id: string) => void

  addActivity: (input: NewActivity) => string
  updateActivity: (id: string, patch: Partial<NewActivity>) => void
  deleteActivity: (id: string) => void

  upsertReflection: (date: string, input: Omit<NewReflection, 'date'>) => void
  deleteReflection: (id: string) => void

  importState: (state: AppState) => void
  resetDemo: () => void
  clearAll: () => void
}

export type Store = AppState & Actions

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...createSeedState(),

      addProject: (input) => {
        const project: Project = {
          ...input,
          id: uid('p'),
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ projects: [project, ...s.projects] }))
        return project.id
      },
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      deleteProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          objectives: s.objectives.filter((o) => o.projectId !== id),
          tasks: s.tasks.filter((t) => t.projectId !== id),
          activities: s.activities.filter((a) => a.projectId !== id),
        })),

      addObjective: (input) => {
        const objective: Objective = {
          ...input,
          id: uid('o'),
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ objectives: [objective, ...s.objectives] }))
        return objective.id
      },
      updateObjective: (id, patch) =>
        set((s) => ({
          objectives: deriveObjectiveStatuses(
            s.objectives.map((o) => (o.id === id ? { ...o, ...patch } : o)),
            s.tasks,
          ),
        })),
      deleteObjective: (id) =>
        set((s) => ({
          objectives: s.objectives.filter((o) => o.id !== id),
          tasks: s.tasks.filter((t) => t.objectiveId !== id),
          activities: s.activities.map((a) =>
            a.objectiveId === id
              ? { ...a, objectiveId: null, taskId: null }
              : a,
          ),
        })),

      addTask: (input) => {
        const task: Task = {
          ...input,
          id: uid('t'),
          createdAt: new Date().toISOString(),
        }
        set((s) => {
          const tasks = [task, ...s.tasks]
          return {
            tasks,
            objectives: deriveObjectiveStatuses(s.objectives, tasks),
          }
        })
        return task.id
      },
      updateTask: (id, patch) =>
        set((s) => {
          const tasks = s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t))
          return {
            tasks,
            objectives: deriveObjectiveStatuses(s.objectives, tasks),
          }
        }),
      deleteTask: (id) =>
        set((s) => {
          const tasks = s.tasks.filter((t) => t.id !== id)
          return {
            tasks,
            objectives: deriveObjectiveStatuses(s.objectives, tasks),
            activities: s.activities.map((a) =>
              a.taskId === id ? { ...a, taskId: null } : a,
            ),
          }
        }),

      addActivity: (input) => {
        const activity: Activity = {
          ...input,
          id: uid('a'),
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ activities: [activity, ...s.activities] }))
        return activity.id
      },
      updateActivity: (id, patch) =>
        set((s) => ({
          activities: s.activities.map((a) =>
            a.id === id ? { ...a, ...patch } : a,
          ),
        })),
      deleteActivity: (id) =>
        set((s) => ({
          activities: s.activities.filter((a) => a.id !== id),
        })),

      upsertReflection: (date, input) =>
        set((s) => {
          const existing = s.reflections.find((r) => r.date === date)
          if (existing) {
            return {
              reflections: s.reflections.map((r) =>
                r.id === existing.id ? { ...r, ...input, date } : r,
              ),
            }
          }
          return {
            reflections: [
              {
                ...input,
                id: uid('r'),
                date,
                createdAt: new Date().toISOString(),
              },
              ...s.reflections,
            ],
          }
        }),
      deleteReflection: (id) =>
        set((s) => ({ reflections: s.reflections.filter((r) => r.id !== id) })),

      importState: (state) => set(() => sanitizeState(state)),
      resetDemo: () => set(() => ({ ...createSeedState() })),
      clearAll: () =>
        set(() => ({
          projects: [],
          objectives: [],
          tasks: [],
          activities: [],
          reflections: [],
        })),
    }),
    {
      name: 'orbit-tracker-data',
      version: 1,
      partialize: (state) => ({
        projects: state.projects,
        objectives: state.objectives,
        tasks: state.tasks,
        activities: state.activities,
        reflections: state.reflections,
      }),
    },
  ),
)

export function exportSnapshot(): AppState {
  const state = useStore.getState()
  return {
    projects: state.projects,
    objectives: state.objectives,
    tasks: state.tasks,
    activities: state.activities,
    reflections: state.reflections,
  }
}

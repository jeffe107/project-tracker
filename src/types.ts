export type ProjectStatus = 'active' | 'paused' | 'completed' | 'archived'
export type ObjectiveStatus = 'todo' | 'in_progress' | 'done'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'
export type ActivityStatus = 'planned' | 'done' | 'partial' | 'missed'

export interface Project {
  id: string
  name: string
  description: string
  color: string
  status: ProjectStatus
  startDate: string
  targetDate: string
  createdAt: string
}

export interface Objective {
  id: string
  projectId: string
  title: string
  description: string
  status: ObjectiveStatus
  dueDate: string
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  objectiveId: string
  title: string
  status: TaskStatus
  priority: TaskPriority
  estimateHours: number
  createdAt: string
}

export interface Activity {
  id: string
  date: string
  projectId: string
  objectiveId: string | null
  taskId: string | null
  title: string
  plannedHours: number
  actualHours: number
  status: ActivityStatus
  notes: string
  createdAt: string
}

export interface Reflection {
  id: string
  date: string
  achievements: string
  failures: string
  missing: string
  momentum: number
  createdAt: string
}

export interface AppState {
  projects: Project[]
  objectives: Objective[]
  tasks: Task[]
  activities: Activity[]
  reflections: Reflection[]
}

export interface PersistedAppState {
  version: number
  state: AppState
}

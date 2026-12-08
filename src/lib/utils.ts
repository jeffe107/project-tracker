import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import {
  addDays,
  differenceInCalendarDays,
  format,
  isValid,
  parseISO,
  startOfWeek,
} from 'date-fns'
import type {
  ActivityStatus,
  ObjectiveStatus,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now()
    .toString(36)
    .slice(-4)}`
}

export function todayISO() {
  return format(new Date(), 'yyyy-MM-dd')
}

export function parseDate(value: string) {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (dateOnly) {
    const local = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3]),
    )
    return isValid(local) ? local : new Date()
  }
  const parsed = parseISO(value)
  return isValid(parsed) ? parsed : new Date()
}

export function formatDate(value: string, pattern = 'MMM d, yyyy') {
  if (!value) return '—'
  return format(parseDate(value), pattern)
}

export function formatShort(value: string) {
  return formatDate(value, 'MMM d')
}

export function relativeDay(value: string) {
  if (!value) return '—'
  const diff = differenceInCalendarDays(parseDate(value), new Date())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  if (diff === -1) return 'Yesterday'
  if (diff > 1 && diff <= 7) return `In ${diff} days`
  if (diff < -1 && diff >= -7) return `${Math.abs(diff)} days ago`
  return formatDate(value)
}

export function daysBetween(from: string, to: string) {
  return differenceInCalendarDays(parseDate(to), parseDate(from))
}

export function lastNDays(n: number, end = new Date()) {
  const days: string[] = []
  for (let i = n - 1; i >= 0; i -= 1) {
    days.push(format(addDays(end, -i), 'yyyy-MM-dd'))
  }
  return days
}

export function weekStart(date = new Date()) {
  return startOfWeek(date, { weekStartsOn: 1 })
}

export function pct(value: number, total: number) {
  if (!total) return 0
  return Math.round((value / total) * 100)
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function formatHours(value: number) {
  const rounded = Math.round(value * 10) / 10
  return Number.isInteger(rounded) ? `${rounded}h` : `${rounded.toFixed(1)}h`
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-US').format(value)
}

export const PROJECT_COLORS = [
  { name: 'Indigo', value: '#3b66f6' },
  { name: 'Violet', value: '#8b5cf6' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Fuchsia', value: '#d946ef' },
]

export const projectStatusMeta: Record<
  ProjectStatus,
  { label: string; className: string }
> = {
  active: {
    label: 'Active',
    className:
      'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-300',
  },
  paused: {
    label: 'Paused',
    className:
      'bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-300',
  },
  completed: {
    label: 'Completed',
    className:
      'bg-brand-500/10 text-brand-600 ring-brand-500/25 dark:text-brand-300',
  },
  archived: {
    label: 'Archived',
    className:
      'bg-ink-400/10 text-ink-500 ring-ink-400/25 dark:text-ink-300',
  },
}

export const objectiveStatusMeta: Record<
  ObjectiveStatus,
  { label: string; className: string }
> = {
  todo: {
    label: 'To do',
    className:
      'bg-ink-400/10 text-ink-500 ring-ink-400/25 dark:text-ink-300',
  },
  in_progress: {
    label: 'In progress',
    className:
      'bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-300',
  },
  done: {
    label: 'Done',
    className:
      'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-300',
  },
}

export const taskStatusMeta: Record<
  TaskStatus,
  { label: string; className: string }
> = {
  todo: {
    label: 'To do',
    className:
      'bg-ink-400/10 text-ink-500 ring-ink-400/25 dark:text-ink-300',
  },
  in_progress: {
    label: 'In progress',
    className:
      'bg-brand-500/10 text-brand-600 ring-brand-500/25 dark:text-brand-300',
  },
  done: {
    label: 'Done',
    className:
      'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-300',
  },
}

export const priorityMeta: Record<
  TaskPriority,
  { label: string; className: string }
> = {
  low: {
    label: 'Low',
    className: 'text-ink-400 dark:text-ink-400',
  },
  medium: {
    label: 'Medium',
    className: 'text-amber-500 dark:text-amber-300',
  },
  high: {
    label: 'High',
    className: 'text-rose-500 dark:text-rose-300',
  },
}

export const activityStatusMeta: Record<
  ActivityStatus,
  { label: string; className: string; dot: string }
> = {
  planned: {
    label: 'Planned',
    className:
      'bg-brand-500/10 text-brand-600 ring-brand-500/25 dark:text-brand-300',
    dot: '#3b66f6',
  },
  done: {
    label: 'Done',
    className:
      'bg-emerald-500/10 text-emerald-600 ring-emerald-500/25 dark:text-emerald-300',
    dot: '#10b981',
  },
  partial: {
    label: 'Partial',
    className:
      'bg-amber-500/10 text-amber-600 ring-amber-500/25 dark:text-amber-300',
    dot: '#f59e0b',
  },
  missed: {
    label: 'Missed',
    className:
      'bg-rose-500/10 text-rose-600 ring-rose-500/25 dark:text-rose-300',
    dot: '#f43f5e',
  },
}

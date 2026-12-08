import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { addDays, format } from 'date-fns'
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ActivityFormModal } from '@/components/activities/ActivityFormModal'
import { useStore } from '@/store/useStore'
import { successRate } from '@/lib/metrics'
import {
  activityStatusMeta,
  cn,
  formatHours,
  parseDate,
  todayISO,
} from '@/lib/utils'
import type { Activity, ActivityStatus } from '@/types'

const statusOrder: ActivityStatus[] = ['done', 'partial', 'missed', 'planned']

export function DailyLog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)
  const updateActivity = useStore((s) => s.updateActivity)
  const deleteActivity = useStore((s) => s.deleteActivity)
  const upsertReflection = useStore((s) => s.upsertReflection)

  const [selectedDate, setSelectedDate] = useState(todayISO())
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Activity | undefined>()
  const [confirm, setConfirm] = useState<Activity | null>(null)

  const [achievements, setAchievements] = useState('')
  const [failures, setFailures] = useState('')
  const [missing, setMissing] = useState('')
  const [momentum, setMomentum] = useState(3)
  const [saved, setSaved] = useState(false)

  const reflection = reflections.find((r) => r.date === selectedDate)
  const reflectionId = reflection?.id

  useEffect(() => {
    setAchievements(reflection?.achievements ?? '')
    setFailures(reflection?.failures ?? '')
    setMissing(reflection?.missing ?? '')
    setMomentum(reflection?.momentum ?? 3)
    setSaved(false)
  }, [selectedDate, reflectionId])

  useEffect(() => {
    if (searchParams.get('new')) {
      setEditing(undefined)
      setFormOpen(true)
      const next = new URLSearchParams(searchParams)
      next.delete('new')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const dayActivities = activities
    .filter((a) => a.date === selectedDate)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

  const planned = dayActivities.reduce((s, a) => s + a.plannedHours, 0)
  const actual = dayActivities.reduce((s, a) => s + a.actualHours, 0)
  const rate = successRate(dayActivities)
  const counts: Record<ActivityStatus, number> = {
    planned: 0,
    done: 0,
    partial: 0,
    missed: 0,
  }
  dayActivities.forEach((a) => {
    counts[a.status] += 1
  })

  const reflectionDirty =
    achievements !== (reflection?.achievements ?? '') ||
    failures !== (reflection?.failures ?? '') ||
    missing !== (reflection?.missing ?? '') ||
    momentum !== (reflection?.momentum ?? 3)

  const changeDate = (next: string) => {
    if (!next || next === selectedDate) return
    if (
      reflectionDirty &&
      !window.confirm('This day has an unsaved reflection. Discard those changes?')
    ) {
      return
    }
    setSelectedDate(next)
  }

  const shiftDate = (days: number) => {
    const base = parseDate(selectedDate)
    changeDate(format(addDays(base, days), 'yyyy-MM-dd'))
  }

  const applyStatus = (activity: Activity, status: ActivityStatus) => {
    if (activity.status === status) return
    const actualHours =
      status === 'done'
        ? activity.plannedHours
        : status === 'partial'
          ? Math.round(activity.plannedHours * 0.5 * 10) / 10
          : 0
    updateActivity(activity.id, { status, actualHours })
  }

  const saveReflection = () => {
    upsertReflection(selectedDate, {
      achievements,
      failures,
      missing,
      momentum,
    })
    setSaved(true)
    window.setTimeout(() => setSaved(false), 2400)
  }

  const isToday = selectedDate === todayISO()
  const isFuture = selectedDate > todayISO()

  return (
    <div>
      <PageHeader
        eyebrow="Daily tracking"
        title="Daily log"
        description="Plan each day, record what actually happened and turn the gap between the two into insight."
        actions={
          <Button
            onClick={() => {
              setEditing(undefined)
              setFormOpen(true)
            }}
          >
            <Plus size={16} />
            Log activity
          </Button>
        }
      />

      <Card className="mb-4 flex flex-col items-stretch justify-between gap-3 p-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-1.5">
          <Button variant="ghost" size="icon" onClick={() => shiftDate(-1)} aria-label="Previous day">
            <ChevronLeft size={18} />
          </Button>
          <div className="relative">
            <CalendarDays
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
            />
            <input
              type="date"
              className="input h-9 w-[168px] pl-9"
              value={selectedDate}
              onChange={(e) => changeDate(e.target.value)}
            />
          </div>
          <Button variant="ghost" size="icon" onClick={() => shiftDate(1)} aria-label="Next day">
            <ChevronRight size={18} />
          </Button>
          <Button
            variant={isToday ? 'subtle' : 'secondary'}
            size="sm"
            onClick={() => changeDate(todayISO())}
          >
            Today
          </Button>
        </div>
        <p className="px-1 text-sm font-semibold text-content">
          {format(parseDate(selectedDate), 'EEEE, MMMM d, yyyy')}
          {isToday ? (
            <span className="ml-2 rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-brand-500 dark:text-brand-300">
              Today
            </span>
          ) : null}
        </p>
      </Card>

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
            Planned
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-content">
            {formatHours(planned)}
          </p>
          <p className="mt-0.5 text-[11px] text-subtle">
            {dayActivities.length} activities
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
            Completed
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-content">
            {formatHours(actual)}
          </p>
          <p className="mt-0.5 text-[11px] text-subtle">
            {planned ? Math.round((actual / planned) * 100) : 0}% of plan
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
            Success rate
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-content">
            {rate}%
          </p>
          <p className="mt-0.5 text-[11px] text-subtle">
            {counts.done} done · {counts.partial} partial
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-subtle">
            Not done
          </p>
          <p className="mt-1.5 font-display text-xl font-bold text-content">
            {counts.missed + counts.planned}
          </p>
          <p className="mt-0.5 text-[11px] text-subtle">
            {counts.missed} missed · {counts.planned} pending
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader
            title="Activities"
            subtitle={format(parseDate(selectedDate), 'EEEE, MMM d')}
            icon={<Target size={16} />}
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setEditing(undefined)
                  setFormOpen(true)
                }}
              >
                <Plus size={14} />
                Add
              </Button>
            }
          />
          <div className="space-y-2.5 p-4">
            {dayActivities.length === 0 ? (
              <EmptyState
                icon={<Clock3 size={20} />}
                title={isFuture ? 'Plan ahead' : 'Nothing logged yet'}
                description={
                  isFuture
                    ? 'Add the activities you intend to work on for this day.'
                    : 'Add the activities you worked on, then mark their outcome.'
                }
                action={
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditing(undefined)
                      setFormOpen(true)
                    }}
                  >
                    <Plus size={15} />
                    Add activity
                  </Button>
                }
                className="border-0"
              />
            ) : (
              dayActivities.map((activity) => {
                const project = projects.find((p) => p.id === activity.projectId)
                const objective = objectives.find((o) => o.id === activity.objectiveId)
                return (
                  <div
                    key={activity.id}
                    className="rounded-xl border border-line bg-elevated/40 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className="mt-1 h-8 w-1 shrink-0 rounded-full"
                          style={{ backgroundColor: project?.color ?? '#8591a9' }}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-content">
                            {activity.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-subtle">
                            {project?.name}
                            {objective ? ` · ${objective.title}` : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(activity)
                            setFormOpen(true)
                          }}
                          className="rounded-lg p-1.5 text-subtle transition hover:bg-surface hover:text-content"
                          aria-label="Edit activity"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirm(activity)}
                          className="rounded-lg p-1.5 text-subtle transition hover:bg-rose-500/10 hover:text-rose-500"
                          aria-label="Delete activity"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-muted">
                        {formatHours(activity.plannedHours)} planned
                      </span>
                      <label className="flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-muted">
                        <span className="text-subtle">actual</span>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={activity.actualHours}
                          onChange={(e) => {
                            const next = Number(e.target.value)
                            updateActivity(activity.id, {
                              actualHours:
                                Number.isFinite(next) && next >= 0
                                  ? Math.round(next * 10) / 10
                                  : 0,
                            })
                          }}
                          className="w-12 bg-transparent text-right font-semibold text-content outline-none"
                        />
                        h
                      </label>
                      <div className="ml-auto flex flex-wrap gap-1">
                        {statusOrder.map((status) => {
                          const meta = activityStatusMeta[status]
                          const active = activity.status === status
                          return (
                            <button
                              key={status}
                              type="button"
                              onClick={() => applyStatus(activity, status)}
                              className={cn(
                                'flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition',
                                active
                                  ? meta.className
                                  : 'text-subtle hover:bg-surface hover:text-content',
                              )}
                            >
                              {active ? <Check size={11} /> : null}
                              {meta.label}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {activity.notes ? (
                      <p className="mt-2.5 rounded-lg bg-surface px-2.5 py-2 text-[11px] leading-relaxed text-muted">
                        {activity.notes}
                      </p>
                    ) : null}
                  </div>
                )
              })
            )}
          </div>
        </Card>

        <Card className="h-fit">
          <CardHeader
            title="End-of-day reflection"
            subtitle="What worked, what didn't, what's missing"
            icon={<Sparkles size={16} />}
          />
          <div className="space-y-3 p-4">
            <div>
              <label className="label" htmlFor="reflection-achievements">
                Achievements
              </label>
              <textarea
                id="reflection-achievements"
                className="textarea"
                rows={2}
                value={achievements}
                onChange={(e) => setAchievements(e.target.value)}
                placeholder="What did you get done?"
              />
            </div>
            <div>
              <label className="label" htmlFor="reflection-failures">
                Failures
              </label>
              <textarea
                id="reflection-failures"
                className="textarea"
                rows={2}
                value={failures}
                onChange={(e) => setFailures(e.target.value)}
                placeholder="What didn't go to plan?"
              />
            </div>
            <div>
              <label className="label" htmlFor="reflection-missing">
                Missing
              </label>
              <textarea
                id="reflection-missing"
                className="textarea"
                rows={2}
                value={missing}
                onChange={(e) => setMissing(e.target.value)}
                placeholder="What still needs attention?"
              />
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="label mb-0" htmlFor="reflection-momentum">
                  Momentum
                </label>
                <span className="text-xs font-semibold text-content">
                  {momentum}/5
                </span>
              </div>
              <input
                id="reflection-momentum"
                type="range"
                min={1}
                max={5}
                step={1}
                value={momentum}
                onChange={(e) => setMomentum(Number(e.target.value))}
                className="w-full"
              />
              <div className="mt-1 flex justify-between text-[10px] text-subtle">
                <span>Stalled</span>
                <span>On fire</span>
              </div>
            </div>
            <Button className="w-full" onClick={saveReflection}>
              <Save size={15} />
              {saved ? 'Saved' : reflection ? 'Update reflection' : 'Save reflection'}
            </Button>
            {reflection ? (
              <p className="text-center text-[11px] text-subtle">
                Last saved for {format(parseDate(reflection.date), 'MMM d')}
              </p>
            ) : null}
          </div>
        </Card>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {statusOrder.map((status) => (
          <Badge key={status} className={activityStatusMeta[status].className}>
            {activityStatusMeta[status].label}: {counts[status]}
          </Badge>
        ))}
      </div>

      <ActivityFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        date={selectedDate}
        activity={editing}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title="Delete activity?"
        message={
          <>
            <span className="font-semibold text-content">{confirm?.title}</span> will
            be removed from this day's log.
          </>
        }
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirm) deleteActivity(confirm.id)
        }}
      />
    </div>
  )
}

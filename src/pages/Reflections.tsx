import { useState, type ReactNode } from 'react'
import { format, isSameMonth, parseISO } from 'date-fns'
import {
  AlertTriangle,
  CalendarDays,
  Flame,
  HelpCircle,
  NotebookPen,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ReflectionFormModal } from '@/components/reflections/ReflectionFormModal'
import { useStore } from '@/store/useStore'
import { loggingStreak } from '@/lib/metrics'
import { cn, parseDate } from '@/lib/utils'
import type { Reflection } from '@/types'

export function Reflections() {
  const reflections = useStore((s) => s.reflections)
  const activities = useStore((s) => s.activities)
  const deleteReflection = useStore((s) => s.deleteReflection)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Reflection | undefined>()
  const [confirm, setConfirm] = useState<Reflection | null>(null)
  const [query, setQuery] = useState('')

  const sorted = [...reflections].sort((a, b) => b.date.localeCompare(a.date))
  const normalized = query.trim().toLowerCase()
  const visible = sorted.filter(
    (r) =>
      !normalized ||
      r.achievements.toLowerCase().includes(normalized) ||
      r.failures.toLowerCase().includes(normalized) ||
      r.missing.toLowerCase().includes(normalized) ||
      r.date.includes(normalized),
  )

  const monthCount = reflections.filter((r) =>
    isSameMonth(parseISO(r.date), new Date()),
  ).length
  const avgMomentum = reflections.length
    ? (reflections.reduce((s, r) => s + r.momentum, 0) / reflections.length).toFixed(1)
    : '—'
  const streak = loggingStreak({ activities, reflections })

  const groups = visible.reduce<Record<string, Reflection[]>>((acc, item) => {
    const key = format(parseISO(item.date), 'MMMM yyyy')
    acc[key] = acc[key] ? [...acc[key], item] : [item]
    return acc
  }, {})

  const openNew = () => {
    setEditing(undefined)
    setModalOpen(true)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Journal"
        title="Reflections"
        description="A running record of what you achieved, what failed and what was missing. This is where the numbers meet the story."
        actions={
          <Button onClick={openNew}>
            <Plus size={16} />
            New reflection
          </Button>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          {
            label: 'Reflections',
            value: reflections.length,
            icon: <NotebookPen size={16} />,
          },
          { label: 'This month', value: monthCount, icon: <CalendarDays size={16} /> },
          { label: 'Avg momentum', value: avgMomentum, icon: <Sparkles size={16} /> },
          { label: 'Logging streak', value: `${streak}d`, icon: <Flame size={16} /> },
        ].map((stat) => (
          <Card key={stat.label} className="flex items-center gap-3 p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500/10 text-brand-500 dark:text-brand-300">
              {stat.icon}
            </span>
            <div>
              <p className="font-display text-lg font-bold leading-none text-content">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-subtle">{stat.label}</p>
            </div>
          </Card>
        ))}
      </div>

      {reflections.length > 0 ? (
        <div className="relative mb-4 sm:w-72">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-subtle"
          />
          <input
            className="input pl-9"
            placeholder="Search reflections…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      ) : null}

      {reflections.length === 0 ? (
        <EmptyState
          icon={<NotebookPen size={22} />}
          title="Start reflecting"
          description="At the end of each day, write down what you achieved, what failed and what was missing. Patterns will emerge fast."
          action={
            <Button size="sm" onClick={openNew}>
              <Plus size={15} />
              Write your first reflection
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Search size={20} />}
          title="No reflections match"
          description="Try a different search term."
        />
      ) : (
        <div className="space-y-7">
          {Object.entries(groups).map(([month, items]) => (
            <div key={month}>
              <div className="mb-3 flex items-center gap-3">
                <h2 className="font-display text-sm font-bold uppercase tracking-wide text-subtle">
                  {month}
                </h2>
                <span className="text-[11px] text-subtle">{items.length} entries</span>
                <div className="h-px flex-1 bg-line" />
              </div>
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {items.map((reflection) => (
                  <Card key={reflection.id} className="card-hover p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 flex-col items-center justify-center rounded-xl border border-line bg-elevated">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-subtle">
                            {format(parseDate(reflection.date), 'MMM')}
                          </span>
                          <span className="font-display text-lg font-bold leading-none text-content">
                            {format(parseDate(reflection.date), 'd')}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-content">
                            {format(parseDate(reflection.date), 'EEEE')}
                          </p>
                          <div className="mt-1.5 flex items-end gap-1">
                            {[1, 2, 3, 4, 5].map((level) => (
                              <span
                                key={level}
                                className={cn(
                                  'w-1.5 rounded-full transition-colors',
                                  level <= reflection.momentum
                                    ? 'bg-brand-500'
                                    : 'bg-line-strong',
                                )}
                                style={{ height: 6 + level * 3 }}
                              />
                            ))}
                            <span className="ml-1 text-[10px] font-medium text-subtle">
                              momentum {reflection.momentum}/5
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(reflection)
                            setModalOpen(true)
                          }}
                          className="rounded-lg p-1.5 text-subtle transition hover:bg-elevated hover:text-content"
                          aria-label="Edit reflection"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirm(reflection)}
                          className="rounded-lg p-1.5 text-subtle transition hover:bg-rose-500/10 hover:text-rose-500"
                          aria-label="Delete reflection"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <ReflectionSection
                        icon={<Trophy size={14} />}
                        tone="text-emerald-500"
                        label="Achievements"
                        text={reflection.achievements}
                      />
                      <ReflectionSection
                        icon={<AlertTriangle size={14} />}
                        tone="text-amber-500"
                        label="Failures"
                        text={reflection.failures}
                      />
                      <ReflectionSection
                        icon={<HelpCircle size={14} />}
                        tone="text-brand-500"
                        label="Missing"
                        text={reflection.missing}
                      />
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <ReflectionFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        reflection={editing}
      />
      <ConfirmDialog
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title="Delete reflection?"
        message="This reflection will be permanently removed from your journal."
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirm) deleteReflection(confirm.id)
        }}
      />
    </div>
  )
}

function ReflectionSection({
  icon,
  tone,
  label,
  text,
}: {
  icon: ReactNode
  tone: string
  label: string
  text: string
}) {
  return (
    <div className="flex gap-2.5">
      <span className={cn('mt-0.5 shrink-0', tone)}>{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-subtle">
          {label}
        </p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">
          {text || <span className="italic text-subtle">Nothing noted.</span>}
        </p>
      </div>
    </div>
  )
}

import { useRef, useState } from 'react'
import {
  CheckCircle2,
  Database,
  Download,
  FileJson,
  FileSpreadsheet,
  Github,
  HardDrive,
  Info,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react'
import { format } from 'date-fns'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardHeader } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { useStore } from '@/store/useStore'
import { useUIStore } from '@/store/useUIStore'
import { cn, formatHours } from '@/lib/utils'
import type { AppState } from '@/types'

type DangerAction = 'reset' | 'clear'

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

function isValidState(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Record<string, unknown>
  return ['projects', 'objectives', 'tasks', 'activities', 'reflections'].every(
    (key) => Array.isArray(candidate[key]),
  )
}

export function Settings() {
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const tasks = useStore((s) => s.tasks)
  const activities = useStore((s) => s.activities)
  const reflections = useStore((s) => s.reflections)
  const importState = useStore((s) => s.importState)
  const resetDemo = useStore((s) => s.resetDemo)
  const clearAll = useStore((s) => s.clearAll)
  const theme = useUIStore((s) => s.theme)
  const setTheme = useUIStore((s) => s.setTheme)

  const fileRef = useRef<HTMLInputElement>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [pendingImport, setPendingImport] = useState<AppState | null>(null)
  const [danger, setDanger] = useState<DangerAction | null>(null)

  const loggedHours = activities.reduce((s, a) => s + a.actualHours, 0)
  const snapshot = { projects, objectives, tasks, activities, reflections }

  const exportJson = () => {
    download(
      `orbit-tracker-${format(new Date(), 'yyyy-MM-dd')}.json`,
      JSON.stringify(
        { app: 'orbit-tracker', version: 1, exportedAt: new Date().toISOString(), state: snapshot },
        null,
        2,
      ),
      'application/json',
    )
    setNotice('JSON backup downloaded.')
    setError('')
  }

  const exportCsv = () => {
    const projectName = (id: string) =>
      projects.find((p) => p.id === id)?.name ?? 'Unknown'
    const header = [
      'date',
      'project',
      'activity',
      'status',
      'planned_hours',
      'actual_hours',
      'notes',
    ]
    const rows = [...activities]
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((a) => [
        a.date,
        projectName(a.projectId),
        a.title,
        a.status,
        a.plannedHours,
        a.actualHours,
        a.notes,
      ])
    const csv = [header, ...rows]
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n')
    download(
      `orbit-activities-${format(new Date(), 'yyyy-MM-dd')}.csv`,
      csv,
      'text/csv',
    )
    setNotice('Activity CSV downloaded.')
    setError('')
  }

  const onFile = async (file: File) => {
    setError('')
    try {
      const text = await file.text()
      const parsed = JSON.parse(text) as unknown
      const state =
        parsed && typeof parsed === 'object' && 'state' in parsed
          ? (parsed as { state: unknown }).state
          : parsed
      if (!isValidState(state)) {
        setError('That file does not look like an Orbit backup.')
        return
      }
      setPendingImport(state)
    } catch {
      setError('Could not read the file. Make sure it is valid JSON.')
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        description="Your workspace lives in this browser. Back it up, restore it, or change how Orbit looks and stores data."
      />

      {notice ? (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 size={15} />
          {notice}
        </div>
      ) : null}
      {error ? (
        <div className="mb-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-600 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Appearance"
            subtitle="Pick the theme that fits your workspace"
            icon={<Palette size={16} />}
          />
          <div className="grid grid-cols-2 gap-3 p-4">
            {(['dark', 'light'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setTheme(value)}
                className={cn(
                  'relative flex flex-col items-center gap-2 rounded-xl border p-4 transition',
                  theme === value
                    ? 'border-brand-500/50 bg-brand-500/10'
                    : 'border-line bg-elevated hover:border-line-strong',
                )}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface text-content">
                  {value === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
                </span>
                <span className="text-xs font-semibold capitalize text-content">
                  {value}
                </span>
                {theme === value ? (
                  <CheckCircle2
                    size={15}
                    className="absolute right-2.5 top-2.5 text-brand-500"
                  />
                ) : null}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Workspace"
            subtitle="What is currently stored in this browser"
            icon={<Database size={16} />}
          />
          <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3">
            {[
              { label: 'Projects', value: projects.length },
              { label: 'Objectives', value: objectives.length },
              { label: 'Tasks', value: tasks.length },
              { label: 'Activities', value: activities.length },
              { label: 'Reflections', value: reflections.length },
              { label: 'Hours logged', value: formatHours(loggedHours) },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-line bg-elevated/50 p-3"
              >
                <p className="font-display text-lg font-bold text-content">
                  {item.value}
                </p>
                <p className="text-[11px] text-subtle">{item.label}</p>
              </div>
            ))}
          </div>
          <p className="flex items-start gap-2 border-t border-line px-4 py-3 text-[11px] leading-relaxed text-subtle">
            <HardDrive size={14} className="mt-0.5 shrink-0" />
            Data is saved automatically in this browser's local storage. Clearing
            your browser data will remove it — keep regular backups.
          </p>
        </Card>

        <Card>
          <CardHeader
            title="Backup & restore"
            subtitle="Move your workspace between devices"
            icon={<ShieldCheck size={16} />}
          />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-elevated/50 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 text-brand-500 dark:text-brand-300">
                  <FileJson size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-content">JSON snapshot</p>
                  <p className="text-[11px] text-subtle">
                    Drop this file into public/data/, then commit
                  </p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={exportJson}>
                <Download size={14} />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-elevated/50 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500 dark:text-emerald-300">
                  <FileSpreadsheet size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-content">Activity CSV</p>
                  <p className="text-[11px] text-subtle">
                    Spreadsheet-ready daily log
                  </p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={exportCsv}>
                <Download size={14} />
                Export
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-elevated/50 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/10 text-violet-500 dark:text-violet-300">
                  <Upload size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-content">Restore backup</p>
                  <p className="text-[11px] text-subtle">
                    Replaces current data
                  </p>
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileRef.current?.click()}
              >
                <Upload size={14} />
                Import
              </Button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0]
                  if (file) void onFile(file)
                  event.target.value = ''
                }}
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Danger zone"
            subtitle="Irreversible data actions"
            icon={<Trash2 size={16} />}
          />
          <div className="space-y-3 p-4">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-elevated/50 p-3">
              <div>
                <p className="text-sm font-semibold text-content">Reset demo data</p>
                <p className="text-[11px] text-subtle">
                  Restore the sample projects and activities
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setDanger('reset')}>
                <RotateCcw size={14} />
                Reset
              </Button>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3">
              <div>
                <p className="text-sm font-semibold text-rose-500">Clear everything</p>
                <p className="text-[11px] text-subtle">
                  Delete all projects, tasks, logs and reflections
                </p>
              </div>
              <Button variant="danger" size="sm" onClick={() => setDanger('clear')}>
                <Trash2 size={14} />
                Clear
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader
          title="About & hosting"
          subtitle="How Orbit works under the hood"
          icon={<Info size={16} />}
        />
        <div className="space-y-3 p-4 text-xs leading-relaxed text-muted">
          <p>
            Orbit is a static single-page app — no backend, no account, no tracking.
            It is built with React, TypeScript, Vite and Tailwind CSS, and is designed
            to be published on GitHub Pages. Edits stay in this browser until you
            publish a newer snapshot.
          </p>
          <p className="flex items-start gap-2">
            <Github size={14} className="mt-0.5 shrink-0 text-subtle" />
            Export the JSON snapshot, drop the dated file into public/data/, then
            commit and push. On the next build Orbit loads the newest dated snapshot
            there when its export time is newer than the snapshot already applied in
            this browser.
          </p>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        title="Replace current data?"
        message="Importing this backup will overwrite everything currently stored in this browser. Export a fresh backup first if you are unsure."
        confirmLabel="Import"
        tone="primary"
        onConfirm={() => {
          if (pendingImport) {
            importState(pendingImport)
            setNotice('Backup imported successfully.')
            setError('')
          }
        }}
      />
      <ConfirmDialog
        open={Boolean(danger)}
        onClose={() => setDanger(null)}
        title={danger === 'reset' ? 'Reset to demo data?' : 'Clear all data?'}
        message={
          danger === 'reset'
            ? 'This replaces your current workspace with the sample projects, tasks and history.'
            : 'Every project, objective, task, activity and reflection will be permanently deleted. This cannot be undone.'
        }
        confirmLabel={danger === 'reset' ? 'Reset' : 'Clear everything'}
        tone="danger"
        onConfirm={() => {
          if (danger === 'reset') {
            resetDemo()
            setNotice('Demo data restored.')
          } else {
            clearAll()
            setNotice('Workspace cleared.')
          }
          setError('')
        }}
      />
    </div>
  )
}

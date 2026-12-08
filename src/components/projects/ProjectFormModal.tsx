import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/store/useStore'
import {
  PROJECT_COLORS,
  cn,
  projectStatusMeta,
  todayISO,
} from '@/lib/utils'
import type { Project, ProjectStatus } from '@/types'
import { addDays, format } from 'date-fns'

interface ProjectFormModalProps {
  open: boolean
  onClose: () => void
  project?: Project
  onCreated?: (id: string) => void
}

const statuses: ProjectStatus[] = ['active', 'paused', 'completed', 'archived']

export function ProjectFormModal({
  open,
  onClose,
  project,
  onCreated,
}: ProjectFormModalProps) {
  const addProject = useStore((s) => s.addProject)
  const updateProject = useStore((s) => s.updateProject)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState(PROJECT_COLORS[0].value)
  const [status, setStatus] = useState<ProjectStatus>('active')
  const [startDate, setStartDate] = useState(todayISO())
  const [targetDate, setTargetDate] = useState(
    format(addDays(new Date(), 30), 'yyyy-MM-dd'),
  )
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (project) {
      setName(project.name)
      setDescription(project.description)
      setColor(project.color)
      setStatus(project.status)
      setStartDate(project.startDate)
      setTargetDate(project.targetDate)
    } else {
      setName('')
      setDescription('')
      setColor(PROJECT_COLORS[Math.floor(Math.random() * PROJECT_COLORS.length)].value)
      setStatus('active')
      setStartDate(todayISO())
      setTargetDate(format(addDays(new Date(), 30), 'yyyy-MM-dd'))
    }
  }, [open, project])

  const submit = () => {
    if (!name.trim()) {
      setError('Give the project a name.')
      return
    }
    if (startDate && targetDate && targetDate < startDate) {
      setError('The target date needs to be on or after the start date.')
      return
    }
    const payload = {
      name: name.trim(),
      description: description.trim(),
      color,
      status,
      startDate,
      targetDate,
    }
    if (project) {
      updateProject(project.id, payload)
    } else {
      const id = addProject(payload)
      onCreated?.(id)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={project ? 'Edit project' : 'New project'}
      description="Projects hold objectives, tasks and the daily activities that move them forward."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="project-form">
            {project ? 'Save changes' : 'Create project'}
          </Button>
        </>
      }
    >
      <form
        id="project-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div>
          <label className="label" htmlFor="project-name">
            Name
          </label>
          <input
            id="project-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aurora Platform"
            autoFocus
          />
        </div>
        <div>
          <label className="label" htmlFor="project-desc">
            Description
          </label>
          <textarea
            id="project-desc"
            className="textarea"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this project about and what does success look like?"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="project-status">
              Status
            </label>
            <select
              id="project-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {projectStatusMeta[value].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Accent color</label>
            <div className="flex h-10 items-center gap-1.5">
              {PROJECT_COLORS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setColor(option.value)}
                  className={cn(
                    'flex h-7 w-7 items-center justify-center rounded-full ring-2 ring-offset-2 ring-offset-surface transition',
                    color === option.value
                      ? 'ring-brand-500'
                      : 'ring-transparent hover:ring-line-strong',
                  )}
                  style={{ backgroundColor: option.value }}
                  title={option.name}
                >
                  {color === option.value ? (
                    <Check size={13} className="text-white" />
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="project-start">
              Start date
            </label>
            <input
              id="project-start"
              type="date"
              className="input"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="project-target">
              Target date
            </label>
            <input
              id="project-target"
              type="date"
              className="input"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
        </div>
        {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}
      </form>
    </Modal>
  )
}

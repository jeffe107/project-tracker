import { useEffect, useMemo, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/store/useStore'
import { activityStatusMeta } from '@/lib/utils'
import type { Activity, ActivityStatus } from '@/types'

interface ActivityFormModalProps {
  open: boolean
  onClose: () => void
  date: string
  activity?: Activity
  defaultProjectId?: string
}

const statuses: ActivityStatus[] = ['planned', 'done', 'partial', 'missed']

function finiteHours(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0
  return Math.round(value * 10) / 10
}

export function ActivityFormModal({
  open,
  onClose,
  date,
  activity,
  defaultProjectId,
}: ActivityFormModalProps) {
  const projects = useStore((s) => s.projects)
  const objectives = useStore((s) => s.objectives)
  const tasks = useStore((s) => s.tasks)
  const addActivity = useStore((s) => s.addActivity)
  const updateActivity = useStore((s) => s.updateActivity)

  const activeProjects = projects.filter((p) => p.status !== 'archived')

  const [dateValue, setDateValue] = useState(date)
  const [projectId, setProjectId] = useState('')
  const [objectiveId, setObjectiveId] = useState('')
  const [taskId, setTaskId] = useState('')
  const [title, setTitle] = useState('')
  const [plannedHours, setPlannedHours] = useState(2)
  const [actualHours, setActualHours] = useState(0)
  const [status, setStatus] = useState<ActivityStatus>('planned')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (activity) {
      setDateValue(activity.date)
      setProjectId(activity.projectId)
      setObjectiveId(activity.objectiveId ?? '')
      setTaskId(activity.taskId ?? '')
      setTitle(activity.title)
      setPlannedHours(activity.plannedHours)
      setActualHours(activity.actualHours)
      setStatus(activity.status)
      setNotes(activity.notes)
    } else {
      setDateValue(date)
      setProjectId(defaultProjectId ?? activeProjects[0]?.id ?? '')
      setObjectiveId('')
      setTaskId('')
      setTitle('')
      setPlannedHours(2)
      setActualHours(0)
      setStatus('planned')
      setNotes('')
    }
  }, [open, activity, date, defaultProjectId])

  const projectObjectives = useMemo(
    () => objectives.filter((o) => o.projectId === projectId),
    [objectives, projectId],
  )
  const projectTasks = useMemo(
    () =>
      tasks.filter(
        (t) =>
          t.projectId === projectId &&
          (!objectiveId || t.objectiveId === objectiveId),
      ),
    [tasks, projectId, objectiveId],
  )

  const onProjectChange = (value: string) => {
    setProjectId(value)
    setObjectiveId('')
    setTaskId('')
  }

  const onObjectiveChange = (value: string) => {
    setObjectiveId(value)
    setTaskId('')
  }

  const onTaskChange = (value: string) => {
    setTaskId(value)
    const task = tasks.find((t) => t.id === value)
    if (task) {
      setObjectiveId(task.objectiveId)
      if (!title.trim()) setTitle(task.title)
    }
  }

  const changeStatus = (value: ActivityStatus) => {
    setStatus(value)
    if (value === 'done') setActualHours(plannedHours)
    else if (value === 'partial')
      setActualHours(Math.round(plannedHours * 0.5 * 10) / 10)
    else if (value === 'missed') setActualHours(0)
  }

  const submit = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      setError('Choose a date.')
      return
    }
    if (!projectId) {
      setError('Choose a project.')
      return
    }
    if (!title.trim()) {
      setError('Describe the activity.')
      return
    }
    const payload = {
      date: dateValue,
      projectId,
      objectiveId: objectiveId || null,
      taskId: taskId || null,
      title: title.trim(),
      plannedHours: finiteHours(plannedHours),
      actualHours: finiteHours(actualHours),
      status,
      notes: notes.trim(),
    }
    if (activity) {
      updateActivity(activity.id, payload)
    } else {
      addActivity(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={activity ? 'Edit activity' : 'Plan an activity'}
      description="Capture what you intend to do, then mark the outcome at the end of the day."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="activity-form">
            {activity ? 'Save changes' : 'Add activity'}
          </Button>
        </>
      }
    >
      <form
        id="activity-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="activity-date">
              Date
            </label>
            <input
              id="activity-date"
              type="date"
              className="input"
              value={dateValue}
              onChange={(e) => setDateValue(e.target.value)}
            />
          </div>
          <div>
            <label className="label" htmlFor="activity-status">
              Status
            </label>
            <select
              id="activity-status"
              className="select"
              value={status}
              onChange={(e) => changeStatus(e.target.value as ActivityStatus)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {activityStatusMeta[value].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="activity-project">
            Project
          </label>
          <select
            id="activity-project"
            className="select"
            value={projectId}
            onChange={(e) => onProjectChange(e.target.value)}
          >
            {activeProjects.length === 0 ? (
              <option value="">No projects available</option>
            ) : null}
            {activeProjects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="activity-objective">
              Objective <span className="text-subtle">(optional)</span>
            </label>
            <select
              id="activity-objective"
              className="select"
              value={objectiveId}
              onChange={(e) => onObjectiveChange(e.target.value)}
            >
              <option value="">No objective</option>
              {projectObjectives.map((objective) => (
                <option key={objective.id} value={objective.id}>
                  {objective.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="activity-task">
              Task <span className="text-subtle">(optional)</span>
            </label>
            <select
              id="activity-task"
              className="select"
              value={taskId}
              onChange={(e) => onTaskChange(e.target.value)}
            >
              <option value="">No task</option>
              {projectTasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="activity-title">
            Activity
          </label>
          <input
            id="activity-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What will you work on?"
            autoFocus
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="activity-planned">
              Planned hours
            </label>
            <input
              id="activity-planned"
              type="number"
              min={0}
              step={0.5}
              className="input"
              value={plannedHours}
              onChange={(e) => setPlannedHours(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="label" htmlFor="activity-actual">
              Actual hours
            </label>
            <input
              id="activity-actual"
              type="number"
              min={0}
              step={0.5}
              className="input"
              value={actualHours}
              onChange={(e) => setActualHours(Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="activity-notes">
            Notes
          </label>
          <textarea
            id="activity-notes"
            className="textarea"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Anything worth remembering about this activity?"
          />
        </div>

        {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}
      </form>
    </Modal>
  )
}

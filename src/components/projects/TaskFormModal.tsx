import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/store/useStore'
import { taskStatusMeta, priorityMeta } from '@/lib/utils'
import type {
  Objective,
  Task,
  TaskPriority,
  TaskStatus,
} from '@/types'

interface TaskFormModalProps {
  open: boolean
  onClose: () => void
  projectId: string
  objectives: Objective[]
  task?: Task
  defaultObjectiveId?: string
}

const statuses: TaskStatus[] = ['todo', 'in_progress', 'done']
const priorities: TaskPriority[] = ['low', 'medium', 'high']

export function TaskFormModal({
  open,
  onClose,
  projectId,
  objectives,
  task,
  defaultObjectiveId,
}: TaskFormModalProps) {
  const addTask = useStore((s) => s.addTask)
  const updateTask = useStore((s) => s.updateTask)

  const [title, setTitle] = useState('')
  const [objectiveId, setObjectiveId] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [estimateHours, setEstimateHours] = useState(2)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (task) {
      setTitle(task.title)
      setObjectiveId(task.objectiveId)
      setStatus(task.status)
      setPriority(task.priority)
      setEstimateHours(task.estimateHours)
    } else {
      setTitle('')
      setObjectiveId(defaultObjectiveId ?? objectives[0]?.id ?? '')
      setStatus('todo')
      setPriority('medium')
      setEstimateHours(2)
    }
  }, [open, task, defaultObjectiveId])

  const submit = () => {
    if (!title.trim()) {
      setError('Give the task a title.')
      return
    }
    if (!objectiveId) {
      setError('Choose an objective for this task.')
      return
    }
    const payload = {
      projectId,
      objectiveId,
      title: title.trim(),
      status,
      priority,
      estimateHours:
        Number.isFinite(estimateHours) && estimateHours > 0
          ? Math.round(estimateHours * 10) / 10
          : 1,
    }
    if (task) {
      updateTask(task.id, payload)
    } else {
      addTask(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={task ? 'Edit task' : 'New task'}
      description="Break objectives into concrete, estimable units of work."
      size="md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="task-form">
            {task ? 'Save changes' : 'Add task'}
          </Button>
        </>
      }
    >
      <form
        id="task-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div>
          <label className="label" htmlFor="task-title">
            Title
          </label>
          <input
            id="task-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Build the onboarding flow"
            autoFocus
          />
        </div>
        <div>
          <label className="label" htmlFor="task-objective">
            Objective
          </label>
          <select
            id="task-objective"
            className="select"
            value={objectiveId}
            onChange={(e) => setObjectiveId(e.target.value)}
          >
            {objectives.map((objective) => (
              <option key={objective.id} value={objective.id}>
                {objective.title}
              </option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="label" htmlFor="task-status">
              Status
            </label>
            <select
              id="task-status"
              className="select"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {taskStatusMeta[value].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="task-priority">
              Priority
            </label>
            <select
              id="task-priority"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
            >
              {priorities.map((value) => (
                <option key={value} value={value}>
                  {priorityMeta[value].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="task-estimate">
              Estimate (h)
            </label>
            <input
              id="task-estimate"
              type="number"
              min={0.5}
              step={0.5}
              className="input"
              value={estimateHours}
              onChange={(e) => setEstimateHours(Number(e.target.value))}
            />
          </div>
        </div>
        {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}
      </form>
    </Modal>
  )
}

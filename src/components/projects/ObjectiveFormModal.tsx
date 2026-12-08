import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/store/useStore'
import { addDays, format } from 'date-fns'
import { objectiveStatusMeta } from '@/lib/utils'
import type { Objective, ObjectiveStatus } from '@/types'

interface ObjectiveFormModalProps {
  open: boolean
  onClose: () => void
  projectId: string
  objective?: Objective
}

const statuses: ObjectiveStatus[] = ['todo', 'in_progress', 'done']

export function ObjectiveFormModal({
  open,
  onClose,
  projectId,
  objective,
}: ObjectiveFormModalProps) {
  const addObjective = useStore((s) => s.addObjective)
  const updateObjective = useStore((s) => s.updateObjective)
  const linkedTasks = useStore((s) =>
    objective ? s.tasks.filter((task) => task.objectiveId === objective.id).length : 0,
  )
  const statusFollowsTasks = Boolean(objective) && linkedTasks > 0

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<ObjectiveStatus>('todo')
  const [dueDate, setDueDate] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (objective) {
      setTitle(objective.title)
      setDescription(objective.description)
      setStatus(objective.status)
      setDueDate(objective.dueDate)
    } else {
      setTitle('')
      setDescription('')
      setStatus('todo')
      setDueDate(format(addDays(new Date(), 21), 'yyyy-MM-dd'))
    }
  }, [open, objective])

  const submit = () => {
    if (!title.trim()) {
      setError('Give the objective a title.')
      return
    }
    const payload = {
      projectId,
      title: title.trim(),
      description: description.trim(),
      status,
      dueDate,
    }
    if (objective) {
      updateObjective(objective.id, payload)
    } else {
      addObjective(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={objective ? 'Edit objective' : 'New objective'}
      description="Objectives are the outcomes. Tasks beneath them are how you get there."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="objective-form">
            {objective ? 'Save changes' : 'Add objective'}
          </Button>
        </>
      }
    >
      <form
        id="objective-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div>
          <label className="label" htmlFor="objective-title">
            Title
          </label>
          <input
            id="objective-title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Ship the public beta"
            autoFocus
          />
        </div>
        <div>
          <label className="label" htmlFor="objective-desc">
            Description
          </label>
          <textarea
            id="objective-desc"
            className="textarea"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What does done look like?"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="objective-status">
              Status
            </label>
            <select
              id="objective-status"
              className="select disabled:cursor-not-allowed disabled:opacity-60"
              value={status}
              disabled={statusFollowsTasks}
              onChange={(e) => setStatus(e.target.value as ObjectiveStatus)}
            >
              {statuses.map((value) => (
                <option key={value} value={value}>
                  {objectiveStatusMeta[value].label}
                </option>
              ))}
            </select>
            {statusFollowsTasks ? (
              <p className="mt-1.5 text-[11px] leading-relaxed text-subtle">
                Status follows the {linkedTasks} task{linkedTasks === 1 ? '' : 's'} under this objective.
              </p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="objective-due">
              Due date
            </label>
            <input
              id="objective-due"
              type="date"
              className="input"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>
        </div>
        {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}
      </form>
    </Modal>
  )
}

import { useEffect, useState } from 'react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { useStore } from '@/store/useStore'
import { todayISO } from '@/lib/utils'
import type { Reflection } from '@/types'

interface ReflectionFormModalProps {
  open: boolean
  onClose: () => void
  reflection?: Reflection
}

export function ReflectionFormModal({
  open,
  onClose,
  reflection,
}: ReflectionFormModalProps) {
  const reflections = useStore((s) => s.reflections)
  const upsertReflection = useStore((s) => s.upsertReflection)
  const deleteReflection = useStore((s) => s.deleteReflection)

  const [date, setDate] = useState(todayISO())
  const [achievements, setAchievements] = useState('')
  const [failures, setFailures] = useState('')
  const [missing, setMissing] = useState('')
  const [momentum, setMomentum] = useState(3)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setError('')
    if (reflection) {
      setDate(reflection.date)
      setAchievements(reflection.achievements)
      setFailures(reflection.failures)
      setMissing(reflection.missing)
      setMomentum(reflection.momentum)
    } else {
      setDate(todayISO())
      setAchievements('')
      setFailures('')
      setMissing('')
      setMomentum(3)
    }
  }, [open, reflection])

  const submit = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Choose a date.')
      return
    }
    const clash = reflections.find((item) => item.date === date && item.id !== reflection?.id)
    if (clash) {
      setError('That day already has a reflection. Open it instead of creating another.')
      return
    }
    if (reflection && reflection.date !== date) {
      deleteReflection(reflection.id)
    }
    upsertReflection(date, { achievements, failures, missing, momentum })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={reflection ? 'Edit reflection' : 'New reflection'}
      description="Close the loop on a day. Be honest — this is your own signal."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" type="submit" form="reflection-form">
            {reflection ? 'Save changes' : 'Save reflection'}
          </Button>
        </>
      }
    >
      <form
        id="reflection-form"
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="reflection-date">
              Date
            </label>
            <input
              id="reflection-date"
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="label mb-0" htmlFor="reflection-momentum-input">
                Momentum
              </label>
              <span className="text-xs font-semibold text-content">{momentum}/5</span>
            </div>
            <input
              id="reflection-momentum-input"
              type="range"
              min={1}
              max={5}
              step={1}
              value={momentum}
              onChange={(e) => setMomentum(Number(e.target.value))}
              className="mt-3 w-full"
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="reflection-achievements-input">
            Achievements
          </label>
          <textarea
            id="reflection-achievements-input"
            className="textarea"
            rows={3}
            value={achievements}
            onChange={(e) => setAchievements(e.target.value)}
            placeholder="What did you achieve today?"
            autoFocus
          />
        </div>
        <div>
          <label className="label" htmlFor="reflection-failures-input">
            Failures
          </label>
          <textarea
            id="reflection-failures-input"
            className="textarea"
            rows={3}
            value={failures}
            onChange={(e) => setFailures(e.target.value)}
            placeholder="What failed or slipped?"
          />
        </div>
        <div>
          <label className="label" htmlFor="reflection-missing-input">
            Missing
          </label>
          <textarea
            id="reflection-missing-input"
            className="textarea"
            rows={3}
            value={missing}
            onChange={(e) => setMissing(e.target.value)}
            placeholder="What was missing and needs follow-up?"
          />
        </div>
        {error ? <p className="text-xs font-medium text-rose-500">{error}</p> : null}
      </form>
    </Modal>
  )
}

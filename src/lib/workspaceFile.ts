import { useStore } from '@/store/useStore'
import { latestSnapshotFile } from 'virtual:latest-snapshot'

const APPLIED_KEY = 'orbit-tracker-snapshot-at'

function workspaceUrl() {
  const base = import.meta.env.BASE_URL || './'
  const root = base.endsWith('/') ? base : `${base}/`
  const file = latestSnapshotFile ?? 'workspace.json'
  return `${root}data/${file}`
}

function whenHydrated() {
  if (useStore.persist.hasHydrated()) return Promise.resolve()
  return new Promise<void>((resolve) => {
    const unsubscribe = useStore.persist.onFinishHydration(() => {
      unsubscribe()
      resolve()
    })
  })
}

export async function applyCommittedWorkspace(isCancelled: () => boolean) {
  await whenHydrated()
  if (isCancelled()) return false

  let response: Response
  try {
    response = await fetch(workspaceUrl(), { cache: 'no-store' })
  } catch {
    return false
  }
  if (!response.ok) return false

  let parsed: unknown
  try {
    parsed = await response.json()
  } catch {
    return false
  }
  if (!parsed || typeof parsed !== 'object') return false

  const record = parsed as Record<string, unknown>
  const exportedAt = typeof record.exportedAt === 'string' ? record.exportedAt : ''
  const rawState = 'state' in record ? record.state : parsed
  if (!exportedAt || !rawState || typeof rawState !== 'object') return false

  const applied = localStorage.getItem(APPLIED_KEY) ?? ''
  if (exportedAt <= applied) return false
  if (isCancelled()) return false

  useStore.getState().importState(rawState as never)
  localStorage.setItem(APPLIED_KEY, exportedAt)
  return true
}

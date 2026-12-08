import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { Dashboard } from '@/pages/Dashboard'
import { Projects } from '@/pages/Projects'
import { ProjectDetail } from '@/pages/ProjectDetail'
import { DailyLog } from '@/pages/DailyLog'
import { Reflections } from '@/pages/Reflections'
import { Settings } from '@/pages/Settings'
import { useUIStore } from '@/store/useUIStore'
import { applyCommittedWorkspace } from '@/lib/workspaceFile'

export default function App() {
  const theme = useUIStore((s) => s.theme)

  useEffect(() => {
    let cancelled = false
    void applyCommittedWorkspace(() => cancelled)
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#080b13' : '#f4f6fb')
    }
  }, [theme])

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="log" element={<DailyLog />} />
        <Route path="reflections" element={<Reflections />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

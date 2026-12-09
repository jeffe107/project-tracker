import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

const DATA_DIR = path.resolve(__dirname, './public/data')
const SNAPSHOT_PATTERN = /^orbit-tracker-(\d{4}-\d{2}-\d{2})\.json$/

function findLatestSnapshot(): string | null {
  let entries: string[]
  try {
    entries = fs.readdirSync(DATA_DIR)
  } catch {
    return null
  }

  const dated = entries
    .map((name) => {
      const match = name.match(SNAPSHOT_PATTERN)
      if (!match) return null
      let mtime = 0
      try {
        mtime = fs.statSync(path.join(DATA_DIR, name)).mtimeMs
      } catch {
        // Ignore files that disappear between readdir and stat.
      }
      return { name, date: match[1], mtime }
    })
    .filter(
      (entry): entry is { name: string; date: string; mtime: number } =>
        entry !== null,
    )
    .sort((a, b) => b.date.localeCompare(a.date) || b.mtime - a.mtime)

  return dated[0]?.name ?? null
}

// Exposes the newest public/data/orbit-tracker-yyyy-mm-dd.json to the app as a
// build-time constant, so the browser does not need directory listing.
function latestSnapshotPlugin(): Plugin {
  const virtualId = 'virtual:latest-snapshot'
  const resolvedId = `\0${virtualId}`

  return {
    name: 'latest-snapshot',
    resolveId(id) {
      if (id === virtualId) return resolvedId
    },
    load(id) {
      if (id !== resolvedId) return
      return `export const latestSnapshotFile = ${JSON.stringify(findLatestSnapshot())}`
    },
    configureServer(server) {
      server.watcher.add(DATA_DIR)
      const refresh = (file: string) => {
        if (path.dirname(path.resolve(file)) !== DATA_DIR) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) server.moduleGraph.invalidateModule(mod)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

// Relative base keeps the build portable for GitHub Pages
// (works for both project sites and user/org sites).
export default defineConfig({
  base: './',
  plugins: [react(), latestSnapshotPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          charts: ['recharts'],
        },
      },
    },
  },
})

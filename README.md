# Orbit — Project Tracker

A modern, single-page dashboard for tracking the projects you are involved in. Define
projects, objectives, tasks and daily activities, then let Orbit turn the day-to-day
work into honest, quantitative progress.

Built to live on **GitHub Pages**: no backend, no accounts, no tracking. Your data is
stored locally in the browser and can be exported to a JSON snapshot you can commit to
the repository.

## Features

- **Dashboard** — active projects, task completion, weekly hours, logging streak,
  planned-vs-completed effort chart, activity mix, today's plan, deadlines, priority
  tasks and weighted project progress.
- **Projects** — searchable, filterable portfolio. Each project has a status, accent
  color, start/target dates, objectives and tasks. Progress is weighted by estimated
  effort.
- **Objectives & tasks** — break goals into estimable tasks with status, priority and
  effort. Task changes keep the parent objective status in sync automatically.
- **Daily Log** — pick any date, plan activities, log actual hours and mark each one
  as done / partial / missed. Includes an end-of-day reflection editor.
- **Reflections** — a searchable journal of achievements, failures, missing pieces and
  a 1–5 momentum score.
- **Settings** — theme switcher, JSON backup/restore, CSV export, demo reset and a
  clear-data action.
- **Dynamic by design** — add as many projects, objectives, tasks and activities as you
  need; nothing is hard-coded.

## Tech stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3 (custom design tokens, dark & light themes)
- Zustand (state + `localStorage` persistence)
- Recharts (charts)
- React Router (hash routing, GitHub Pages friendly)
- date-fns and lucide-react

## Getting started

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build into dist/
npm run preview    # preview the production build
```

## Deploying to GitHub Pages

1. Create a repository and push this project to the `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to
   **GitHub Actions**.
3. Every push to `main` triggers `.github/workflows/deploy.yml`, which builds the app
   and publishes `dist/`.

The Vite `base` is set to `./` and the app uses a `HashRouter`, so it works from a
project page (`https://<user>.github.io/<repo>/`) without extra configuration.

## How data is stored

Day-to-day edits are saved in this browser under the `orbit-tracker-data` key.
The copy that survives a new browser, a cleared cache, or a GitHub Pages deploy
is `public/data/workspace.json`.

1. In **Settings**, export the JSON snapshot. It is named
   `orbit-tracker-yyyy-mm-dd.json`.
2. Drop it into `public/data/` alongside the previous snapshots.
3. Commit and push. At build time Orbit picks the newest dated file in that
   folder and loads it on startup when its `exportedAt` time is newer than the
   snapshot already applied in the browser.

You can keep every dated snapshot in the folder; older files are ignored.
`public/data/workspace.json` is still used as a fallback when no dated snapshot
exists. Files outside `public/data/` are not published and are not read by the
app.

## Project structure

```
src/
  components/
    activities/    Activity form
    charts/        Recharts wrappers
    layout/        App shell, sidebar, topbar, page header
    projects/      Project / objective / task forms
    reflections/   Reflection form
    ui/            Buttons, cards, modals, badges, progress, etc.
  lib/
    metrics.ts     Derived measurements (progress, streaks, series…)
    seed.ts        Demo workspace used on first run
    utils.ts       Helpers, status metadata, formatting
  pages/           Dashboard, Projects, ProjectDetail, DailyLog, Reflections, Settings
  store/           Zustand stores (data + UI/theme)
  types.ts         Domain models
```

## Daily workflow

1. **Morning** — open **Daily Log**, add the activities you intend to do with a
   planned effort.
2. **During the day** — update actual hours as you go.
3. **End of day** — mark each activity done / partial / missed and write a short
   reflection (achievements, failures, missing).
4. **Weekly** — review the dashboard trend and rebalance priorities.

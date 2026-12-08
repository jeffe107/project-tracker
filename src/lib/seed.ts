import { addDays, format } from 'date-fns'
import { deriveObjectiveStatuses } from '@/lib/metrics'
import type {
  Activity,
  ActivityStatus,
  AppState,
  Objective,
  Project,
  Reflection,
  Task,
} from '@/types'

const iso = (offset: number, base = new Date()) =>
  format(addDays(base, offset), 'yyyy-MM-dd')

const stamp = (offset: number, base = new Date()) =>
  addDays(base, offset).toISOString()

export function createSeedState(): AppState {
  const projects: Project[] = [
    {
      id: 'p_aurora',
      name: 'Aurora Platform',
      description:
        'A SaaS analytics workspace. Focus this quarter is a clean public beta with billing and a solid onboarding funnel.',
      color: '#3b66f6',
      status: 'active',
      startDate: iso(-42),
      targetDate: iso(52),
      createdAt: stamp(-42),
    },
    {
      id: 'p_fieldnotes',
      name: 'Field Notes',
      description:
        'Mobile companion app for researchers to capture observations offline and sync them when back online.',
      color: '#8b5cf6',
      status: 'active',
      startDate: iso(-26),
      targetDate: iso(38),
      createdAt: stamp(-26),
    },
    {
      id: 'p_portfolio',
      name: 'Portfolio Refresh',
      description:
        'Rebuild the personal site with new case studies, sharper copy and a faster, lighter front end.',
      color: '#06b6d4',
      status: 'paused',
      startDate: iso(-71),
      targetDate: iso(16),
      createdAt: stamp(-71),
    },
  ]

  const objectives: Objective[] = [
    {
      id: 'o_beta',
      projectId: 'p_aurora',
      title: 'Ship the public beta',
      description: 'Onboarding, billing and a public landing page ready for sign-ups.',
      status: 'in_progress',
      dueDate: iso(16),
      createdAt: stamp(-38),
    },
    {
      id: 'o_activation',
      projectId: 'p_aurora',
      title: 'Lift activation to 40%',
      description: 'Instrument the funnel and remove friction from first-run experience.',
      status: 'in_progress',
      dueDate: iso(41),
      createdAt: stamp(-30),
    },
    {
      id: 'o_infra',
      projectId: 'p_aurora',
      title: 'Harden the infrastructure',
      description: 'Reliable CI, observability and backup strategy before launch.',
      status: 'in_progress',
      dueDate: iso(50),
      createdAt: stamp(-20),
    },
    {
      id: 'o_designsystem',
      projectId: 'p_fieldnotes',
      title: 'Design system v1',
      description: 'Tokens, typography and a reviewed component inventory.',
      status: 'done',
      dueDate: iso(-6),
      createdAt: stamp(-24),
    },
    {
      id: 'o_offline',
      projectId: 'p_fieldnotes',
      title: 'Offline-first capture',
      description: 'Local cache, conflict resolution and background sync.',
      status: 'in_progress',
      dueDate: iso(21),
      createdAt: stamp(-18),
    },
    {
      id: 'o_cases',
      projectId: 'p_portfolio',
      title: 'Publish three case studies',
      description: 'Copy, imagery and layout for the flagship projects.',
      status: 'in_progress',
      dueDate: iso(11),
      createdAt: stamp(-50),
    },
    {
      id: 'o_perf',
      projectId: 'p_portfolio',
      title: 'Performance pass',
      description: 'Image optimisation and a green Lighthouse report.',
      status: 'todo',
      dueDate: iso(15),
      createdAt: stamp(-40),
    },
  ]

  const tasks: Task[] = [
    {
      id: 't_onboarding',
      projectId: 'p_aurora',
      objectiveId: 'o_beta',
      title: 'Build the onboarding flow',
      status: 'in_progress',
      priority: 'high',
      estimateHours: 10,
      createdAt: stamp(-20),
    },
    {
      id: 't_billing',
      projectId: 'p_aurora',
      objectiveId: 'o_beta',
      title: 'Integrate subscription billing',
      status: 'todo',
      priority: 'high',
      estimateHours: 12,
      createdAt: stamp(-18),
    },
    {
      id: 't_landing',
      projectId: 'p_aurora',
      objectiveId: 'o_beta',
      title: 'Launch marketing landing page',
      status: 'done',
      priority: 'medium',
      estimateHours: 5,
      createdAt: stamp(-16),
    },
    {
      id: 't_events',
      projectId: 'p_aurora',
      objectiveId: 'o_activation',
      title: 'Instrument funnel events',
      status: 'in_progress',
      priority: 'medium',
      estimateHours: 6,
      createdAt: stamp(-14),
    },
    {
      id: 't_checklist',
      projectId: 'p_aurora',
      objectiveId: 'o_activation',
      title: 'Onboarding checklist nudges',
      status: 'todo',
      priority: 'medium',
      estimateHours: 5,
      createdAt: stamp(-12),
    },
    {
      id: 't_ci',
      projectId: 'p_aurora',
      objectiveId: 'o_infra',
      title: 'Set up CI pipeline',
      status: 'done',
      priority: 'high',
      estimateHours: 6,
      createdAt: stamp(-19),
    },
    {
      id: 't_monitoring',
      projectId: 'p_aurora',
      objectiveId: 'o_infra',
      title: 'Add error monitoring',
      status: 'todo',
      priority: 'medium',
      estimateHours: 3,
      createdAt: stamp(-10),
    },
    {
      id: 't_tokens',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_designsystem',
      title: 'Define color & spacing tokens',
      status: 'done',
      priority: 'medium',
      estimateHours: 4,
      createdAt: stamp(-23),
    },
    {
      id: 't_typography',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_designsystem',
      title: 'Typography scale',
      status: 'done',
      priority: 'low',
      estimateHours: 3,
      createdAt: stamp(-22),
    },
    {
      id: 't_audit',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_designsystem',
      title: 'Component audit',
      status: 'done',
      priority: 'medium',
      estimateHours: 5,
      createdAt: stamp(-21),
    },
    {
      id: 't_cache',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      title: 'Local cache layer',
      status: 'in_progress',
      priority: 'high',
      estimateHours: 10,
      createdAt: stamp(-12),
    },
    {
      id: 't_conflicts',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      title: 'Resolve sync conflicts',
      status: 'todo',
      priority: 'high',
      estimateHours: 14,
      createdAt: stamp(-9),
    },
    {
      id: 't_bg',
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      title: 'Background sync worker',
      status: 'todo',
      priority: 'medium',
      estimateHours: 8,
      createdAt: stamp(-8),
    },
    {
      id: 't_copy',
      projectId: 'p_portfolio',
      objectiveId: 'o_cases',
      title: 'Write copy for 3 case studies',
      status: 'in_progress',
      priority: 'medium',
      estimateHours: 6,
      createdAt: stamp(-30),
    },
    {
      id: 't_photo',
      projectId: 'p_portfolio',
      objectiveId: 'o_cases',
      title: 'Shoot project imagery',
      status: 'todo',
      priority: 'low',
      estimateHours: 4,
      createdAt: stamp(-25),
    },
    {
      id: 't_images',
      projectId: 'p_portfolio',
      objectiveId: 'o_perf',
      title: 'Optimise images',
      status: 'todo',
      priority: 'medium',
      estimateHours: 3,
      createdAt: stamp(-20),
    },
    {
      id: 't_lighthouse',
      projectId: 'p_portfolio',
      objectiveId: 'o_perf',
      title: 'Run Lighthouse audit',
      status: 'todo',
      priority: 'low',
      estimateHours: 2,
      createdAt: stamp(-19),
    },
  ]

  type Plan = {
    projectId: string
    objectiveId: string
    taskId: string
    title: string
    hours: number
  }

  const plans: Plan[] = [
    {
      projectId: 'p_aurora',
      objectiveId: 'o_beta',
      taskId: 't_onboarding',
      title: 'Polish onboarding steps',
      hours: 3,
    },
    {
      projectId: 'p_aurora',
      objectiveId: 'o_activation',
      taskId: 't_events',
      title: 'Wire funnel analytics events',
      hours: 2,
    },
    {
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      taskId: 't_cache',
      title: 'Persist local cache in SQLite',
      hours: 2.5,
    },
    {
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      taskId: 't_conflicts',
      title: 'Draft conflict resolution rules',
      hours: 2,
    },
    {
      projectId: 'p_aurora',
      objectiveId: 'o_beta',
      taskId: 't_billing',
      title: 'Spike the billing provider API',
      hours: 2,
    },
    {
      projectId: 'p_portfolio',
      objectiveId: 'o_cases',
      taskId: 't_copy',
      title: 'Edit case study copy',
      hours: 1.5,
    },
    {
      projectId: 'p_aurora',
      objectiveId: 'o_infra',
      taskId: 't_monitoring',
      title: 'Evaluate error monitoring tools',
      hours: 1.5,
    },
    {
      projectId: 'p_fieldnotes',
      objectiveId: 'o_offline',
      taskId: 't_bg',
      title: 'Prototype background sync',
      hours: 2.5,
    },
  ]

  const statusCycle: ActivityStatus[] = [
    'done',
    'done',
    'partial',
    'done',
    'missed',
    'done',
    'partial',
    'done',
  ]

  const activities: Activity[] = []
  for (let offset = -13; offset <= 0; offset += 1) {
    const date = iso(offset)
    const count = offset === 0 ? 4 : offset % 2 === 0 ? 3 : 2
    for (let i = 0; i < count; i += 1) {
      const plan = plans[(Math.abs(offset) * 2 + i) % plans.length]
      let status: ActivityStatus
      if (offset === 0) {
        status = i < 2 ? 'done' : i === 2 ? 'partial' : 'planned'
      } else {
        status = statusCycle[(Math.abs(offset) + i) % statusCycle.length]
      }
      const actual =
        status === 'done'
          ? plan.hours
          : status === 'partial'
            ? Math.round(plan.hours * 0.5 * 10) / 10
            : 0
      activities.push({
        id: `a_${Math.abs(offset)}_${i}`,
        date,
        projectId: plan.projectId,
        objectiveId: plan.objectiveId,
        taskId: plan.taskId,
        title: plan.title,
        plannedHours: plan.hours,
        actualHours: actual,
        status,
        notes:
          status === 'partial'
            ? 'Ran out of time before the edge cases were covered.'
            : status === 'missed'
              ? 'Blocked by an unexpected meeting.'
              : '',
        createdAt: stamp(offset),
      })
    }
  }

  const reflectionSeeds: Array<{
    offset: number
    achievements: string
    failures: string
    missing: string
    momentum: number
  }> = [
    {
      offset: -6,
      achievements:
        'Finished the CI pipeline and merged the analytics event schema.',
      failures: 'Lost focus late in the afternoon and left the onboarding copy unfinished.',
      missing: 'Did not review the design tokens PR.',
      momentum: 3,
    },
    {
      offset: -5,
      achievements: 'Shipped the landing page and cleaned up three open issues.',
      failures: 'Billing spike slipped past the planned time box.',
      missing: 'No time for documentation.',
      momentum: 4,
    },
    {
      offset: -4,
      achievements: 'Solid deep-work block on the local cache layer.',
      failures: 'Conflict resolution rules are still fuzzy.',
      missing: 'Skipped the daily sync with the team.',
      momentum: 4,
    },
    {
      offset: -3,
      achievements: 'Reviewed the component audit and closed the design system objective.',
      failures: 'Too much context switching between two projects.',
      missing: 'Case study imagery still not booked.',
      momentum: 3,
    },
    {
      offset: -2,
      achievements: 'Good progress on onboarding and funnel instrumentation.',
      failures: 'A missed activity again — need smaller daily commitments.',
      missing: 'Did not update the project tracker before the evening.',
      momentum: 3,
    },
    {
      offset: -1,
      achievements: 'Finished the onboarding polish and drafted the weekly summary.',
      failures: 'Background sync prototype was only partially explored.',
      missing: 'No time to write tests for the new events.',
      momentum: 4,
    },
  ]

  const reflections: Reflection[] = reflectionSeeds.map((r, i) => ({
    id: `r_${i}`,
    date: iso(r.offset),
    achievements: r.achievements,
    failures: r.failures,
    missing: r.missing,
    momentum: r.momentum,
    createdAt: stamp(r.offset),
  }))


  return {
    projects,
    objectives: deriveObjectiveStatuses(objectives, tasks),
    tasks,
    activities,
    reflections,
  }
}

import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type Tone = 'brand' | 'emerald' | 'amber' | 'rose' | 'violet' | 'cyan'

const tones: Record<Tone, { icon: string; glow: string }> = {
  brand: {
    icon: 'bg-brand-500/10 text-brand-500 dark:text-brand-300',
    glow: 'from-brand-500/20',
  },
  emerald: {
    icon: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-300',
    glow: 'from-emerald-500/20',
  },
  amber: {
    icon: 'bg-amber-500/10 text-amber-500 dark:text-amber-300',
    glow: 'from-amber-500/20',
  },
  rose: {
    icon: 'bg-rose-500/10 text-rose-500 dark:text-rose-300',
    glow: 'from-rose-500/20',
  },
  violet: {
    icon: 'bg-violet-500/10 text-violet-500 dark:text-violet-300',
    glow: 'from-violet-500/20',
  },
  cyan: {
    icon: 'bg-cyan-500/10 text-cyan-500 dark:text-cyan-300',
    glow: 'from-cyan-500/20',
  },
}

interface StatCardProps {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon: ReactNode
  tone?: Tone
  className?: string
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'brand',
  className,
}: StatCardProps) {
  const style = tones[tone]
  return (
    <div
      className={cn(
        'card card-hover relative overflow-hidden p-5',
        className,
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-gradient-to-br to-transparent blur-2xl',
          style.glow,
        )}
      />
      <div className="relative flex items-start justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-subtle">
          {label}
        </p>
        <span
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl',
            style.icon,
          )}
        >
          {icon}
        </span>
      </div>
      <p className="relative mt-3 font-display text-3xl font-bold leading-none tracking-tight text-content">
        {value}
      </p>
      {hint ? (
        <div className="relative mt-2 text-xs text-muted">{hint}</div>
      ) : null}
    </div>
  )
}

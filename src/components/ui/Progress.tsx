import { cn } from '@/lib/utils'

interface ProgressBarProps {
  value: number
  color?: string
  className?: string
  size?: 'sm' | 'md'
}

export function ProgressBar({
  value,
  color = '#3b66f6',
  className,
  size = 'md',
}: ProgressBarProps) {
  const safe = Math.min(100, Math.max(0, value))
  return (
    <div
      className={cn(
        'w-full overflow-hidden rounded-full bg-elevated',
        size === 'sm' ? 'h-1.5' : 'h-2',
        className,
      )}
      role="progressbar"
      aria-valuenow={safe}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-700 ease-out"
        style={{
          width: `${safe}%`,
          backgroundColor: color,
          boxShadow: `0 0 12px -2px ${color}80`,
        }}
      />
    </div>
  )
}

interface ProgressRingProps {
  value: number
  size?: number
  stroke?: number
  color?: string
  label?: string
  sublabel?: string
}

export function ProgressRing({
  value,
  size = 120,
  stroke = 10,
  color = '#3b66f6',
  label,
  sublabel,
}: ProgressRingProps) {
  const safe = Math.min(100, Math.max(0, value))
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (safe / 100) * circumference

  return (
    <div
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(var(--line))"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-2xl font-bold leading-none text-content">
          {label ?? `${safe}%`}
        </span>
        {sublabel ? (
          <span className="mt-1 text-[10px] font-medium uppercase tracking-wider text-subtle">
            {sublabel}
          </span>
        ) : null}
      </div>
    </div>
  )
}

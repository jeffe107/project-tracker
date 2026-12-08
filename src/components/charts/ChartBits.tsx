interface TooltipEntry {
  name?: string
  value?: number | string
  color?: string
  dataKey?: string | number
}

interface ChartTooltipProps {
  active?: boolean
  payload?: TooltipEntry[]
  label?: string | number
  suffix?: string
}

export function ChartTooltip({
  active,
  payload,
  label,
  suffix = '',
}: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) return null
  return (
    <div className="rounded-xl border border-line bg-surface px-3.5 py-3 shadow-xl">
      {label !== undefined ? (
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-subtle">
          {label}
        </p>
      ) : null}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-1.5 text-muted">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-content">
              {entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

export const CHART_COLORS = {
  brand: '#3b66f6',
  violet: '#8b5cf6',
  emerald: '#10b981',
  amber: '#f59e0b',
  rose: '#f43f5e',
  cyan: '#06b6d4',
  subtle: '#8591a9',
  grid: 'rgba(148,163,184,0.16)',
}

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { ChartTooltip } from './ChartBits'

export interface DonutDatum {
  name: string
  value: number
  color: string
}

export function StatusDonut({
  data,
  centerLabel,
  centerValue,
}: {
  data: DonutDatum[]
  centerLabel: string
  centerValue: number
}) {
  const filtered = data.filter((d) => d.value > 0)
  return (
    <div className="relative h-[200px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Tooltip content={<ChartTooltip />} />
          <Pie
            data={filtered.length ? filtered : [{ name: 'No data', value: 1, color: '#d5d9e2' }]}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={86}
            paddingAngle={3}
            cornerRadius={6}
            stroke="none"
          >
            {(filtered.length ? filtered : [{ name: 'No data', value: 1, color: '#d5d9e2' }]).map(
              (entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ),
            )}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold leading-none text-content">
          {centerValue}
        </span>
        <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-subtle">
          {centerLabel}
        </span>
      </div>
    </div>
  )
}

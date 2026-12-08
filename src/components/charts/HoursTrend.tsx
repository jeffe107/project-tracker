import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DaySeriesPoint } from '@/lib/metrics'
import { ChartTooltip, CHART_COLORS } from './ChartBits'

export function HoursTrend({ data }: { data: DaySeriesPoint[] }) {
  return (
    <div className="h-[248px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="plannedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.brand} stopOpacity={0.35} />
              <stop offset="100%" stopColor={CHART_COLORS.brand} stopOpacity={0} />
            </linearGradient>
            <linearGradient id="actualFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={CHART_COLORS.emerald} stopOpacity={0.32} />
              <stop offset="100%" stopColor={CHART_COLORS.emerald} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke={CHART_COLORS.grid}
            strokeDasharray="4 6"
          />
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: CHART_COLORS.subtle }}
            interval="preserveStartEnd"
            minTickGap={16}
          />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fontSize: 11, fill: CHART_COLORS.subtle }}
            tickFormatter={(value: number) => `${value}h`}
            width={44}
          />
          <Tooltip
            cursor={{ stroke: CHART_COLORS.brand, strokeDasharray: '4 4', strokeOpacity: 0.4 }}
            content={<ChartTooltip suffix="h" />}
          />
          <Area
            type="monotone"
            dataKey="planned"
            name="Planned"
            stroke={CHART_COLORS.brand}
            strokeWidth={2.4}
            fill="url(#plannedFill)"
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="actual"
            name="Completed"
            stroke={CHART_COLORS.emerald}
            strokeWidth={2.4}
            fill="url(#actualFill)"
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

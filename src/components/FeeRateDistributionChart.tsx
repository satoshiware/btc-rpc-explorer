import { useMemo } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  buildFeeRateBlockChartData,
  type FeeRateBarDatum,
} from './feeRateBlockChartData'

function barGradientFill(index: number, total: number) {
  const h = (index / Math.max(1, total - 1)) * 285
  return `hsl(${h}, 78%, 52%)`
}

function tickFmt(v: number) {
  return v.toFixed(4)
}

export default function FeeRateDistributionChart() {
  const data = useMemo(() => buildFeeRateBlockChartData(), [])

  return (
    <div className="w-full min-w-0 rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-3 md:p-4">
      <div className="h-[min(360px,55vh)] w-full min-h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: 4, bottom: 28 }}
            barCategoryGap="12%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(100, 116, 139, 0.35)"
              vertical
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 9, fill: 'var(--muted)' }}
              tickLine={{ stroke: 'rgba(100, 116, 139, 0.4)' }}
              axisLine={{ stroke: 'rgba(100, 116, 139, 0.45)' }}
              interval={0}
              height={36}
              label={{
                value: 'Fee Rate (sat/vB)',
                position: 'insideBottom',
                offset: -4,
                fontSize: 11,
                fill: 'var(--text-h)',
              }}
            />
            <YAxis
              scale="log"
              domain={[0.0001, 1.2]}
              ticks={[0.0001, 0.001, 0.01, 0.1, 1]}
              tickFormatter={tickFmt}
              tick={{ fontSize: 10, fill: 'var(--muted)' }}
              tickLine={{ stroke: 'rgba(100, 116, 139, 0.4)' }}
              axisLine={{ stroke: 'rgba(100, 116, 139, 0.45)' }}
              width={56}
              label={{
                value: 'Block Count',
                angle: -90,
                position: 'insideLeft',
                offset: 4,
                fontSize: 11,
                fill: 'var(--text-h)',
              }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.[0]) {
                  return null
                }
                const row = payload[0].payload as FeeRateBarDatum
                if (row.gap) {
                  return null
                }
                return (
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text)] shadow-md">
                    <div className="font-semibold text-[var(--text-h)]">
                      Fee {label} sat/vB
                    </div>
                    <div className="mt-1 tabular-nums">
                      Block count: {row.blocks.toFixed(4)}
                    </div>
                  </div>
                )
              }}
            />
            <Bar dataKey="blocks" radius={[2, 2, 0, 0]} maxBarSize={28} isAnimationActive={false}>
              {data.map((entry, index) => (
                <Cell
                  key={entry.label}
                  fill={barGradientFill(index, data.length)}
                  fillOpacity={entry.gap ? 0 : 1}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

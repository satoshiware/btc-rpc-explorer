import { useMemo } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Card, { cardSectionTitleClassName } from './Card'

type ChartPoint = { block: number; value: number }

function linRange(
  from: number,
  to: number,
  steps: number,
  base: number,
  noise = 0.008,
): ChartPoint[] {
  const out: ChartPoint[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const block = Math.round(from + (to - from) * t)
    const value =
      base +
      noise * base * Math.sin(i * 0.7) +
      noise * base * 0.35 * Math.sin(i * 1.31 + from * 1e-6)
    out.push({ block, value })
  }
  return out
}

function withSpike(
  from: number,
  to: number,
  steps: number,
  base: number,
  spikeBlock: number,
  spikePeak: number,
  spikeWidth: number,
): ChartPoint[] {
  const out: ChartPoint[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const block = Math.round(from + (to - from) * t)
    const dist = Math.abs(block - spikeBlock)
    const bump =
      spikePeak *
      Math.exp(-(dist * dist) / (2 * spikeWidth * spikeWidth))
    const value = base + bump + base * 0.01 * Math.sin(i * 0.05)
    out.push({ block, value })
  }
  return out
}

/** Tx/sec — mostly flat near zero with occasional sharp spikes toward 1.0 */
function rateLast24h(): ChartPoint[] {
  const out: ChartPoint[] = []
  const n = 52
  for (let i = 0; i <= n; i++) {
    const block = Math.round(827_170 + ((827_310 - 827_170) * i) / n)
    let value = 0.06 + 0.04 * Math.sin(i * 0.35)
    if (i % 17 === 4) {
      value = 0.95 + 0.05 * Math.sin(i)
    }
    if (i % 23 === 11) {
      value = 1.0
    }
    if (i % 31 !== 4 && i % 23 !== 11 && value < 0.35) {
      value *= 0.25
    }
    out.push({ block, value: Math.min(1, Math.max(0, value)) })
  }
  return out
}

/** Jagged tx/sec fluctuations */
function rateVolatile(
  from: number,
  to: number,
  steps: number,
  lo: number,
  hi: number,
  seed: number,
): ChartPoint[] {
  const out: ChartPoint[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const block = Math.round(from + (to - from) * t)
    const wobble =
      0.5 +
      0.5 * Math.sin(i * 1.73 + seed) * Math.sin(i * 0.41 + seed * 0.7)
    const wobble2 = 0.5 + 0.5 * Math.cos(i * 2.1 + seed * 0.3)
    const value = lo + (hi - lo) * (0.35 * wobble + 0.65 * wobble2)
    out.push({ block, value })
  }
  return out
}

/** Macro dip then peak ~794,500 */
function rateLast365d(): ChartPoint[] {
  const out: ChartPoint[] = []
  const steps = 110
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const block = Math.round(774_500 + (827_000 - 774_500) * t)
    let value = 0.008
    if (block < 788_000) {
      value = 0.003 + 0.004 * (block - 774_500) / 13_500
    } else if (block < 794_000) {
      value = 0.011 - 0.006 * ((block - 788_000) / 6_000)
    } else if (block < 798_500) {
      const peak = Math.exp(-((block - 794_500) ** 2) / (2 * 900 ** 2))
      value = 0.005 + 0.011 * peak
    } else {
      value = 0.007 + 0.004 * Math.sin(i * 0.15) + 0.002 * Math.sin(i * 0.4)
    }
    out.push({ block, value: Math.max(0.002, Math.min(0.016, value)) })
  }
  return out
}

/** Large spike early in chain, then relatively stable rate */
function rateAllTime(): ChartPoint[] {
  const out: ChartPoint[] = []
  const steps = 160
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const block = Math.round(830_000 * t)
    let value: number
    if (block < 120_000) {
      const early = Math.exp(-block / 35_000)
      value = 0.038 + 0.018 * early
    } else {
      value =
        0.039 +
        0.008 * Math.sin(block / 95_000) +
        0.003 * Math.sin(block / 22_000)
    }
    out.push({ block, value })
  }
  return out
}

const LINE_STROKE = 'rgba(59, 130, 246, 0.95)'
const GRID_STROKE = 'rgba(100, 116, 139, 0.25)'
const AXIS_TICK = { fontSize: 9, fill: 'var(--muted)' }

function renderTxTooltip(
  active: boolean | undefined,
  payload: unknown,
  metricLabel: string,
) {
  const rows = payload as
    | { value?: unknown; payload?: unknown }[]
    | undefined
  if (!active || !rows?.[0]) {
    return null
  }
  const p = rows[0].payload as ChartPoint | undefined
  const raw = rows[0].value
  const v =
    typeof raw === 'number'
      ? raw
      : typeof raw === 'string'
        ? Number.parseFloat(raw)
        : Array.isArray(raw) && typeof raw[0] === 'number'
          ? raw[0]
          : Number.NaN
  const n = v
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text)] shadow-md">
      <div className="font-semibold text-[var(--text-h)]">
        Block {p?.block != null ? p.block.toLocaleString('en-US') : '—'}
      </div>
      <div className="mt-1 tabular-nums">
        {metricLabel}:{' '}
        {Number.isFinite(n)
          ? n.toLocaleString('en-US', {
              maximumFractionDigits: n >= 100 ? 0 : 4,
            })
          : '—'}
      </div>
    </div>
  )
}

type PanelProps = {
  title: string
  resolution: string
  data: ChartPoint[]
  height: number
  xAngle?: number
  yDomain?: [number, number] | ['auto', 'auto']
  yTickCount?: number
  tooltipLabel: string
  showDots?: boolean
}

function TxLinePanel({
  title,
  resolution,
  data,
  height,
  xAngle = -45,
  yDomain,
  yTickCount,
  tooltipLabel,
  showDots = false,
}: PanelProps) {
  return (
    <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--link)]">
        {title}{' '}
        <span className="font-normal text-[var(--muted)]">({resolution})</span>
      </h3>
      <div style={{ height }} className="w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 6, right: 8, left: 4, bottom: xAngle ? 28 : 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} />
            <XAxis
              dataKey="block"
              type="number"
              domain={['dataMin', 'dataMax']}
              tick={AXIS_TICK}
              tickFormatter={(v) =>
                typeof v === 'number' ? v.toLocaleString('en-US') : String(v)
              }
              angle={xAngle}
              textAnchor="end"
              height={xAngle ? 50 : 30}
              stroke="rgba(100, 116, 139, 0.35)"
            />
            <YAxis
              domain={yDomain ?? ['auto', 'auto']}
              tick={AXIS_TICK}
              width={44}
              tickCount={yTickCount}
              stroke="rgba(100, 116, 139, 0.35)"
            />
            <Tooltip
              content={({ active, payload }) =>
                renderTxTooltip(active, payload, tooltipLabel)
              }
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke={LINE_STROKE}
              strokeWidth={2}
              dot={
                showDots
                  ? { r: 2.5, fill: LINE_STROKE, strokeWidth: 0 }
                  : false
              }
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

function useMockCountSeries() {
  return useMemo(() => {
    const last24h = linRange(827_170, 827_310, 48, 1, 0.02)
    const last7d = linRange(826_300, 827_400, 56, 5, 0.015)
    const last30d = linRange(822_500, 827_500, 64, 17, 0.012)
    const last365d = withSpike(
      774_500,
      827_000,
      120,
      210,
      780_000,
      135,
      4_500,
    )
    const allTime = withSpike(0, 830_000, 180, 9_100, 818_000, 3_600, 12_000)
    return { last24h, last7d, last30d, last365d, allTime }
  }, [])
}

function useMockRateSeries() {
  return useMemo(() => {
    return {
      last24h: rateLast24h(),
      last7d: rateVolatile(826_300, 827_400, 72, 0.004, 0.024, 1),
      last30d: rateVolatile(822_500, 827_500, 80, 0.0045, 0.0175, 2),
      last365d: rateLast365d(),
      allTime: rateAllTime(),
    }
  }, [])
}

export default function TransactionStats() {
  const counts = useMockCountSeries()
  const rates = useMockRateSeries()

  return (
    <div className="space-y-4">
      <Card title="Transaction Stats" titleClassName={cardSectionTitleClassName}>
        <p className="mb-6 text-base font-medium text-[var(--text-h)]">
          Transaction Counts
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TxLinePanel
            title="Last ~24 Hrs"
            resolution="2 min/pt"
            data={counts.last24h}
            height={220}
            xAngle={-45}
            yDomain={[0.92, 1.08]}
            yTickCount={5}
            tooltipLabel="Count"
          />
          <TxLinePanel
            title="Last ~7 Days"
            resolution="9.4 min/pt"
            data={counts.last7d}
            height={220}
            xAngle={-45}
            yDomain={[4.7, 5.3]}
            yTickCount={5}
            tooltipLabel="Count"
          />
          <TxLinePanel
            title="Last ~30 Days"
            resolution="0.6 hr/pt"
            data={counts.last30d}
            height={220}
            xAngle={-45}
            yDomain={[15.5, 18.5]}
            yTickCount={5}
            tooltipLabel="Count"
          />
          <TxLinePanel
            title="Last ~365 Days"
            resolution="0.3 day/pt"
            data={counts.last365d}
            height={240}
            xAngle={-45}
            yDomain={[180, 360]}
            yTickCount={6}
            tooltipLabel="Count"
          />
        </div>

        <div className="mt-4">
          <TxLinePanel
            title="All Time"
            resolution="4.6 day/pt"
            data={counts.allTime}
            height={280}
            xAngle={0}
            yDomain={[8_800, 13_200]}
            yTickCount={6}
            tooltipLabel="Count"
          />
        </div>

        <div className="mt-10 border-t border-[var(--net-separator)] pt-8">
          <p className="mb-6 text-base font-medium text-[var(--text-h)]">
            Transaction Rates (tx/sec)
          </p>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TxLinePanel
              title="Last ~24 Hrs"
              resolution="2 min/pt"
              data={rates.last24h}
              height={220}
              xAngle={-45}
              yDomain={[0, 1]}
              yTickCount={5}
              tooltipLabel="tx/sec"
              showDots
            />
            <TxLinePanel
              title="Last ~7 Days"
              resolution="9.4 min/pt"
              data={rates.last7d}
              height={220}
              xAngle={-45}
              yDomain={[0.004, 0.024]}
              yTickCount={5}
              tooltipLabel="tx/sec"
              showDots
            />
            <TxLinePanel
              title="Last ~30 Days"
              resolution="0.6 hr/pt"
              data={rates.last30d}
              height={220}
              xAngle={-45}
              yDomain={[0.004, 0.018]}
              yTickCount={5}
              tooltipLabel="tx/sec"
              showDots
            />
            <TxLinePanel
              title="Last ~365 Days"
              resolution="0.3 day/pt"
              data={rates.last365d}
              height={240}
              xAngle={-45}
              yDomain={[0.002, 0.016]}
              yTickCount={6}
              tooltipLabel="tx/sec"
              showDots
            />
          </div>

          <div className="mt-4">
            <TxLinePanel
              title="All Time"
              resolution="4.6 day/pt"
              data={rates.allTime}
              height={280}
              xAngle={0}
              yDomain={[0.035, 0.055]}
              yTickCount={6}
              tooltipLabel="tx/sec"
              showDots
            />
          </div>
        </div>
      </Card>
    </div>
  )
}

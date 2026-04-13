import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import Card, { cardSectionTitleClassName } from './Card'

const TIME_RANGES = [
  { id: 'all' as const, label: 'All Time' },
  { id: '8y' as const, label: '8 yr' },
  { id: '4y' as const, label: '4 yr' },
  { id: '2y' as const, label: '2 yr' },
  { id: '1y' as const, label: '1 yr' },
]

type RangeId = (typeof TIME_RANGES)[number]['id']

function buildSeries() {
  const difficulty: { block: number; difficulty: number; deltaPct: number }[] = []
  for (let x = 0; x <= 600; x += 2) {
    const t = x / 600
    const base = Math.max(1, Math.pow(10, t * 6.8) * (0.85 + 0.15 * Math.sin(x / 40)))
    const difficultyVal = Math.min(9_500_000, base * (1 + 0.08 * Math.sin(x / 25)))
    const deltaPct = Math.min(
      100,
      Math.max(
        0,
        45 +
          55 * Math.abs(Math.sin(x / 18)) +
          (x % 97 === 0 ? 35 : 0) -
          (x % 113 === 0 ? 20 : 0),
      ),
    )
    difficulty.push({ block: x, difficulty: difficultyVal, deltaPct })
  }
  return difficulty
}

const FULL_SERIES = buildSeries()

const BLOCKS_PER_EPOCH = 2016
/** Mock anchor: epoch 574 starts at block 1,157,184 (574 × 2016). */
const ANCHOR_EPOCH = 574
const ANCHOR_START_UTC = Date.UTC(2026, 3, 6)

type EpochRow = {
  epoch: number
  startBlock: number
  startDateUtc: string
  difficulty: number
  deltaPct: number
}

function buildMockEpochRows(): EpochRow[] {
  const rows: EpochRow[] = []
  for (let e = ANCHOR_EPOCH; e >= 520; e -= 1) {
    const startBlock = e * BLOCKS_PER_EPOCH
    const stepsBack = ANCHOR_EPOCH - e
    const t = new Date(ANCHOR_START_UTC)
    t.setUTCDate(t.getUTCDate() - stepsBack * 14)
    const startDateUtc = t.toISOString().slice(0, 10)
    const wave = 0.92 + 0.08 * Math.sin(e / 7) + (e % 11) * 0.002
    const difficulty = Math.round(8_200_000 * wave + (e % 23) * 1_200)
    const prevWave =
      0.92 + 0.08 * Math.sin((e - 1) / 7) + ((e - 1) % 11) * 0.002
    const prevD = Math.round(8_200_000 * prevWave + ((e - 1) % 23) * 1_200)
    const rawDelta = ((difficulty - prevD) / prevD) * 100
    const deltaPct = Math.max(-25, Math.min(25, rawDelta + (e % 5) * 0.3))

    rows.push({
      epoch: e,
      startBlock,
      startDateUtc,
      difficulty,
      deltaPct,
    })
  }
  return rows
}

const MOCK_EPOCH_ROWS = buildMockEpochRows()

/** Approximate minimum start block to include for each time range (mock). */
const EPOCH_MIN_START_BLOCK: Record<RangeId, number> = {
  all: 0,
  '8y': 400_000,
  '4y': 650_000,
  '2y': 850_000,
  '1y': 1_050_000,
}

function filterEpochRowsByRange(rows: EpochRow[], range: RangeId): EpochRow[] {
  const min = EPOCH_MIN_START_BLOCK[range]
  return rows
    .filter((r) => r.startBlock >= min)
    .sort((a, b) => b.epoch - a.epoch)
}

function formatIntComma(n: number) {
  return Math.round(n).toLocaleString('en-US')
}

function sliceByRange(data: typeof FULL_SERIES, range: RangeId) {
  const cuts: Record<RangeId, number> = {
    all: 0,
    '8y': 80,
    '4y': 180,
    '2y': 320,
    '1y': 450,
  }
  const min = cuts[range]
  return data.filter((d) => d.block >= min)
}

function formatDifficultyTick(v: number) {
  if (!Number.isFinite(v) || v <= 0) {
    return ''
  }
  if (v < 1000) {
    return String(Math.round(v))
  }
  const exp = Math.floor(Math.log10(v))
  const mant = v / 10 ** exp
  const m = mant >= 9.5 ? Math.round(mant) : Math.round(mant * 10) / 10
  if (Math.abs(m - 1) < 0.05 || Math.abs(m - 3) < 0.05 || Math.abs(m - 7) < 0.05) {
    return `${m}e${exp}`
  }
  return v.toExponential(0).replace('+', '')
}

export default function DifficultyHistory() {
  const [tab, setTab] = useState<'details' | 'data'>('details')
  const [range, setRange] = useState<RangeId>('all')

  const chartData = useMemo(
    () => sliceByRange(FULL_SERIES, range),
    [range],
  )

  const tableRows = useMemo(
    () => filterEpochRowsByRange(MOCK_EPOCH_ROWS, range).slice(0, 24),
    [range],
  )

  return (
    <div className="space-y-4">
      <Card title="Difficulty History" titleClassName={cardSectionTitleClassName}>
        <div className="mb-4 flex items-end gap-2 border-b border-[var(--net-separator)]">
          <button
            type="button"
            onClick={() => setTab('details')}
            className={[
              'rounded-t-md px-3 py-1.5 text-xs font-semibold transition-colors',
              tab === 'details'
                ? 'border border-b-0 border-[var(--border)] bg-[var(--node-tab-active-bg)] text-[var(--node-tab-active-text)]'
                : 'text-[var(--link)] hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]',
            ].join(' ')}
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => setTab('data')}
            className={[
              'px-3 py-1.5 text-xs font-semibold transition-colors',
              tab === 'data'
                ? 'rounded-t-md border border-b-0 border-[var(--border)] bg-[var(--node-tab-active-bg)] text-[var(--node-tab-active-text)]'
                : 'text-[var(--link)] hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]',
            ].join(' ')}
          >
            Data
          </button>
        </div>

        {tab === 'data' ? (
          <div className="space-y-3">
            <div className="text-xs font-medium text-[var(--muted)]">
              Raw Data
            </div>
            <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
              <table className="min-w-full text-sm text-[var(--latest-table-text)]">
                <thead>
                  <tr className="bg-[var(--latest-table-head)]">
                    <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]">
                      Epoch
                    </th>
                    <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]">
                      Start Block
                    </th>
                    <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]">
                      Start Date (utc)
                    </th>
                    <th className="px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]">
                      Difficulty
                    </th>
                    <th className="px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]">
                      Difficulty Δ (%)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {tableRows.map((row) => (
                    <tr
                      key={row.epoch}
                      className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)]"
                    >
                      <td className="px-3 py-2.5 tabular-nums text-[var(--text)]">
                        {row.epoch}
                      </td>
                      <td className="px-3 py-2.5">
                        <Link
                          to={`/block/h/${row.startBlock}`}
                          className="font-mono text-[var(--link)] hover:underline"
                        >
                          {formatIntComma(row.startBlock)}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 tabular-nums text-[var(--text)]">
                        {row.startDateUtc}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums text-[var(--text)]">
                        {formatIntComma(row.difficulty)}
                      </td>
                      <td
                        className={[
                          'px-3 py-2.5 text-right tabular-nums font-medium',
                          row.deltaPct >= 0 ? 'text-emerald-400' : 'text-red-400',
                        ].join(' ')}
                      >
                        {row.deltaPct >= 0 ? '+' : ''}
                        {row.deltaPct.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap justify-center gap-2">
              {TIME_RANGES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRange(r.id)}
                  className={[
                    'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    range === r.id
                      ? 'bg-[var(--json-rpc-pill-active-bg)] text-[var(--json-rpc-pill-active-text)]'
                      : 'border border-[var(--border)] bg-[var(--card)] text-[var(--link)] hover:bg-[var(--accent-bg)]',
                  ].join(' ')}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-h)]">
                Difficulty History
              </h3>
              <div className="h-[280px] w-full min-w-0 md:h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(100, 116, 139, 0.25)"
                    />
                    <XAxis
                      dataKey="block"
                      type="number"
                      domain={['dataMin', 'dataMax']}
                      tick={{ fontSize: 10, fill: 'var(--muted)' }}
                      stroke="rgba(100, 116, 139, 0.35)"
                    />
                    <YAxis
                      scale="log"
                      domain={[1, 10_000_000]}
                      tickFormatter={formatDifficultyTick}
                      tick={{ fontSize: 9, fill: 'var(--muted)' }}
                      width={52}
                      stroke="rgba(100, 116, 139, 0.35)"
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.[0]) {
                          return null
                        }
                        const v = payload[0].value
                        const n =
                          typeof v === 'number' ? v : Number.parseFloat(String(v))
                        return (
                          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text)] shadow-md">
                            <div className="font-semibold text-[var(--text-h)]">
                              Block {label}
                            </div>
                            <div className="mt-1 tabular-nums">
                              Difficulty:{' '}
                              {Number.isFinite(n) ? n.toExponential(4) : '—'}
                            </div>
                          </div>
                        )
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="difficulty"
                      stroke="rgba(56, 189, 248, 0.95)"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-h)]">
                Difficulty Δ (%, clamped to ±100%)
              </h3>
              <div className="h-[220px] w-full min-w-0 md:h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    margin={{ top: 8, right: 12, left: 4, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="rgba(100, 116, 139, 0.25)"
                    />
                    <XAxis
                      dataKey="block"
                      type="number"
                      domain={['dataMin', 'dataMax']}
                      tick={{ fontSize: 10, fill: 'var(--muted)' }}
                      stroke="rgba(100, 116, 139, 0.35)"
                    />
                    <YAxis
                      domain={[0, 100]}
                      ticks={[0, 20, 40, 60, 80, 100]}
                      tick={{ fontSize: 10, fill: 'var(--muted)' }}
                      width={40}
                      stroke="rgba(100, 116, 139, 0.35)"
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (!active || !payload?.[0]) {
                          return null
                        }
                        const v = payload[0].value
                        const n =
                          typeof v === 'number' ? v : Number.parseFloat(String(v))
                        return (
                          <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text)] shadow-md">
                            <div className="font-semibold text-[var(--text-h)]">
                              Block {label}
                            </div>
                            <div className="mt-1 tabular-nums">
                              Δ:{' '}
                              {Number.isFinite(n) ? `${n.toFixed(2)}%` : '—'}
                            </div>
                          </div>
                        )
                      }}
                    />
                    <Bar
                      dataKey="deltaPct"
                      fill="rgba(56, 189, 248, 0.75)"
                      isAnimationActive={false}
                      maxBarSize={3}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

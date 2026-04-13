import { useMemo, useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import Card from './Card'
import { formatNumber } from '../utils/format'

const TIME_RANGES = ['1 day', '3 day', '7 day', '30 day'] as const

const MINER_COLORS = [
  '#1e3a8a',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#e11d48',
  '#ea580c',
  '#f59e0b',
  '#eab308',
  '#64748b',
]

type MinerRow = {
  id: string
  label: string
  blocks: number
  revenueBtc: number | null
  pct: number
}

const MOCK_MINERS: MinerRow[] = [
  { id: '1', label: 'bc1q5fck…m33gyks', blocks: 35, revenueBtc: null, pct: 24.14 },
  { id: '2', label: '1A1zP1…vQs2c', blocks: 31, revenueBtc: null, pct: 21.38 },
  { id: '3', label: '3J98t1…rFG4g', blocks: 29, revenueBtc: null, pct: 20.0 },
  { id: '4', label: 'bc1qm34…l0vv', blocks: 18, revenueBtc: null, pct: 12.41 },
  { id: '5', label: '1BvBM…Yj4U', blocks: 12, revenueBtc: null, pct: 8.28 },
  { id: '6', label: 'Other', blocks: 20, revenueBtc: null, pct: 13.79 },
]

export default function MiningSummary() {
  const [timeRange, setTimeRange] = useState<(typeof TIME_RANGES)[number]>('1 day')
  const [historySelection, setHistorySelection] = useState('Selections')
  const [minHeight, setMinHeight] = useState('')
  const [maxHeight, setMaxHeight] = useState('')

  const chartData = useMemo(
    () =>
      MOCK_MINERS.map((m, i) => ({
        name: m.label,
        value: m.blocks,
        fill: MINER_COLORS[i % MINER_COLORS.length],
      })),
    [],
  )

  const totalBlocks = useMemo(
    () => MOCK_MINERS.reduce((s, m) => s + m.blocks, 0),
    [],
  )

  return (
    <div className="space-y-4">
      <Card
        title="Mining Summary"
        titleClassName="!text-[15px] !font-semibold !tracking-tight !text-[var(--text-h)]"
      >
        <div className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              Filters
            </h3>
            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:flex-wrap lg:items-end lg:gap-6">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]">
                    Time range
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {TIME_RANGES.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setTimeRange(r)}
                        className={[
                          'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                          timeRange === r
                            ? 'bg-[var(--json-rpc-pill-active-bg)] text-[var(--json-rpc-pill-active-text)]'
                            : 'border border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:bg-[var(--accent-bg)]',
                        ].join(' ')}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="min-w-[180px]">
                  <label
                    htmlFor="mining-history"
                    className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]"
                  >
                    Interesting history
                  </label>
                  <select
                    id="mining-history"
                    value={historySelection}
                    onChange={(e) => setHistorySelection(e.target.value)}
                    className="mt-2 w-full rounded-lg border border-[var(--search-border)] bg-[var(--search-bg)] px-3 py-2 text-sm text-[var(--text)]"
                  >
                    <option value="Selections">Selections</option>
                    <option value="top-miners">Top miners</option>
                    <option value="recent">Recent activity</option>
                  </select>
                </div>

                <div className="flex flex-1 flex-wrap items-end gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)] lg:sr-only">
                    Custom block range
                  </span>
                  <div className="flex flex-wrap items-end gap-2">
                    <div>
                      <label
                        htmlFor="min-h"
                        className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]"
                      >
                        Min height
                      </label>
                      <input
                        id="min-h"
                        type="text"
                        inputMode="numeric"
                        placeholder="min height"
                        value={minHeight}
                        onChange={(e) => setMinHeight(e.target.value)}
                        className="mt-1 w-32 rounded-lg border border-[var(--search-border)] bg-[var(--search-bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--search-placeholder)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="max-h"
                        className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]"
                      >
                        Max height
                      </label>
                      <input
                        id="max-h"
                        type="text"
                        inputMode="numeric"
                        placeholder="max height"
                        value={maxHeight}
                        onChange={(e) => setMaxHeight(e.target.value)}
                        className="mt-1 w-32 rounded-lg border border-[var(--search-border)] bg-[var(--search-bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--search-placeholder)]"
                      />
                    </div>
                    <button
                      type="button"
                      className="rounded-lg bg-[var(--json-rpc-pill-active-bg)] px-4 py-2 text-sm font-semibold text-[var(--json-rpc-pill-active-text)] shadow-sm hover:opacity-95"
                    >
                      Go
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <div>
              <h3 className="mb-3 text-sm font-semibold tracking-tight text-[var(--text-h)]">
                Revenue breakdown
              </h3>
              <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:p-5">
                <div className="flex flex-col items-center gap-6 md:flex-row md:items-center md:justify-center">
                  <ul className="w-full max-w-[200px] shrink-0 space-y-2 text-xs md:text-sm">
                    {MOCK_MINERS.map((m, i) => (
                      <li key={m.id} className="flex items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-sm"
                          style={{
                            backgroundColor: MINER_COLORS[i % MINER_COLORS.length],
                          }}
                          aria-hidden
                        />
                        <span className="truncate font-mono text-[var(--text)]">
                          {m.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="h-[260px] w-full max-w-[280px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius="58%"
                          outerRadius="82%"
                          paddingAngle={1}
                          isAnimationActive={false}
                        >
                          {chartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.fill} stroke="transparent" />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (!active || !payload?.[0]) {
                              return null
                            }
                            const p = payload[0].payload as {
                              name: string
                              value: number
                            }
                            return (
                              <div className="rounded-lg border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-xs text-[var(--text)] shadow-md">
                                <div className="font-semibold text-[var(--text-h)]">
                                  {p.name}
                                </div>
                                <div className="mt-1 tabular-nums">
                                  {formatNumber(p.value, 0)} blocks
                                </div>
                              </div>
                            )
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold tracking-tight text-[var(--text-h)]">
                Data
              </h3>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm text-[var(--latest-table-text)]">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className="whitespace-nowrap px-3 py-2 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                        Miner
                      </th>
                      <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                        Blocks
                      </th>
                      <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                        Revenue
                      </th>
                      <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                        % revenue
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {MOCK_MINERS.map((row) => (
                      <tr
                        key={row.id}
                        className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)]"
                      >
                        <td className="max-w-[200px] truncate px-3 py-2 font-mono text-xs text-[var(--text)]">
                          {row.label}
                        </td>
                        <td className="px-3 py-2 text-right font-semibold tabular-nums text-[var(--link)]">
                          {row.blocks}
                        </td>
                        <td className="px-3 py-2 text-right text-[var(--muted)]">—</td>
                        <td className="px-3 py-2 text-right tabular-nums">
                          {row.pct.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-[var(--latest-row-border)] bg-[var(--latest-table-head)] font-semibold">
                      <td className="px-3 py-2 text-[var(--text-h)]">Total</td>
                      <td className="px-3 py-2 text-right tabular-nums text-[var(--link)]">
                        {totalBlocks}
                      </td>
                      <td className="px-3 py-2 text-right text-[var(--muted)]">—</td>
                      <td className="px-3 py-2 text-right tabular-nums">100.00%</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

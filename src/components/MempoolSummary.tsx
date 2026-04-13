import { useMemo, useState } from 'react'
import Card, { cardSectionTitleClassName } from './Card'
import FeeRateDistributionChart from './FeeRateDistributionChart'
import {
  MempoolBtcValue,
  MempoolSummaryStatsGrid,
  mempoolSummaryLabelClass,
} from './MempoolSummaryStats'
import type { SummaryNetworkMock } from '../mock/types'
import { formatNumber } from '../utils/format'

interface MempoolSummaryProps {
  net: SummaryNetworkMock
}

const labelClass = mempoolSummaryLabelClass

const FEE_RATE_PRESETS = [1, 2, 3, 4, 5, 15, 25, 50, 75, 100, 150]

/** Mock rows for fee-rate distribution table (descending tiers) */
const FEE_DISTRIBUTION_MOCK = [
  { feeRate: '30+', nTx: 142, nBlocks: 0.012, sumBlocks: 0.012, sumFees: 0.0184, avgFee: 0.00013, avgRate: 38.2 },
  { feeRate: '[29 - 30)', nTx: 98, nBlocks: 0.009, sumBlocks: 0.021, sumFees: 0.0112, avgFee: 0.00011, avgRate: 29.4 },
  { feeRate: '[28 - 29)', nTx: 76, nBlocks: 0.008, sumBlocks: 0.029, sumFees: 0.0098, avgFee: 0.0001, avgRate: 28.1 },
  { feeRate: '[25 - 28)', nTx: 210, nBlocks: 0.022, sumBlocks: 0.051, sumFees: 0.0241, avgFee: 0.00009, avgRate: 26.5 },
  { feeRate: '[20 - 25)', nTx: 318, nBlocks: 0.041, sumBlocks: 0.092, sumFees: 0.0368, avgFee: 0.00008, avgRate: 22.3 },
  { feeRate: '[15 - 20)', nTx: 412, nBlocks: 0.055, sumBlocks: 0.147, sumFees: 0.0422, avgFee: 0.00007, avgRate: 17.8 },
  { feeRate: '[10 - 15)', nTx: 524, nBlocks: 0.068, sumBlocks: 0.215, sumFees: 0.0489, avgFee: 0.00006, avgRate: 12.4 },
  { feeRate: '[8 - 10)', nTx: 380, nBlocks: 0.048, sumBlocks: 0.263, sumFees: 0.0315, avgFee: 0.00005, avgRate: 9.1 },
  { feeRate: '[6 - 8)', nTx: 295, nBlocks: 0.039, sumBlocks: 0.302, sumFees: 0.0248, avgFee: 0.00004, avgRate: 7.2 },
  { feeRate: '[4 - 6)', nTx: 612, nBlocks: 0.078, sumBlocks: 0.38, sumFees: 0.0396, avgFee: 0.00003, avgRate: 5.1 },
  { feeRate: '[3 - 4)', nTx: 891, nBlocks: 0.112, sumBlocks: 0.492, sumFees: 0.0512, avgFee: 0.00002, avgRate: 3.6 },
  { feeRate: '[2 - 3)', nTx: 1204, nBlocks: 0.148, sumBlocks: 0.64, sumFees: 0.0628, avgFee: 0.000015, avgRate: 2.5 },
  { feeRate: '[1 - 2)', nTx: 1588, nBlocks: 0.192, sumBlocks: 0.832, sumFees: 0.0714, avgFee: 0.00001, avgRate: 1.4 },
  { feeRate: '1', nTx: 2044, nBlocks: 0.248, sumBlocks: 1.08, sumFees: 0.0821, avgFee: 0.000008, avgRate: 1.0 },
]

export default function MempoolSummary({ net }: MempoolSummaryProps) {
  const [feeRate, setFeeRate] = useState(3)
  const [customRate, setCustomRate] = useState('3')
  const [txid, setTxid] = useState('')

  const estDepth = useMemo(() => {
    const r = Math.max(1, feeRate)
    if (r <= 2) return '~1'
    if (r <= 10) return `~${Math.min(12, Math.ceil(r / 2))}`
    return `~${Math.min(48, Math.ceil(r / 3))}`
  }, [feeRate])

  const estMinutes = useMemo(() => {
    const r = Math.max(1, feeRate)
    const m = Math.max(10, Math.round(r * 3.2))
    return `~${m} min`
  }, [feeRate])

  const applyCustomRate = () => {
    const n = Number.parseFloat(customRate)
    if (Number.isFinite(n) && n > 0) {
      setFeeRate(Math.round(n))
    }
  }

  return (
    <div className="space-y-6">
      <Card title="Mempool Summary" titleClassName={cardSectionTitleClassName}>
        <div className="space-y-6">
          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              Summary
            </h3>
            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-5">
              <MempoolSummaryStatsGrid net={net} variant="page" />
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              Estimate block depth
            </h3>
            <p className="mb-4 max-w-3xl text-sm leading-relaxed text-[var(--text)]">
              If you already have a transaction in the mempool, you can enter its{' '}
              <strong className="font-semibold text-[var(--text-h)]">TXID</strong> to get an
              estimate of its depth in the mempool, or use the fee-rate tools below to estimate
              confirmation time for different fee rates.
            </p>

            <div className="rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-5">
              <div className="mb-4">
                <div className={labelClass}>Fee rate (sat/vB)</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {FEE_RATE_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setFeeRate(n)
                        setCustomRate(String(n))
                      }}
                      className={[
                        'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                        feeRate === n
                          ? 'bg-[var(--json-rpc-pill-active-bg)] text-[var(--json-rpc-pill-active-text)]'
                          : 'border border-[var(--border)] bg-[var(--card)] text-[var(--text)] hover:bg-[var(--accent-bg)]',
                      ].join(' ')}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <div className={labelClass}>Transaction ID</div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={txid}
                      onChange={(e) => setTxid(e.target.value)}
                      placeholder="txid"
                      className="min-w-0 flex-1 rounded-lg border border-[var(--search-border)] bg-[var(--search-bg)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--search-placeholder)]"
                    />
                    <button
                      type="button"
                      className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-bg)] px-3 py-2 text-[var(--accent)]"
                      aria-label="Search"
                    >
                      <SearchIcon />
                    </button>
                  </div>
                </div>
                <div>
                  <div className={labelClass}>Custom fee rate (sat/vB)</div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={customRate}
                      onChange={(e) => setCustomRate(e.target.value)}
                      className="w-28 rounded-lg border border-[var(--search-border)] bg-[var(--search-bg)] px-3 py-2 text-sm text-[var(--text)]"
                    />
                    <button
                      type="button"
                      onClick={applyCustomRate}
                      className="inline-flex shrink-0 items-center justify-center rounded-lg border border-[var(--accent-border)] bg-[var(--accent-bg)] px-3 py-2 text-[var(--accent)]"
                      aria-label="Apply"
                    >
                      <SearchIcon />
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-[var(--net-separator)] pt-4 sm:grid-cols-3">
                <div>
                  <div className={labelClass}>Fee rate (sat/vB)</div>
                  <div className="mt-2 text-lg font-semibold tabular-nums text-[var(--stat-value)]">
                    {feeRate}
                  </div>
                </div>
                <div>
                  <div className={labelClass}>Est. block depth</div>
                  <div className="mt-2 text-lg font-semibold tabular-nums text-[var(--stat-value)]">
                    {estDepth}
                  </div>
                </div>
                <div>
                  <div className={labelClass}>Est. confirmation time</div>
                  <div className="mt-2 text-lg font-semibold tabular-nums text-[var(--stat-value)]">
                    {estMinutes}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold tracking-tight text-[var(--text-h)]">
              Fee rate distribution
            </h3>
            <FeeRateDistributionChart />

            <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
              <table className="min-w-full text-sm text-[var(--latest-table-text)]">
                <thead>
                  <tr className="bg-[var(--latest-table-head)]">
                    <th className="whitespace-nowrap px-3 py-2 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Fee rate
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      N(TX)
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      N(blocks)
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Σ N(blocks)
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Σ fees
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Avg fee
                    </th>
                    <th className="whitespace-nowrap px-3 py-2 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">
                      Avg fee rate (sat/vB)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {FEE_DISTRIBUTION_MOCK.map((row) => (
                    <tr
                      key={row.feeRate}
                      className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)]"
                    >
                      <td className="whitespace-nowrap px-3 py-2 font-medium text-[var(--link)]">
                        {row.feeRate}
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums">{formatNumber(row.nTx, 0)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.nBlocks.toFixed(3)}</td>
                      <td className="px-3 py-2 text-right tabular-nums">{row.sumBlocks.toFixed(3)}</td>
                      <td className="px-3 py-2 text-right">
                        <MempoolBtcValue btc={row.sumFees} align="end" variant="page" />
                      </td>
                      <td className="px-3 py-2 text-right">
                        <MempoolBtcValue btc={row.avgFee} align="end" variant="page" />
                      </td>
                      <td className="px-3 py-2 text-right tabular-nums text-[var(--link)]">
                        {row.avgRate.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </Card>
    </div>
  )
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15zM21 21l-4.35-4.35"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

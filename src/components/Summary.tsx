import type { ReactNode } from 'react'
import Card, { cardSectionTitleClassName } from './Card'
import type { SummaryNetworkMock } from '../mock/types'
import { formatNumber } from '../utils/format'

/** Reference palette: muted blue labels, green positives */
const lbl = 'text-[var(--net-label)]'
const pos = 'text-[#2ecc71]'

function NetLabel({
  children,
  dashed,
  sub,
}: {
  children: ReactNode
  dashed?: boolean
  sub?: ReactNode
}) {
  return (
    <div
      className={[
        'text-[10px] font-semibold uppercase tracking-[0.18em]',
        lbl,
        dashed ? 'border-b border-dotted border-[var(--net-label-border)] pb-0.5' : '',
      ].join(' ')}
    >
      <span className="inline-flex flex-wrap items-baseline justify-center gap-x-1">
        {children}
        {sub}
      </span>
    </div>
  )
}

interface SummaryProps {
  net: SummaryNetworkMock
}

export default function Summary({ net }: SummaryProps) {
  const mempoolTx = net.mempoolSummary.txCount
  const mempoolBlocks = Math.round((net.mempoolSummary.vsizeBytes / 4_000_000) * 10) / 10
  const coinsIssued = 18_894_050.042
  const coinsPct = 89.97

  const smartFees = [3, 2, 1]

  const chainHeight = net.chainTip.height
  /** Mock on-disk footprint (chainstate + blocks). */
  const dataSizeGb = 612.8
  /** Mock UTXO set size; varies slightly with chain height for demo. */
  const utxoCount = 127_432_891 + (chainHeight % 50_000)

  return (
    <Card
      title="Summary"
      titleClassName={cardSectionTitleClassName}
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] md:px-6 md:py-7">
        {/* Top row — 3 columns */}
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>7D hashrate</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              176 EH/s{' '}
              <span className={`${pos} font-semibold`}>(+7.94%)</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Difficulty Δ</NetLabel>
            <div className="text-lg font-semibold md:text-xl">
              <span className={`${pos} tabular-nums`}>+6.51%</span>{' '}
              <span className={`text-sm font-medium ${lbl}`}>(~3.8 days)</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel>Coins</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {formatNumber(coinsIssued, 3)}{' '}
              <span
                className={`text-sm font-medium ${lbl} border-b border-dotted border-[var(--net-label-border)]`}
                title="Percent of max supply"
              >
                ({coinsPct}%)
              </span>
            </div>
          </div>
        </div>

        {/* Row separator */}
        <div className="my-8 border-t border-[rgba(92,126,168,0.12)]" />

        {/* Bottom row — 2 columns */}
        <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-2 md:gap-10">
          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Mempool</NetLabel>
            <div className="text-lg font-semibold md:text-xl">
              <span className={`${pos} tabular-nums`}>
                {formatNumber(mempoolTx, 0)}
              </span>
              <span className={`font-medium ${lbl}`}> tx — </span>
              <span className={`${pos} tabular-nums`}>{mempoolBlocks}</span>
              <span className={`font-medium ${lbl}`}> blocks</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel
              dashed
              sub={
                <span
                  className={`text-[9px] font-normal normal-case tracking-normal ${lbl}`}
                >
                  (sat/vB)
                </span>
              }
            >
              Smart fees (1, 6, 144)
            </NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {smartFees.join(', ')}
            </div>
          </div>
        </div>

        {/* Row separator */}
        <div className="my-8 border-t border-[rgba(92,126,168,0.12)]" />

        {/* Third row — chain / index stats */}
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Data size</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {formatNumber(dataSizeGb, 1)}{' '}
              <span className={`text-sm font-medium ${lbl}`}>GB</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Block count</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {formatNumber(chainHeight, 0)}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>UTXO count</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {formatNumber(utxoCount, 0)}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

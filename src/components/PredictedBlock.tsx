import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Card, { cardSectionTitleClassName } from './Card'
import type { SummaryNetworkMock } from '../mock/types'
import type { LiveExplorerSummary } from '../utils/bitcoinApi'
import { formatNumber } from '../utils/format'

interface PredictedBlockProps {
  net: SummaryNetworkMock
  liveSummary?: LiveExplorerSummary | null
}

function splitBtcDisplay(btc: number): { main: string; rest: string } {
  const s = btc.toFixed(8)
  const dot = s.indexOf('.')
  if (dot === -1) return { main: s, rest: '' }
  const main = s.slice(0, dot + 5)
  const rest = s.slice(dot + 5).replace(/0+$/, '')
  return { main, rest }
}

function predictedMaxFeeRateSatVb(net: SummaryNetworkMock): number {
  return Math.max(50, net.mempoolSummary.avgFeeSatVb * 14.62)
}

function Label({
  children,
  dashed,
}: {
  children: ReactNode
  dashed?: boolean
}) {
  return (
    <div
      className={[
        'text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--predicted-label)]',
        dashed ? 'border-b border-dotted border-[var(--predicted-label)] pb-0.5 opacity-90' : '',
      ].join(' ')}
    >
      {children}
    </div>
  )
}

export default function PredictedBlock({ net, liveSummary = null }: PredictedBlockProps) {
  const txCount = net.mempoolSummary.txCount
  const feeBtc = liveSummary?.mempoolInfo.totalFeeBtc ?? net.predictedNextBlock.expectedFeeBtc
  const { main: feeMain, rest: feeRest } = splitBtcDisplay(feeBtc)

  const liveFeeRates = liveSummary?.smartFees
    .map((fee) => fee.satVb)
    .filter((fee): fee is number => typeof fee === 'number' && Number.isFinite(fee))
  const rateMin = liveFeeRates?.length ? Math.min(...liveFeeRates) : 1
  const maxSatVb = liveFeeRates?.length ? Math.max(...liveFeeRates) : predictedMaxFeeRateSatVb(net)
  const [maxWhole, maxDec] = maxSatVb.toFixed(2).split('.')

  return (
    <Card
      title="Predicted Next Block"
      titleClassName={cardSectionTitleClassName}
      right={
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            {liveSummary ? 'Live mempool' : 'Mock'}
          </span>
          <Link
            to="/next-block"
            className="text-xs font-semibold text-[var(--link)] hover:text-[var(--link-hover)]"
          >
            Next block details »
          </Link>
        </div>
      }
    >
      <div className="rounded-xl border border-[var(--predicted-inner-border)] bg-[var(--predicted-inner-bg)] px-5 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-8 md:py-8">
        <div className="grid grid-cols-1 gap-8 text-center md:grid-cols-3 md:gap-6">
          <div className="flex flex-col items-center gap-2">
            <Label>Transactions</Label>
            <div className="text-2xl font-semibold tabular-nums text-[var(--predicted-value)] md:text-[1.75rem]">
              {formatNumber(txCount, 0)}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Label dashed>Fee rates (sat/vB)</Label>
            <div className="flex flex-wrap items-baseline justify-center gap-0.5 text-2xl font-semibold tabular-nums text-[var(--predicted-value)] md:text-[1.75rem]">
              <span>
                {formatNumber(rateMin, 1)} - {maxWhole}
              </span>
              <span className="text-xl font-semibold text-[var(--predicted-value)] md:text-2xl">.{maxDec}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <Label dashed>Total fees</Label>
            <div className="flex flex-wrap items-baseline justify-center gap-x-1">
              <span className="text-2xl font-semibold tabular-nums text-[var(--predicted-value)] md:text-[1.75rem]">
                {feeMain}
              </span>
              {feeRest ? (
                <span className="text-xl font-medium tabular-nums text-[var(--predicted-value)] md:text-2xl">
                  {feeRest}
                </span>
              ) : null}
              <span
                title="Bitcoin"
                className="ml-0.5 cursor-default border-b border-dotted border-[var(--predicted-label)] text-sm font-semibold text-[var(--link)]"
              >
                BTC
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

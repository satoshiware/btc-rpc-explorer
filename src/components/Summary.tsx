import type { ReactNode } from 'react'
import Card, { cardSectionTitleClassName } from './Card'
import type { SummaryNetworkMock } from '../mock/types'
import type { LiveExplorerSummary } from '../utils/bitcoinApi'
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
  liveSummary?: LiveExplorerSummary | null
  liveError?: string | null
  isLiveLoading?: boolean
}

function calculateIssuedSupply(height: number) {
  let blocksRemaining = height + 1
  let subsidy = 50
  let issued = 0

  while (blocksRemaining > 0 && subsidy > 0) {
    const blocksAtSubsidy = Math.min(blocksRemaining, 210000)
    issued += blocksAtSubsidy * subsidy
    blocksRemaining -= blocksAtSubsidy
    subsidy /= 2
  }

  return issued
}

function formatHashrate(hashrate?: number) {
  if (!hashrate || !Number.isFinite(hashrate)) return null

  const units: Array<[number, string]> = [
    [1e18, 'EH/s'],
    [1e15, 'PH/s'],
    [1e12, 'TH/s'],
    [1e9, 'GH/s'],
  ]

  for (const [divisor, unit] of units) {
    if (hashrate >= divisor) {
      return `${formatNumber(hashrate / divisor, 2)} ${unit}`
    }
  }

  return `${formatNumber(hashrate, 0)} H/s`
}

export default function Summary({
  net,
  liveSummary = null,
  liveError = null,
  isLiveLoading = false,
}: SummaryProps) {
  const mempoolTx = net.mempoolSummary.txCount
  const mempoolBlocks = Math.round((net.mempoolSummary.vsizeBytes / 4_000_000) * 10) / 10
  const coinsIssued = liveSummary
    ? calculateIssuedSupply(liveSummary.node.blocks)
    : 18_894_050.042
  const coinsPct = (coinsIssued / 21_000_000) * 100

  const smartFees = liveSummary?.smartFees
    .map((fee) => fee.satVb)
    .filter((fee): fee is number => typeof fee === 'number')
    .map((fee) => formatNumber(fee, 1)) ?? ['3', '2', '1']

  const chainHeight = liveSummary?.node.blocks ?? net.chainTip.height
  const difficulty = liveSummary?.node.difficulty
  const dataSizeGb = liveSummary
    ? liveSummary.node.sizeOnDisk / 1_000_000_000
    : 612.8
  const syncProgress = liveSummary?.node.verificationProgress
  const headers = liveSummary?.node.headers ?? chainHeight
  const peerCount = liveSummary?.node.connections
  const nodeVersion = liveSummary?.node.subversion || (
    liveSummary?.node.version ? `/Satoshi:${String(liveSummary.node.version)}/` : null
  )
  const hashrate = formatHashrate(liveSummary?.miningInfo?.networkhashps)
  const liveState = liveSummary
    ? liveSummary.node.initialBlockDownload
      ? 'syncing'
      : 'live'
    : liveError
      ? 'API unavailable'
      : isLiveLoading
        ? 'loading'
        : 'mock'

  return (
    <Card
      title="Summary"
      titleClassName={cardSectionTitleClassName}
    >
      <div className="overflow-hidden rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] px-4 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] md:px-6 md:py-7">
        {/* Top row — 3 columns */}
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Network hashrate</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {hashrate ?? 'Loading...'}{' '}
              <span className={`text-sm font-medium ${lbl}`}>
                ({liveSummary?.miningInfo?.networkhashps ? liveState : 'estimate'})
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Difficulty</NetLabel>
            <div className="text-lg font-semibold md:text-xl">
              <span className={`${pos} tabular-nums`}>
                {difficulty ? formatNumber(difficulty, 0) : 'Loading...'}
              </span>{' '}
              <span className={`text-sm font-medium ${lbl}`}>
                ({liveState})
              </span>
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
                ({formatNumber(coinsPct, 2)}%)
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
              {smartFees.length ? smartFees.join(', ') : 'unavailable'}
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
              <span className={`ml-2 text-sm font-medium ${lbl}`}>
                ({liveState})
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Sync progress</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {syncProgress === undefined ? 'Loading...' : `${formatNumber(syncProgress * 100, 4)}%`}
            </div>
          </div>
        </div>

        {/* Row separator */}
        <div className="my-8 border-t border-[rgba(92,126,168,0.12)]" />

        {/* Fourth row — live node status */}
        <div className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3 sm:gap-6">
          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Chain / headers</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {liveSummary?.node.chain ?? net.name.toLowerCase()}{' '}
              <span className={`text-sm font-medium ${lbl}`}>
                {formatNumber(headers, 0)} headers
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Peers</NetLabel>
            <div className="text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {peerCount === undefined ? 'Loading...' : formatNumber(peerCount, 0)}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <NetLabel dashed>Node</NetLabel>
            <div className="max-w-full truncate text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl">
              {nodeVersion ?? 'Loading...'}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

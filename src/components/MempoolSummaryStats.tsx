import { useMemo, type ReactNode } from 'react'
import type { SummaryNetworkMock } from '../mock/types'
import { formatNumber } from '../utils/format'

export const mempoolSummaryLabelClass =
  'text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]'

/** Match PredictedBlock: main = up to 4 decimals after dot, rest dimmed */
function splitBtcDisplay(btc: number): { main: string; rest: string } {
  const s = btc.toFixed(8)
  const dot = s.indexOf('.')
  if (dot === -1) return { main: s, rest: '' }
  const main = s.slice(0, dot + 5)
  const rest = s.slice(dot + 5).replace(/0+$/, '')
  return { main, rest }
}

export function MempoolBtcValue({
  btc,
  align = 'start',
  variant = 'page',
}: {
  btc: number
  align?: 'start' | 'end' | 'center'
  variant?: 'page' | 'home'
}) {
  const { main, rest } = splitBtcDisplay(btc)
  const alignClass =
    align === 'end'
      ? 'justify-end'
      : align === 'center'
        ? 'justify-center'
        : 'justify-start sm:justify-start'
  const mainCls =
    variant === 'home'
      ? 'text-lg font-semibold tabular-nums text-[var(--predicted-value)] md:text-xl'
      : 'text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl'
  const restCls =
    variant === 'home'
      ? 'text-base font-medium tabular-nums text-[var(--predicted-value)]/75 md:text-lg'
      : 'text-base font-medium tabular-nums text-[var(--stat-value)]/75 md:text-lg'
  return (
    <div className={`flex flex-wrap items-baseline gap-x-0.5 ${alignClass}`}>
      <span className={mainCls}>{main}</span>
      {rest ? <span className={restCls}>{rest}</span> : null}
      <span
        title="Bitcoin"
        className="ml-0.5 cursor-default border-b border-dotted border-[var(--net-label)] text-xs font-semibold text-[var(--link)]"
      >
        BTC
      </span>
    </div>
  )
}

function SummaryCol({
  label,
  children,
  variant,
}: {
  label: string
  children: ReactNode
  variant: 'page' | 'home'
}) {
  const colClass =
    variant === 'home'
      ? 'flex flex-col items-center text-center'
      : 'text-center sm:text-left'
  return (
    <div className={colClass}>
      <div className={mempoolSummaryLabelClass}>{label}</div>
      <div className="mt-2 w-full min-w-0">{children}</div>
    </div>
  )
}

export function MempoolSummaryStatsGrid({
  net,
  variant = 'page',
}: {
  net: SummaryNetworkMock
  variant?: 'page' | 'home'
}) {
  const mp = net.mempoolSummary
  const blocks = useMemo(
    () => Math.round((mp.vsizeBytes / 4_000_000) * 10) / 10,
    [mp.vsizeBytes],
  )
  const totalFeesBtc = useMemo(
    () => (mp.avgFeeSatVb * mp.vsizeBytes) / 1e8,
    [mp.avgFeeSatVb, mp.vsizeBytes],
  )
  const avgFeeBtc = useMemo(
    () => (mp.txCount > 0 ? totalFeesBtc / mp.txCount : 0),
    [totalFeesBtc, mp.txCount],
  )

  const numCls =
    variant === 'home'
      ? 'text-lg font-semibold tabular-nums text-[var(--predicted-value)] md:text-xl'
      : 'text-lg font-semibold tabular-nums text-[var(--stat-value)] md:text-xl'
  const btcVar = variant === 'home' ? 'home' : 'page'
  const btcAlign = variant === 'home' ? 'center' : 'start'

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
      <SummaryCol label="Transactions" variant={variant}>
        <div className={numCls}>{formatNumber(mp.txCount, 0)}</div>
      </SummaryCol>
      <SummaryCol label="Blocks" variant={variant}>
        <div className={numCls}>{formatNumber(blocks, 1)}</div>
      </SummaryCol>
      <SummaryCol label="Total fees" variant={variant}>
        <MempoolBtcValue btc={totalFeesBtc} align={btcAlign} variant={btcVar} />
      </SummaryCol>
      <SummaryCol label="Avg fee" variant={variant}>
        <MempoolBtcValue btc={avgFeeBtc} align={btcAlign} variant={btcVar} />
      </SummaryCol>
      <SummaryCol label="Avg fee rate (sat/vB)" variant={variant}>
        <div className={numCls}>{formatNumber(mp.avgFeeSatVb, 2)}</div>
      </SummaryCol>
    </div>
  )
}

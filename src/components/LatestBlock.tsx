import { Link } from 'react-router-dom'
import type { SummaryNetworkMock } from '../mock/types'
import Card, { cardSectionTitleClassName } from './Card'
import { formatBtc, formatNumber, formatSatVb } from '../utils/format'

function parseUtcTime(time: string) {
  return new Date(time.replace(/\sUTC$/, 'Z'))
}

function formatBlockTime(time: string) {
  const date = parseUtcTime(time)
  if (Number.isNaN(date.getTime())) return time

  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`
}

function formatAge(time: string) {
  const diffMs = Date.now() - parseUtcTime(time).getTime()
  const minutes = Math.max(0, Math.round(diffMs / 60000))
  if (minutes < 1) return '<1m'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  return `${hours}h`
}

function formatTtm(currentTime: string, previousTime?: string) {
  const now = parseUtcTime(currentTime)
  const previous = previousTime ? parseUtcTime(previousTime) : new Date()
  const diffMinutes = Math.max(1, Math.round((now.getTime() - previous.getTime()) / 60000))
  return `${diffMinutes}m`
}

function formatVolume(sizeBytes: number) {
  return `${formatNumber(sizeBytes / 1_000_000, 1)} MB`
}

function formatFull(sizeBytes: number) {
  const percent = Math.round(Math.min(100, (sizeBytes / 4_000_000) * 100))
  return `${percent}%`
}

function formatFeeRate(feeBtc: number, sizeBytes: number) {
  const satVb = feeBtc * 1e8 / (sizeBytes / 1000)
  return formatSatVb(Number.isFinite(satVb) ? satVb : 0)
}

export default function LatestBlock({
  net,
  isLive = false,
}: {
  net: SummaryNetworkMock
  isLive?: boolean
}) {
  const rows = net.latestBlocks.slice(0, 6)

  return (
    <Card
      title="Latest Blocks"
      titleClassName={cardSectionTitleClassName}
      right={
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            {isLive ? 'Live RPC' : 'Mock'}
          </span>
          <Link
            to="/blocks"
            className="text-xs font-semibold text-[var(--link)] hover:text-[var(--link-hover)]"
          >
            Browse blocks »
          </Link>
        </div>
      }
    >
      <div className="overflow-x-auto rounded-3xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
        <table className="min-w-full text-sm text-[var(--latest-table-text)]">
          <thead>
            <tr className="bg-[var(--latest-table-head)]">
              <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">HEIGHT</th>
              <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">TIME</th>
              <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">AGE</th>
              <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">TTM</th>
              <th className="whitespace-nowrap px-4 py-3 text-left text-[10px] font-semibold uppercase text-[var(--latest-th)]">MINER</th>
              <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">N(TX)</th>
              <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">VOLUME</th>
              <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">FEE RATES</th>
              <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">Σ FEES</th>
              <th className="whitespace-nowrap px-4 py-3 text-right text-[10px] font-semibold uppercase text-[var(--latest-th)]">% FULL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((block, index) => (
              <tr
                key={block.hash}
                className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)] transition-colors duration-150 hover:bg-[var(--latest-row-hover)]"
              >
                <td className="px-4 py-4 font-semibold text-[var(--link)]">{block.height}</td>
                <td className="px-4 py-4 text-[var(--latest-table-text)]">{formatBlockTime(block.time)}</td>
                <td className="px-4 py-4 text-[var(--link)]">{formatAge(block.time)}</td>
                <td className="px-4 py-4 text-[var(--link)]">{formatTtm(block.time, rows[index + 1]?.time)}</td>
                <td className="px-4 py-4">
                  <span className="inline-flex rounded-full bg-[var(--latest-miner-pill-bg)] px-2 py-1 text-[var(--link)]">
                    {block.miner}
                  </span>
                </td>
                <td className="px-4 py-4 text-right font-semibold text-[var(--latest-tx-strong)]">{block.txCount}</td>
                <td className="px-4 py-4 text-right text-[var(--latest-table-text)]">{formatVolume(block.sizeBytes)}</td>
                <td className="px-4 py-4 text-right text-[var(--link)]">{formatFeeRate(block.feeBtc, block.sizeBytes)}</td>
                <td className="px-4 py-4 text-right text-[var(--link)]">{formatBtc(block.feeBtc)}</td>
                <td className="px-4 py-4 text-right text-[var(--link)]">{formatFull(block.sizeBytes)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

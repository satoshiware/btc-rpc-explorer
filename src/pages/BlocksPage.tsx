import { useCallback, useEffect, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BackToHomeRow from '../components/BackToHomeRow'
import Card, { cardSectionTitleClassName } from '../components/Card'
import type { BlockMock, NetworkId } from '../mock/types'
import {
  getBlocksPageMeta,
  getHeightsForPage,
  resolveBlockByHeight,
  type BlockSortOrder,
} from '../mock/syntheticBlocks'
import { getSummaryNetwork } from '../mock/mockData'
import { useExplorer } from '../context/useExplorer'
import { formatBtc, formatNumber } from '../utils/format'
import {
  formatAgeShort,
  formatBlockTime12h,
  formatHeightComma,
  formatTtmBetween,
  minerCopyString,
  truncateMinerAddress,
} from '../utils/blockTableDisplay'

const PAGE_SIZE = 10

const NET_SEED: Record<NetworkId, number> = {
  mainnet: 0,
  testnet: 1,
  signet: 2,
}

function formatVolume(sizeBytes: number) {
  return `${formatNumber(sizeBytes / 1_000_000, 1)} MB`
}

function formatFull(sizeBytes: number) {
  return `${Math.round(Math.min(100, (sizeBytes / 4_000_000) * 100))}%`
}

function tripleFeeRates(feeBtc: number, sizeBytes: number) {
  const satVb = (feeBtc * 1e8) / (sizeBytes / 1000)
  const base = Number.isFinite(satVb) ? satVb : 0
  const a = Math.max(0, Math.floor(base))
  const b = Math.max(0, Math.floor(base * 0.85))
  const c = Math.max(0, Math.floor(base * 0.7))
  return `${a}, ${b}, ${c}`
}

function buildPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 1) return [1]
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set<number>()
  set.add(1)
  set.add(total)
  for (let i = current - 2; i <= current + 2; i++) {
    if (i >= 1 && i <= total) set.add(i)
  }
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | 'ellipsis')[] = []
  let prev = 0
  for (const p of sorted) {
    if (prev && p - prev > 1) out.push('ellipsis')
    out.push(p)
    prev = p
  }
  return out
}

function CopyIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2M8 7H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-2M8 7h8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function BlocksPage() {
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])
  const [searchParams, setSearchParams] = useSearchParams()

  const sort: BlockSortOrder =
    searchParams.get('sort') === 'oldest' ? 'oldest' : 'newest'
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)

  const tipHeight = net.chainTip.height
  const seed = NET_SEED[networkId]

  const { totalPages } = useMemo(
    () => getBlocksPageMeta(tipHeight, PAGE_SIZE),
    [tipHeight],
  )

  const safePage = Math.min(page, totalPages)

  useEffect(() => {
    if (page > totalPages && totalPages >= 1) {
      setSearchParams({ sort, page: String(totalPages) }, { replace: true })
    }
  }, [page, totalPages, sort, setSearchParams])

  const heights = useMemo(
    () => getHeightsForPage(tipHeight, safePage, PAGE_SIZE, sort),
    [tipHeight, safePage, sort],
  )

  const blocks: BlockMock[] = useMemo(
    () => heights.map((h) => resolveBlockByHeight(net, h, seed)),
    [heights, net, seed],
  )

  const setSort = useCallback(
    (next: BlockSortOrder) => {
      setSearchParams({ sort: next, page: '1' })
    },
    [setSearchParams],
  )

  const goPage = useCallback(
    (p: number) => {
      const next = Math.min(Math.max(1, p), totalPages)
      setSearchParams({ sort, page: String(next) })
    },
    [setSearchParams, sort, totalPages],
  )

  const pageItems = useMemo(
    () => buildPageList(safePage, totalPages),
    [safePage, totalPages],
  )

  const ttmForRow = (index: number) => {
    if (sort === 'newest') {
      return formatTtmBetween(blocks[index].time, blocks[index + 1]?.time)
    }
    return formatTtmBetween(blocks[index + 1]?.time, blocks[index].time)
  }

  return (
    <div className="space-y-4 pb-4">
      <BackToHomeRow />
      <Card title="Blocks" titleClassName={cardSectionTitleClassName}>
        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <p className="text-sm text-[var(--muted)] md:text-base">
              {PAGE_SIZE} blocks per page · tip height {formatHeightComma(tipHeight)}{' '}
              (mock)
            </p>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <button
                type="button"
                onClick={() => setSort('newest')}
                className={[
                  'rounded-lg px-3 py-1.5 font-semibold transition',
                  sort === 'newest'
                    ? 'bg-[var(--toolbar-btn-bg)] text-[var(--topbar-text)] ring-1 ring-[var(--border)]'
                    : 'text-[var(--link)] hover:underline',
                ].join(' ')}
              >
                Newest blocks first
              </button>
              <button
                type="button"
                onClick={() => setSort('oldest')}
                className={[
                  'rounded-lg px-3 py-1.5 font-semibold transition',
                  sort === 'oldest'
                    ? 'bg-[var(--toolbar-btn-bg)] text-[var(--topbar-text)] ring-1 ring-[var(--border)]'
                    : 'text-[var(--link)] hover:underline',
                ].join(' ')}
              >
                Oldest blocks first
              </button>
            </div>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
        <table className="min-w-full text-sm text-[var(--latest-table-text)]">
          <thead>
            <tr className="bg-[var(--latest-table-head)]">
              {(
                [
                  'HEIGHT',
                  'TIME',
                  'AGE',
                  'TTM',
                  'MINER',
                  'N(TX)',
                  'VOLUME',
                  'FEE RATES',
                  'Σ FEES',
                  '% FULL',
                ] as const
              ).map((label) => (
                <th
                  key={label}
                  className={`whitespace-nowrap px-4 py-3 text-[10px] font-semibold uppercase text-[var(--latest-th)] ${
                    ['N(TX)', 'VOLUME', 'FEE RATES', 'Σ FEES', '% FULL'].includes(label)
                      ? 'text-right'
                      : 'text-left'
                  }`}
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {blocks.map((block, index) => (
              <tr
                key={`${block.height}-${block.hash}`}
                className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)] transition-colors duration-150 hover:bg-[var(--latest-row-hover)]"
              >
                <td className="px-4 py-3.5">
                  <Link
                    to={`/block/h/${block.height}`}
                    className="font-semibold text-[var(--link)] hover:underline"
                  >
                    {formatHeightComma(block.height)}
                  </Link>
                </td>
                <td className="px-4 py-3.5">{formatBlockTime12h(block.time)}</td>
                <td className="px-4 py-3.5 text-[var(--link)]">
                  {formatAgeShort(block.time)}
                </td>
                <td className="px-4 py-3.5 font-medium text-emerald-400">
                  {ttmForRow(index)}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="font-mono text-xs text-[var(--latest-table-text)]">
                      {truncateMinerAddress(block.hash)}
                    </span>
                    <button
                      type="button"
                      className="inline-flex rounded p-0.5 text-[var(--muted)] hover:bg-[var(--segment-hover)] hover:text-[var(--link)]"
                      title="Copy address"
                      aria-label="Copy miner address"
                      onClick={() => {
                        void navigator.clipboard.writeText(minerCopyString(block.hash))
                      }}
                    >
                      <CopyIcon />
                    </button>
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right font-semibold text-[var(--latest-tx-strong)]">
                  {block.txCount}
                </td>
                <td className="px-4 py-3.5 text-right text-[var(--latest-table-text)]">
                  {block.sizeBytes > 0 ? formatVolume(block.sizeBytes) : '—'}
                </td>
                <td className="px-4 py-3.5 text-right tabular-nums text-[var(--latest-table-text)]">
                  {tripleFeeRates(block.feeBtc, block.sizeBytes)}
                </td>
                <td className="px-4 py-3.5 text-right text-[var(--link)]">
                  {formatBtc(block.feeBtc)}
                </td>
                <td className="px-4 py-3.5 text-right font-medium text-[var(--link)]">
                  {formatFull(block.sizeBytes)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center">
        <nav
          className="inline-flex flex-wrap items-center justify-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--toolbar-btn-bg)] px-2 py-2 text-sm"
          aria-label="Pagination"
        >
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-[var(--topbar-text)] hover:bg-[var(--segment-hover)] disabled:opacity-30"
            disabled={safePage <= 1}
            onClick={() => goPage(1)}
            aria-label="First page"
          >
            «
          </button>
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-[var(--topbar-text)] hover:bg-[var(--segment-hover)] disabled:opacity-30"
            disabled={safePage <= 1}
            onClick={() => goPage(safePage - 1)}
            aria-label="Previous page"
          >
            ‹
          </button>
          {pageItems.map((item, i) =>
            item === 'ellipsis' ? (
              <span
                key={`e-${i}`}
                className="px-2 text-[var(--muted)]"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => goPage(item)}
                className={[
                  'min-w-[2rem] rounded-lg px-2 py-1 font-semibold',
                  item === safePage
                    ? 'bg-sky-600 text-white'
                    : 'text-[var(--link)] hover:bg-[var(--segment-hover)]',
                ].join(' ')}
              >
                {item}
              </button>
            ),
          )}
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-[var(--topbar-text)] hover:bg-[var(--segment-hover)] disabled:opacity-30"
            disabled={safePage >= totalPages}
            onClick={() => goPage(safePage + 1)}
            aria-label="Next page"
          >
            ›
          </button>
          <button
            type="button"
            className="rounded-lg px-2 py-1 text-[var(--topbar-text)] hover:bg-[var(--segment-hover)] disabled:opacity-30"
            disabled={safePage >= totalPages}
            onClick={() => goPage(totalPages)}
            aria-label="Last page"
          >
            »
          </button>
        </nav>
      </div>
        </div>
      </Card>
    </div>
  )
}

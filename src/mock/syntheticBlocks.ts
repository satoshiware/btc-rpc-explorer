import type { BlockMock, SummaryNetworkMock } from './types'

function makeHash(prefix: string, n: number) {
  return `${prefix}${n}`.padEnd(64, 'a').slice(0, 64)
}

const MINERS = [
  'Poolin',
  'F2Pool',
  'AntPool',
  'ViaBTC',
  'Foundry USA',
  'Binance Pool',
  'Luxor',
  'SBI Crypto',
]

const BASE_MS = Date.parse('2026-03-26T12:00:00Z')
const BLOCK_MS = 10 * 60 * 1000

/** Block time for height relative to tip (newest blocks have highest height). */
function timeUtcForHeight(height: number, tipHeight: number) {
  const blocksFromTip = tipHeight - height
  const t = new Date(BASE_MS - blocksFromTip * BLOCK_MS)
  const y = t.getUTCFullYear()
  const mo = String(t.getUTCMonth() + 1).padStart(2, '0')
  const d = String(t.getUTCDate()).padStart(2, '0')
  const h = String(t.getUTCHours()).padStart(2, '0')
  const mi = String(t.getUTCMinutes()).padStart(2, '0')
  const s = String(t.getUTCSeconds()).padStart(2, '0')
  return `${y}-${mo}-${d} ${h}:${mi}:${s} UTC`
}

export function syntheticBlockAtHeight(
  height: number,
  tipHeight: number,
  networkSeed: number,
): BlockMock {
  const v = (height * 17 + networkSeed * 31) % 10000
  const sizeBytes = 1_500_000 + (v * 1000) % 800_000
  const txCount = 2000 + (v % 2000)
  const feeBtc = 0.05 + (v % 500) / 10000
  return {
    hash: makeHash('blk', height),
    height,
    time: timeUtcForHeight(height, tipHeight),
    miner: MINERS[Math.abs(height) % MINERS.length],
    confirmations: 1 + (height % 20),
    sizeBytes,
    txCount,
    feeBtc,
    subsidyBtc: 3.125,
    totalRewardBtc: 3.125 + feeBtc,
    prevHash: makeHash('prev', height - 1),
    nextHash: makeHash('next', height + 1),
    transactions: [],
  }
}

export type BlockSortOrder = 'newest' | 'oldest'

export function getHeightsForPage(
  tipHeight: number,
  page: number,
  pageSize: number,
  order: BlockSortOrder,
): number[] {
  const totalBlocks = tipHeight
  const totalPages = Math.max(1, Math.ceil(totalBlocks / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const out: number[] = []
  if (order === 'newest') {
    const start = totalBlocks - (safePage - 1) * pageSize
    for (let i = 0; i < pageSize; i++) {
      const h = start - i
      if (h >= 1) out.push(h)
    }
  } else {
    const start = (safePage - 1) * pageSize + 1
    for (let i = 0; i < pageSize; i++) {
      const h = start + i
      if (h <= totalBlocks) out.push(h)
    }
  }
  return out
}

export function getBlocksPageMeta(tipHeight: number, pageSize: number) {
  const totalBlocks = tipHeight
  const totalPages = Math.max(1, Math.ceil(totalBlocks / pageSize))
  return { totalBlocks, totalPages }
}

/** Prefer a mock block from the explorer dataset when this height exists; otherwise synthetic. */
export function resolveBlockByHeight(
  net: SummaryNetworkMock,
  height: number,
  networkSeed: number,
): BlockMock {
  const fromMock = Object.values(net.blocksByHash).find((b) => b.height === height)
  if (fromMock) return fromMock
  return syntheticBlockAtHeight(height, net.chainTip.height, networkSeed)
}

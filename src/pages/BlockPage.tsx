import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackToHomeRow from '../components/BackToHomeRow'
import Card from '../components/Card'
import Badge from '../components/Badge'
import JsonViewer from '../components/JsonViewer'
import type { BlockMock, NetworkId } from '../mock/types'
import { resolveBlockByHeight } from '../mock/syntheticBlocks'
import { getSummaryNetwork } from '../mock/mockData'
import { useExplorer } from '../context/useExplorer'
import { formatBtc, formatCompact, formatNumber } from '../utils/format'

const NET_SEED: Record<NetworkId, number> = {
  mainnet: 0,
  testnet: 1,
  signet: 2,
}

export default function BlockPage() {
  const { hash, height: heightStr } = useParams<{ hash?: string; height?: string }>()
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])

  const block: BlockMock | undefined = useMemo(() => {
    if (heightStr) {
      const h = parseInt(heightStr, 10)
      if (
        Number.isFinite(h) &&
        h >= 1 &&
        h <= net.chainTip.height
      ) {
        return resolveBlockByHeight(net, h, NET_SEED[networkId])
      }
      return undefined
    }
    if (hash) return net.blocksByHash[hash]
    return undefined
  }, [hash, heightStr, net, networkId])

  if (!block) {
    return (
      <div className="space-y-4">
        <BackToHomeRow />
        <Card
          title="Block not found"
          right={<span className="text-xs text-[var(--muted)]">Mock dataset</span>}
        >
          <div className="text-sm text-[rgba(226,232,240,0.78)]">
            {heightStr ? (
              <>
                No block found for height{' '}
                <span className="font-semibold">{heightStr}</span>.
              </>
            ) : (
              <>
                No mock block matches <span className="font-semibold">{hash}</span>.
              </>
            )}
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <BackToHomeRow />
      <Card
        title={`Block #${block.height}`}
        right={
          <Badge tone="accent">
            {block.confirmations} conf
          </Badge>
        }
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.18)] p-4">
              <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
                SUMMARY
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Time</span>
                  <span className="font-semibold text-white/90">{block.time}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Miner</span>
                  <span className="font-semibold text-white/90">{block.miner}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Tx count</span>
                  <span className="font-semibold text-white/90">
                    {formatNumber(block.txCount, 0)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Size</span>
                  <span className="font-semibold text-white/90">
                    {formatCompact(block.sizeBytes, ' B')}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Fee</span>
                  <span className="font-semibold text-white/90">{formatBtc(block.feeBtc)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Subsidy</span>
                  <span className="font-semibold text-white/90">{formatBtc(block.subsidyBtc)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Total reward</span>
                  <span className="font-semibold text-white/90">{formatBtc(block.totalRewardBtc)}</span>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.25)] p-3">
                <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
                  CHAIN LINKS
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  {block.height > 1 ? (
                    <Link
                      to={`/block/h/${block.height - 1}`}
                      className="rounded-lg border border-[rgba(110,231,255,0.20)] bg-[rgba(110,231,255,0.08)] px-2 py-1 font-semibold text-[rgba(110,231,255,0.95)] hover:bg-[rgba(110,231,255,0.12)]"
                    >
                      Prev
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-[rgba(148,163,184,0.15)] px-2 py-1 font-semibold text-white/35">
                      Prev
                    </span>
                  )}
                  {block.height < net.chainTip.height ? (
                    <Link
                      to={`/block/h/${block.height + 1}`}
                      className="rounded-lg border border-[rgba(110,231,255,0.20)] bg-[rgba(110,231,255,0.08)] px-2 py-1 font-semibold text-[rgba(110,231,255,0.95)] hover:bg-[rgba(110,231,255,0.12)]"
                    >
                      Next
                    </Link>
                  ) : (
                    <span className="rounded-lg border border-[rgba(148,163,184,0.15)] px-2 py-1 font-semibold text-white/35">
                      Next
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
              RAW JSON (mock)
            </div>
            <div className="mt-2">
              <JsonViewer data={block} />
            </div>
          </div>
        </div>
      </Card>

      <Card
        title="Transactions"
        right={<span className="text-xs text-[rgba(226,232,240,0.62)]">{block.transactions.length} shown</span>}
      >
        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {block.transactions.map((txid) => {
            const tx = net.txsById[txid]
            const tone = tx?.status === 'confirmed' ? 'good' : 'warn'
            return (
              <div
                key={txid}
                className="flex items-center justify-between gap-3 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.18)] px-4 py-3"
              >
                <Link
                  to={`/tx/${txid}`}
                  className="font-semibold text-white/90 hover:underline"
                >
                  {txid}
                </Link>
                <div>
                  <Badge tone={tone ?? 'neutral'}>
                    {tx?.status === 'confirmed' ? 'Confirmed' : 'Mempool'}
                  </Badge>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}


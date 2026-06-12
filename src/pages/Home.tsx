import { useEffect, useMemo, useState } from 'react'
import PredictedBlock from '../components/PredictedBlock'
import LatestBlock from '../components/LatestBlock'
import MempoolSummaryHome from '../components/MempoolSummaryHome'
import Tools from '../components/Tools'
import Summary from '../components/Summary'
import { getSummaryNetwork } from '../mock/mockData'
import type { SummaryNetworkMock } from '../mock/types'
import { useExplorer } from '../context/useExplorer'
import {
  fetchExplorerSummary,
  fetchMempoolInfo,
  type LiveBlock,
  type LiveExplorerSummary,
} from '../utils/bitcoinApi'

const LIVE_SUMMARY_REFRESH_MS = 30000
const LIVE_MEMPOOL_REFRESH_MS = 5000

function toMockBlock(block: LiveBlock): SummaryNetworkMock['latestBlocks'][number] {
  return {
    hash: block.hash,
    height: block.height,
    time: block.time,
    miner: block.miner,
    confirmations: block.confirmations,
    sizeBytes: block.sizeBytes,
    txCount: block.txCount,
    feeBtc: block.feeBtc,
    subsidyBtc: block.subsidyBtc,
    totalRewardBtc: block.totalRewardBtc,
    prevHash: block.prevHash || '',
    nextHash: block.nextHash || '',
    transactions: [],
  }
}

function mergeLiveNetwork(
  net: SummaryNetworkMock,
  liveSummary: LiveExplorerSummary | null,
): SummaryNetworkMock {
  if (!liveSummary) return net

  const avgFeeSatVb = liveSummary.mempoolInfo.totalFeeBtc
    ? (liveSummary.mempoolInfo.totalFeeBtc * 1e8) / Math.max(liveSummary.mempoolInfo.vsizeBytes, 1)
    : (liveSummary.mempoolInfo.mempoolMinFeeBtcPerKvB || 0) * 100000
  const latestBlocks = liveSummary.latestBlocks.length
    ? liveSummary.latestBlocks.map(toMockBlock)
    : net.latestBlocks

  return {
    ...net,
    chainTip: {
      height: liveSummary.node.blocks,
      hash: liveSummary.node.bestBlockHash,
      time: latestBlocks[0]?.time || net.chainTip.time,
    },
    mempoolSummary: {
      ...net.mempoolSummary,
      txCount: liveSummary.mempoolInfo.txCount,
      vsizeBytes: liveSummary.mempoolInfo.vsizeBytes,
      avgFeeSatVb,
    },
    latestBlocks,
    predictedNextBlock: {
      ...net.predictedNextBlock,
      expectedFeeBtc: liveSummary.mempoolInfo.totalFeeBtc ?? net.predictedNextBlock.expectedFeeBtc,
      expectedTotalRewardBtc:
        (liveSummary.mempoolInfo.totalFeeBtc ?? net.predictedNextBlock.expectedFeeBtc) +
        net.predictedNextBlock.expectedSubsidyBtc,
    },
  }
}

export default function Home() {
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])
  const [liveSummary, setLiveSummary] = useState<LiveExplorerSummary | null>(null)
  const [liveError, setLiveError] = useState<string | null>(null)
  const [isLiveLoading, setIsLiveLoading] = useState(true)

  useEffect(() => {
    let ignore = false
    let isRefreshingSummary = false

    const refreshLiveSummary = () => {
      if (isRefreshingSummary) return
      isRefreshingSummary = true
      fetchExplorerSummary()
      .then((summary) => {
        if (ignore) return
        setLiveSummary(summary)
        setLiveError(null)
      })
      .catch((error) => {
        if (ignore) return
        console.error('Failed to load Bitcoin RPC summary:', error)
        setLiveError(error instanceof Error ? error.message : 'Live API unavailable')
      })
      .finally(() => {
        if (!ignore) setIsLiveLoading(false)
        isRefreshingSummary = false
      })
    }

    refreshLiveSummary()
    const intervalId = window.setInterval(refreshLiveSummary, LIVE_SUMMARY_REFRESH_MS)

    return () => {
      ignore = true
      window.clearInterval(intervalId)
    }
  }, [])

  useEffect(() => {
    let ignore = false
    let isRefreshingMempool = false

    const refreshMempoolInfo = () => {
      if (isRefreshingMempool) return
      isRefreshingMempool = true
      fetchMempoolInfo()
        .then((mempoolInfo) => {
          if (ignore) return
          setLiveSummary((summary) =>
            summary
              ? {
                  ...summary,
                  mempoolInfo,
                }
              : summary,
          )
        })
        .catch((error) => {
          if (!ignore) {
            console.error('Failed to refresh mempool info:', error)
          }
        })
        .finally(() => {
          isRefreshingMempool = false
        })
    }

    const intervalId = window.setInterval(refreshMempoolInfo, LIVE_MEMPOOL_REFRESH_MS)

    return () => {
      ignore = true
      window.clearInterval(intervalId)
    }
  }, [])

  const displayNet = useMemo(
    () => mergeLiveNetwork(net, liveSummary),
    [net, liveSummary],
  )

  return (
    <div className="space-y-4 pb-2">
      <Summary
        net={displayNet}
        liveSummary={liveSummary}
        liveError={liveError}
        isLiveLoading={isLiveLoading}
      />
      <PredictedBlock net={displayNet} liveSummary={liveSummary} />
      <LatestBlock net={displayNet} isLive={Boolean(liveSummary)} />
      <MempoolSummaryHome net={displayNet} isLive={Boolean(liveSummary)} />
      <Tools />
    </div>
  )
}

export type BlockchainInfo = {
  chain: string
  blocks: number
  headers: number
  bestblockhash: string
  difficulty: number
  verificationprogress: number
  initialblockdownload: boolean
  size_on_disk: number
  pruned: boolean
  warnings: string[]
}

export type LiveBlock = {
  hash: string
  height: number
  time: string
  medianTime: string | null
  confirmations: number
  sizeBytes: number
  strippedSizeBytes?: number
  weightUnits?: number
  txCount: number
  feeBtc: number
  subsidyBtc: number
  totalRewardBtc: number
  prevHash: string | null
  nextHash: string | null
  miner: string
}

export type SmartFeeEstimate = {
  target: number
  btcPerKvB: number | null
  satVb: number | null
  errors: string[]
}

export type LiveExplorerSummary = {
  node: {
    chain: string
    blocks: number
    headers: number
    bestBlockHash: string
    difficulty: number
    verificationProgress: number
    initialBlockDownload: boolean
    sizeOnDisk: number
    pruned: boolean
    warnings: string[]
    version: number
    subversion: string
    connections: number
  }
  blockchainInfo: BlockchainInfo
  networkInfo: unknown
  mempoolInfo: {
    txCount: number
    vsizeBytes: number
    usageBytes: number
    totalFeeBtc: number | null
    mempoolMinFeeBtcPerKvB: number
    minRelayTxFeeBtcPerKvB: number
  }
  miningInfo: {
    blocks: number
    currentblockweight?: number
    currentblocktx?: number
    difficulty: number
    networkhashps?: number
    pooledtx?: number
    chain: string
    warnings?: string[]
  } | null
  txoutSetInfo: {
    height: number
    bestblock: string
    transactions: number
    txouts: number
    bogosize: number
    disk_size?: number
    total_amount: number
  } | null
  smartFees: SmartFeeEstimate[]
  latestBlocks: LiveBlock[]
}

export type LiveMempoolInfo = LiveExplorerSummary['mempoolInfo']

type BitcoinApiEnvelope<T> = {
  success: boolean
  data?: T
  error?: string
}

type BitcoinRpcEnvelope<T> = {
  result: T
  error: unknown
  id: string
}

const API_BASE_URL =
  import.meta.env.VITE_BITCOIN_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:3000`

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

async function fetchBitcoinApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error(`Backend API request failed: ${response.status}`)
  }

  const data: unknown = await response.json()

  if (isRecord(data) && typeof data.success === 'boolean') {
    const envelope = data as BitcoinApiEnvelope<T>
    if (!envelope.success || envelope.data === undefined) {
      throw new Error(envelope.error || 'Backend API request failed')
    }

    return envelope.data
  }

  if (isRecord(data) && 'result' in data) {
    return (data as BitcoinRpcEnvelope<T>).result
  }

  return data as T
}

export async function fetchBlockchainInfo() {
  return fetchBitcoinApi<BlockchainInfo>('/api/bitcoin/blockchain-info')
}

export async function fetchExplorerSummary() {
  return fetchBitcoinApi<LiveExplorerSummary>('/api/bitcoin/summary')
}

export async function fetchMempoolInfo() {
  const mempoolInfo = await fetchBitcoinApi<{
    size: number
    bytes: number
    usage: number
    total_fee?: number
    mempoolminfee: number
    minrelaytxfee: number
  }>('/api/bitcoin/mempool-info')

  return {
    txCount: mempoolInfo.size,
    vsizeBytes: mempoolInfo.bytes,
    usageBytes: mempoolInfo.usage,
    totalFeeBtc: mempoolInfo.total_fee ?? null,
    mempoolMinFeeBtcPerKvB: mempoolInfo.mempoolminfee,
    minRelayTxFeeBtcPerKvB: mempoolInfo.minrelaytxfee,
  } satisfies LiveMempoolInfo
}

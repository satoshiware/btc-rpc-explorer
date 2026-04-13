export type NetworkId = 'mainnet' | 'testnet' | 'signet'

export type ConfirmationStatus = 'confirmed' | 'mempool'

export type ScriptType =
  | 'p2pkh'
  | 'p2wpkh'
  | 'p2wsh'
  | 'p2sh-p2wpkh'
  | 'p2sh-p2wsh'

export interface TxInputMock {
  prevTxid: string
  vout: number
  scriptType: ScriptType
  amountBtc: number
  sequence: number
}

export interface TxOutputMock {
  valueBtc: number
  scriptType: ScriptType
  address: string
}

export interface TxMock {
  txid: string
  version: number
  lockTime: number
  sizeBytes: number
  vsizeBytes: number
  weightUnits: number
  feeBtc: number
  feeRateBtcPerKvB: number
  status: ConfirmationStatus
  blockHeight?: number
  blockTime?: string
  inputs: TxInputMock[]
  outputs: TxOutputMock[]
}

export interface BlockMock {
  hash: string
  height: number
  time: string
  miner: string
  confirmations: number
  sizeBytes: number
  txCount: number
  feeBtc: number
  subsidyBtc: number
  totalRewardBtc: number
  prevHash: string
  nextHash: string
  transactions: string[] // txids
}

export interface AddressMock {
  address: string
  scriptType: ScriptType
  balanceBtc: number
  receivedBtc: number
  sentBtc: number
  txCount: number
  firstSeenTime: string
  lastSeenTime: string
  history?: Array<{
    txid: string
    time: string
    deltaBtc: number
  }>
}

export interface SummaryNetworkMock {
  id: NetworkId
  name: string
  chainTip: {
    height: number
    hash: string
    time: string
  }
  mempoolSummary: {
    txCount: number
    vsizeBytes: number
    avgFeeSatVb: number
    ageBuckets: Array<{ label: string; count: number; avgFeeSatVb: number }>
  }
  predictedNextBlock: {
    etaSeconds: number
    expectedFeeBtc: number
    expectedSubsidyBtc: number
    expectedTotalRewardBtc: number
    confidence: number
    hash: string
  }
  latestBlocks: BlockMock[]
  txsById: Record<string, TxMock>
  blocksByHash: Record<string, BlockMock>
  addressesById: Record<string, AddressMock>
}

export interface ApiEndpointMock {
  id: string
  method: 'GET'
  path: string
  description: string
  sampleResponse: unknown
}


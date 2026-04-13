import type {
  AddressMock,
  ApiEndpointMock,
  BlockMock,
  SummaryNetworkMock,
  NetworkId,
  TxMock,
} from './types'

const makeHash = (prefix: string, n: number) =>
  `${prefix}${n}`.padEnd(64, 'a').slice(0, 64)

const MAINNET_ID: NetworkId = 'mainnet'
const TESTNET_ID: NetworkId = 'testnet'
const SIGNET_ID: NetworkId = 'signet'

const apiEndpoints: ApiEndpointMock[] = [
  {
    id: 'api-stats',
    method: 'GET',
    path: '/api/v1/stats',
    description: 'Return mempool + network summary cards',
    sampleResponse: {
      network: 'mainnet',
      mempoolSummary: { txCount: 607, avgFeeSatVb: 32.1 },
    },
  },
  {
    id: 'api-block-height',
    method: 'GET',
    path: '/api/v1/block/:height',
    description: 'Return a block by height (mock)',
    sampleResponse: {
      height: 870000,
      hash: '000...mock',
      txCount: 1234,
    },
  },
  {
    id: 'api-tx-id',
    method: 'GET',
    path: '/api/v1/tx/:txid',
    description: 'Return a transaction by txid (mock)',
    sampleResponse: {
      txid: 'txid-123',
      feeBtc: 0.00012,
      status: 'confirmed',
    },
  },
  {
    id: 'api-address',
    method: 'GET',
    path: '/api/v1/address/:address',
    description: 'Return an address summary plus optional history (mock)',
    sampleResponse: {
      address: 'bc1q-demo-address',
      balanceBtc: 1.234,
      txCount: 42,
    },
  },
]

function buildNetwork(networkId: NetworkId, seed: number): SummaryNetworkMock {
  const chainTipHeight = 870000 + seed * 10
  const chainTipTime = `2026-03-26 12:${(10 + seed).toString().padStart(2, '0')}:00 UTC`

  const blocks: BlockMock[] = [
    {
      hash: makeHash('block-hash-', 1 + seed),
      height: chainTipHeight - 0,
      time: chainTipTime,
      miner: 'Poolin',
      confirmations: 6,
      sizeBytes: 2_310_000 + seed * 2000,
      txCount: 3880 + seed * 12,
      feeBtc: 0.321 + seed * 0.001,
      subsidyBtc: 3.125,
      totalRewardBtc: 3.446 + seed * 0.001,
      prevHash: makeHash('block-hash-', 0 + seed),
      nextHash: makeHash('block-hash-', 2 + seed),
      transactions: ['txid-123', 'txid-456', 'txid-789'],
    },
    {
      hash: makeHash('block-hash-', 2 + seed),
      height: chainTipHeight - 1,
      time: `2026-03-26 12:${(9 + seed).toString().padStart(2, '0')}:05 UTC`,
      miner: 'F2Pool',
      confirmations: 5,
      sizeBytes: 2_280_000 + seed * 2200,
      txCount: 3610 + seed * 14,
      feeBtc: 0.298 + seed * 0.0012,
      subsidyBtc: 3.125,
      totalRewardBtc: 3.423 + seed * 0.0012,
      prevHash: makeHash('block-hash-', 1 + seed),
      nextHash: makeHash('block-hash-', 3 + seed),
      transactions: ['txid-456', 'txid-999'],
    },
    {
      hash: makeHash('block-hash-', 3 + seed),
      height: chainTipHeight - 2,
      time: `2026-03-26 12:${(8 + seed).toString().padStart(2, '0')}:14 UTC`,
      miner: 'AntPool',
      confirmations: 4,
      sizeBytes: 2_190_000 + seed * 2100,
      txCount: 3090 + seed * 10,
      feeBtc: 0.256 + seed * 0.0011,
      subsidyBtc: 3.125,
      totalRewardBtc: 3.381 + seed * 0.0011,
      prevHash: makeHash('block-hash-', 2 + seed),
      nextHash: makeHash('block-hash-', 4 + seed),
      transactions: ['txid-789', 'txid-777'],
    },
    {
      hash: makeHash('block-hash-', 4 + seed),
      height: chainTipHeight - 3,
      time: `2026-03-26 12:${(7 + seed).toString().padStart(2, '0')}:25 UTC`,
      miner: 'ViaBTC',
      confirmations: 3,
      sizeBytes: 2_050_000 + seed * 1900,
      txCount: 2750 + seed * 9,
      feeBtc: 0.212 + seed * 0.0009,
      subsidyBtc: 3.125,
      totalRewardBtc: 3.337 + seed * 0.0009,
      prevHash: makeHash('block-hash-', 3 + seed),
      nextHash: makeHash('block-hash-', 5 + seed),
      transactions: ['txid-777', 'txid-888'],
    },
  ]

  const txs: TxMock[] = [
    {
      txid: 'txid-123',
      version: 2,
      lockTime: 0,
      sizeBytes: 148,
      vsizeBytes: 126,
      weightUnits: 502,
      feeBtc: 0.00012 + seed * 0.00001,
      feeRateBtcPerKvB: 0.00095 + seed * 0.00005,
      status: 'confirmed',
      blockHeight: blocks[0].height,
      blockTime: blocks[0].time,
      inputs: [
        {
          prevTxid: 'prev-txid-a',
          vout: 0,
          scriptType: 'p2wpkh',
          amountBtc: 0.125 + seed * 0.001,
          sequence: 0xfffffffe,
        },
      ],
      outputs: [
        {
          valueBtc: 0.124 - (0.00012 + seed * 0.00001),
          scriptType: 'p2wpkh',
          address: 'bc1q-demo-address-1',
        },
      ],
    },
    {
      txid: 'txid-456',
      version: 1,
      lockTime: 0,
      sizeBytes: 220,
      vsizeBytes: 190,
      weightUnits: 740,
      feeBtc: 0.00018 + seed * 0.00002,
      feeRateBtcPerKvB: 0.00105 + seed * 0.00004,
      status: 'confirmed',
      blockHeight: blocks[1].height,
      blockTime: blocks[1].time,
      inputs: [
        {
          prevTxid: 'prev-txid-b',
          vout: 1,
          scriptType: 'p2sh-p2wpkh',
          amountBtc: 0.42 + seed * 0.002,
          sequence: 0xfffffffd,
        },
      ],
      outputs: [
        {
          valueBtc: 0.419 - (0.00018 + seed * 0.00002),
          scriptType: 'p2wpkh',
          address: 'bc1q-demo-address-2',
        },
      ],
    },
    {
      txid: 'txid-789',
      version: 2,
      lockTime: 0,
      sizeBytes: 320,
      vsizeBytes: 280,
      weightUnits: 1200,
      feeBtc: 0.00026 + seed * 0.00002,
      feeRateBtcPerKvB: 0.00122 + seed * 0.00004,
      status: 'confirmed',
      blockHeight: blocks[2].height,
      blockTime: blocks[2].time,
      inputs: [
        {
          prevTxid: 'prev-txid-c',
          vout: 2,
          scriptType: 'p2pkh',
          amountBtc: 1.2 + seed * 0.003,
          sequence: 0xfffffffe,
        },
      ],
      outputs: [
        {
          valueBtc: 1.199 - (0.00026 + seed * 0.00002),
          scriptType: 'p2pkh',
          address: '1-demo-address-3',
        },
      ],
    },
    {
      txid: 'txid-999',
      version: 1,
      lockTime: 0,
      sizeBytes: 180,
      vsizeBytes: 160,
      weightUnits: 650,
      feeBtc: 0.00011 + seed * 0.00001,
      feeRateBtcPerKvB: 0.00088 + seed * 0.00003,
      status: 'mempool',
      inputs: [
        {
          prevTxid: 'prev-txid-d',
          vout: 0,
          scriptType: 'p2wpkh',
          amountBtc: 0.06 + seed * 0.001,
          sequence: 0xfffffffd,
        },
      ],
      outputs: [
        {
          valueBtc: 0.0595 - (0.00011 + seed * 0.00001),
          scriptType: 'p2wpkh',
          address: 'bc1q-demo-address-2',
        },
      ],
    },
  ]

  const addresses: AddressMock[] = [
    {
      address: 'bc1q-demo-address-1',
      scriptType: 'p2wpkh',
      balanceBtc: 0.124 + seed * 0.001,
      receivedBtc: 0.124 + seed * 0.001,
      sentBtc: 0,
      txCount: 1 + seed,
      firstSeenTime: '2026-03-01 10:00 UTC',
      lastSeenTime: blocks[0].time,
      history: [
        { txid: 'txid-123', time: blocks[0].time, deltaBtc: 0.124 },
      ],
    },
    {
      address: 'bc1q-demo-address-2',
      scriptType: 'p2wpkh',
      balanceBtc: 0.418 + seed * 0.002,
      receivedBtc: 0.418 + seed * 0.002,
      sentBtc: 0.00011 + seed * 0.00001,
      txCount: 2 + seed,
      firstSeenTime: '2026-03-08 09:12 UTC',
      lastSeenTime: blocks[1].time,
      history: [
        { txid: 'txid-456', time: blocks[1].time, deltaBtc: 0.419 },
        { txid: 'txid-999', time: '2026-03-26 12:31 UTC', deltaBtc: -0.00061 },
      ],
    },
    {
      address: '1-demo-address-3',
      scriptType: 'p2pkh',
      balanceBtc: 1.199 + seed * 0.003,
      receivedBtc: 1.2 + seed * 0.003,
      sentBtc: 0.00026 + seed * 0.00002,
      txCount: 1 + seed,
      firstSeenTime: '2026-03-14 15:33 UTC',
      lastSeenTime: blocks[2].time,
      history: [{ txid: 'txid-789', time: blocks[2].time, deltaBtc: 1.199 }],
    },
  ]

  const byTx: Record<string, TxMock> = Object.fromEntries(
    txs.map((t) => [t.txid, t]),
  )
  const byBlockHash: Record<string, BlockMock> = Object.fromEntries(
    blocks.map((b) => [b.hash, b]),
  )
  const byAddress: Record<string, AddressMock> = Object.fromEntries(
    addresses.map((a) => [a.address, a]),
  )

  const summaryNetwork: SummaryNetworkMock = {
    id: networkId,
    name: networkId === MAINNET_ID ? 'Mainnet' : networkId === TESTNET_ID ? 'Testnet' : 'Signet',
    chainTip: {
      height: chainTipHeight,
      hash: makeHash(`${networkId}-hash-`, 44 + seed),
      time: chainTipTime,
    },
    mempoolSummary: {
      txCount: 607 + seed * 10,
      vsizeBytes: 15_100_000 + seed * 50_000,
      avgFeeSatVb: 32.1 + seed * 1.2,
      ageBuckets: [
        { label: '<= 1h', count: 210 + seed * 5, avgFeeSatVb: 44.1 + seed },
        { label: '1-24h', count: 218 + seed * 6, avgFeeSatVb: 29.2 + seed * 0.8 },
        { label: '24-72h', count: 102 + seed * 3, avgFeeSatVb: 21.5 + seed * 0.7 },
      ],
    },
    predictedNextBlock: {
      etaSeconds: 802 + seed * 25,
      expectedFeeBtc: 0.468 + seed * 0.01,
      expectedSubsidyBtc: 3.125,
      expectedTotalRewardBtc: 3.593 + seed * 0.01,
      confidence: 0.821 + seed * 0.01,
      hash: makeHash('predicted-block-', seed + 31),
    },
    latestBlocks: blocks,
    txsById: byTx,
    blocksByHash: byBlockHash,
    addressesById: byAddress,
  }

  return summaryNetwork
}

const mainnet = buildNetwork(MAINNET_ID, 0)
const testnet = buildNetwork(TESTNET_ID, 1)
const signet = buildNetwork(SIGNET_ID, 2)

export const networks: Record<NetworkId, SummaryNetworkMock> = {
  mainnet,
  testnet,
  signet,
}

export function getSummaryNetwork(networkId: NetworkId): SummaryNetworkMock {
  return networks[networkId]
}

export const getApiEndpoints = () => apiEndpoints


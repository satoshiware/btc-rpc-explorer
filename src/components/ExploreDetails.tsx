import { useMemo, useState, type ReactNode } from 'react'
import Card, { cardSectionTitleClassName } from './Card'
import { JsonSyntax } from './ApiExplorerMock'

const panel =
  'rounded-2xl border border-[var(--net-panel-border)] bg-[var(--net-panel-bg)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] md:p-5'

const th =
  'whitespace-nowrap px-3 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wide text-[var(--latest-th)]'
const td = 'border-t border-[var(--latest-row-border)] px-3 py-2.5 text-sm text-[var(--latest-table-text)]'
const labelSm =
  'text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--net-label)]'

const APP_CONFIG_MOCK = {
  privacyMode: true,
  slowDeviceMode: false,
  demoSite: false,
  rpcConcurrency: 10,
  addressApi: 'electrum',
  ipStackComApiAccessKey: false,
  mapBoxComApiAccessKey: false,
  redisCache: false,
  noInMemoryRpcCache: false,
}

const CACHE_SIZES_MOCK = {
  misc: { size: 0 },
  rpc: { size: 1_024_000 },
  electrum: { size: 512_000 },
}

const RPC_STATS_MOCK = [
  {
    method: 'getnetworkinfo',
    count: 207_963,
    timeS: 412.3,
    avgMs: 1.98,
    success: 13,
    fail: 207_950,
    rate: 0,
  },
  {
    method: 'getblockchaininfo',
    count: 208_437,
    timeS: 521.8,
    avgMs: 2.5,
    success: 487,
    fail: 207_950,
    rate: 0.2,
  },
  {
    method: 'getblockstats',
    count: 62_194,
    timeS: 88.2,
    avgMs: 1.42,
    success: 62_194,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getindexinfo',
    count: 12_400,
    timeS: 19.4,
    avgMs: 1.56,
    success: 12_400,
    fail: 0,
    rate: 100,
  },
  {
    method: 'gettxoutsetinfo',
    count: 3,
    timeS: 8421.2,
    avgMs: 2_807_066,
    success: 3,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getmempoolinfo',
    count: 98_120,
    timeS: 112.4,
    avgMs: 1.15,
    success: 98_120,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getmininginfo',
    count: 41_200,
    timeS: 62.1,
    avgMs: 1.51,
    success: 41_200,
    fail: 0,
    rate: 100,
  },
  {
    method: 'estimatesmartfee',
    count: 18_900,
    timeS: 28.7,
    avgMs: 1.52,
    success: 18_900,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getnetworkhashps',
    count: 22_100,
    timeS: 31.2,
    avgMs: 1.41,
    success: 22_100,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getblockhash',
    count: 156_000,
    timeS: 198.4,
    avgMs: 1.27,
    success: 156_000,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getblockheader',
    count: 89_400,
    timeS: 101.2,
    avgMs: 1.13,
    success: 89_400,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getblock',
    count: 234_500,
    timeS: 412.8,
    avgMs: 1.76,
    success: 234_500,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getrawtransaction',
    count: 512_300,
    timeS: 620.1,
    avgMs: 1.21,
    success: 512_300,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getblocktemplate',
    count: 1_820,
    timeS: 9.4,
    avgMs: 5.16,
    success: 1_820,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getpeerinfo',
    count: 44_200,
    timeS: 58.3,
    avgMs: 1.32,
    success: 44_200,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getdeploymentinfo',
    count: 6_100,
    timeS: 8.9,
    avgMs: 1.46,
    success: 6_100,
    fail: 0,
    rate: 100,
  },
  {
    method: 'uptime',
    count: 98_000,
    timeS: 12.1,
    avgMs: 0.12,
    success: 98_000,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getnettotals',
    count: 12_400,
    timeS: 14.8,
    avgMs: 1.19,
    success: 12_400,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getrawmempool',
    count: 76_800,
    timeS: 92.4,
    avgMs: 1.2,
    success: 76_800,
    fail: 0,
    rate: 100,
  },
  {
    method: 'getchaintxstats',
    count: 2_400,
    timeS: 18.2,
    avgMs: 7.58,
    success: 2_400,
    fail: 0,
    rate: 100,
  },
]

const ELECTRUM_ACTIONS_MOCK = [
  { action: 'connect', count: 0, first: '—', last: '—' },
  {
    action: 'disconnect',
    count: 1_001,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
  },
  {
    action: 'error',
    count: 2_001,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
  },
]

const CACHE_STATS_MOCK = {
  cache: 'memory',
  try: 73_172,
  hit: 3_721,
  hitPct: 5.085,
  miss: 69_451,
  missPct: 94.915,
  err: 0,
  errPct: 0,
}

const ERROR_STATS_MOCK = [
  {
    id: '3ufhwehe',
    count: 1,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
    payload: {
      configDir: '/var/lib/btc-explorer/config',
      desc: 'Unable to scan directory',
      errorMsg: 'ENOENT: no such file or directory',
    },
  },
  {
    id: '937gf47dsyde',
    count: 2_001,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
    payload: {
      host: 'az-electrum.local',
      port: 51001,
      protocol: 'tcp',
      errorMsg: 'EHOSTUNREACH / ECONNREFUSED',
    },
  },
  {
    id: '120387rygxx231gwe40',
    count: 1,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
    payload: {
      errorMsg: 'EHOSTUNREACH',
    },
  },
  {
    id: '31207ugf4e0fed',
    count: 1,
    first: '2 months, 19 days ago',
    last: '2 months, 19 days ago',
    payload: {
      electrumServers: '[object Object]',
      errorMsg: 'Connection reset',
    },
  },
]

function formatInt(n: number) {
  return n.toLocaleString('en-US')
}

function SuccessFail({ s, f }: { s: number; f: number }) {
  return (
    <span className="tabular-nums">
      <span className="text-emerald-400">{formatInt(s)}</span>
      <span className="text-[var(--muted)]"> / </span>
      <span className="text-red-400">{formatInt(f)}</span>
    </span>
  )
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-3 text-base font-semibold tracking-tight text-[var(--text-h)]">
      {children}
    </h2>
  )
}

export default function ExploreDetails() {
  const [tab, setTab] = useState<'details' | 'json'>('details')

  const fullJson = useMemo(
    () => ({
      basics: {
        uptime: '2 months, 19 days',
        nodeVersion: 'v18.19.0',
        nodeEnv: 'development',
      },
      appConfig: APP_CONFIG_MOCK,
      memoryStats: {
        heapSizeMb: 83.43,
        usedHeapMb: 80.48,
        heapLimitGb: 1.05,
        physicalMb: 82.67,
        availableMb: 964.53,
      },
      cacheStats: CACHE_STATS_MOCK,
      cacheSizes: CACHE_SIZES_MOCK,
      rpcStats: RPC_STATS_MOCK,
      electrumActions: ELECTRUM_ACTIONS_MOCK,
      errorStats: ERROR_STATS_MOCK,
    }),
    [],
  )

  return (
    <div className="space-y-4">
      <Card title="Explore Details" titleClassName={cardSectionTitleClassName}>
        <p className="mb-6 text-sm text-[var(--muted)] md:text-base">
          Node diagnostics, RPC performance, caches, and Electrum health (mock
          data).
        </p>

        <div className="mb-4 flex items-end gap-2 border-b border-[var(--net-separator)]">
          <button
            type="button"
            onClick={() => setTab('details')}
            className={[
              'rounded-t-md px-3 py-1.5 text-xs font-semibold transition-colors',
              tab === 'details'
                ? 'border border-b-0 border-[var(--border)] bg-[var(--node-tab-active-bg)] text-[var(--node-tab-active-text)]'
                : 'text-[var(--link)] hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]',
            ].join(' ')}
          >
            Details
          </button>
          <button
            type="button"
            onClick={() => setTab('json')}
            className={[
              'px-3 py-1.5 text-xs font-semibold transition-colors',
              tab === 'json'
                ? 'rounded-t-md border border-b-0 border-[var(--border)] bg-[var(--node-tab-active-bg)] text-[var(--node-tab-active-text)]'
                : 'text-[var(--link)] hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]',
            ].join(' ')}
          >
            JSON
          </button>
        </div>

        {tab === 'json' ? (
          <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-4">
            <JsonSyntax data={fullJson} />
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <SectionTitle>Basics</SectionTitle>
              <div className={panel}>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                  {[
                    { label: 'Uptime', value: '2 months, 19 days' },
                    { label: 'Node version', value: 'v18.19.0' },
                    { label: 'Node env', value: 'development' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className={labelSm}>{row.label}</div>
                      <div className="mt-2 text-lg font-semibold text-[var(--stat-value)]">
                        {row.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <SectionTitle>App config</SectionTitle>
              <div className={`${panel} overflow-x-auto`}>
                <JsonSyntax data={APP_CONFIG_MOCK} />
              </div>
            </div>

            <div>
              <SectionTitle>Memory stats</SectionTitle>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>Heap size</th>
                      <th className={th}>Used heap</th>
                      <th className={th}>Heap limit</th>
                      <th className={th}>Physical size</th>
                      <th className={th}>Available size</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[var(--latest-table-row)]">
                      <td className={`${td} font-medium tabular-nums`}>83.43 MB</td>
                      <td className={`${td} font-medium tabular-nums`}>80.48 MB</td>
                      <td className={`${td} font-medium tabular-nums`}>1.05 GB</td>
                      <td className={`${td} font-medium tabular-nums`}>82.67 MB</td>
                      <td className={`${td} font-medium tabular-nums`}>
                        964.53 MB
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <SectionTitle>Cache stats</SectionTitle>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>Cache</th>
                      <th className={th}>Try</th>
                      <th className={th}>Hit</th>
                      <th className={th}>Miss</th>
                      <th className={th}>Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[var(--latest-table-row)]">
                      <td className={`${td} font-medium`}>
                        {CACHE_STATS_MOCK.cache}
                      </td>
                      <td className={`${td} tabular-nums`}>
                        {formatInt(CACHE_STATS_MOCK.try)}
                      </td>
                      <td className={`${td} tabular-nums`}>
                        {formatInt(CACHE_STATS_MOCK.hit)}{' '}
                        <span className="text-[var(--muted)]">
                          ({CACHE_STATS_MOCK.hitPct.toFixed(3)} %)
                        </span>
                      </td>
                      <td className={`${td} tabular-nums`}>
                        {formatInt(CACHE_STATS_MOCK.miss)}{' '}
                        <span className="text-[var(--muted)]">
                          ({CACHE_STATS_MOCK.missPct.toFixed(3)} %)
                        </span>
                      </td>
                      <td className={`${td} tabular-nums`}>
                        {CACHE_STATS_MOCK.err}{' '}
                        <span className="text-[var(--muted)]">
                          ({CACHE_STATS_MOCK.errPct.toFixed(3)} %)
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <SectionTitle>Cache sizes</SectionTitle>
              <div className={`${panel} overflow-x-auto`}>
                <JsonSyntax data={CACHE_SIZES_MOCK} />
              </div>
            </div>

            <div>
              <SectionTitle>RPC stats</SectionTitle>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>Method</th>
                      <th className={`${th} text-right`}>Count</th>
                      <th className={`${th} text-right`}>Time (s)</th>
                      <th className={`${th} text-right`}>Avg time (ms)</th>
                      <th className={`${th} text-right`}>Successes / failures</th>
                      <th className={`${th} text-right`}>Success rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {RPC_STATS_MOCK.map((row) => (
                      <tr
                        key={row.method}
                        className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)]"
                      >
                        <td className={`${td} font-mono text-[var(--link)]`}>
                          {row.method}
                        </td>
                        <td className={`${td} text-right tabular-nums`}>
                          {formatInt(row.count)}
                        </td>
                        <td className={`${td} text-right tabular-nums`}>
                          {row.timeS.toLocaleString('en-US', {
                            maximumFractionDigits: 1,
                          })}
                        </td>
                        <td className={`${td} text-right tabular-nums`}>
                          {row.avgMs.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                          })}
                        </td>
                        <td className={`${td} text-right`}>
                          <SuccessFail s={row.success} f={row.fail} />
                        </td>
                        <td
                          className={`${td} text-right tabular-nums ${
                            row.rate >= 99
                              ? 'text-emerald-400'
                              : row.rate <= 1
                                ? 'text-red-400/90'
                                : 'text-amber-400'
                          }`}
                        >
                          {row.rate}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <SectionTitle>Electrum stats</SectionTitle>
              <div className="mb-6 overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>Action</th>
                      <th className={`${th} text-right`}>Count</th>
                      <th className={th}>First seen</th>
                      <th className={th}>Last seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ELECTRUM_ACTIONS_MOCK.map((row) => (
                      <tr
                        key={row.action}
                        className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)]"
                      >
                        <td className={`${td} font-mono`}>{row.action}</td>
                        <td className={`${td} text-right tabular-nums`}>
                          {formatInt(row.count)}
                        </td>
                        <td className={td}>{row.first}</td>
                        <td className={td}>{row.last}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                Electrum RPC (sample)
              </p>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>RPC</th>
                      <th className={`${th} text-right`}>Count</th>
                      <th className={`${th} text-right`}>Time (s)</th>
                      <th className={`${th} text-right`}>Avg time (ms)</th>
                      <th className={`${th} text-right`}>Successes / failures</th>
                      <th className={`${th} text-right`}>Success rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[var(--latest-table-row)]">
                      <td
                        colSpan={6}
                        className="border-t border-[var(--latest-row-border)] px-3 py-6 text-center text-sm text-[var(--muted)]"
                      >
                        No electrum RPC samples in this snapshot.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div>
              <SectionTitle>Error stats</SectionTitle>
              <div className="overflow-x-auto rounded-2xl border border-[var(--latest-wrap-border)] bg-[var(--latest-table-wrap)] p-1">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="bg-[var(--latest-table-head)]">
                      <th className={th}>Error</th>
                      <th className={`${th} text-right`}>Count</th>
                      <th className={th}>First seen</th>
                      <th className={th}>Last seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ERROR_STATS_MOCK.map((row) => (
                      <tr
                        key={row.id}
                        className="border-t border-[var(--latest-row-border)] bg-[var(--latest-table-row)] align-top"
                      >
                        <td className={`${td} max-w-md`}>
                          <div className="mb-1 font-mono text-xs text-[var(--link)]">
                            {row.id}
                          </div>
                          <div className="space-y-1 rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 text-xs">
                            <JsonSyntax data={row.payload} />
                          </div>
                        </td>
                        <td className={`${td} text-right tabular-nums`}>
                          {formatInt(row.count)}
                        </td>
                        <td className={`${td} whitespace-nowrap`}>{row.first}</td>
                        <td className={`${td} whitespace-nowrap`}>{row.last}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

import { useMemo, useState, type ReactNode } from 'react'
import type { ApiEndpointMock } from '../mock/types'
import Card from './Card'
import JsonViewer from './JsonViewer'

const RPC_METHODS: Array<{ id: string; label: string; data: Record<string, unknown> }> = [
  {
    id: 'getblockchaininfo',
    label: 'getblockchaininfo',
    data: {
      chain: 'micro',
      blocks: 826516,
      headers: 826516,
      bestblockhash:
        '00000000000000015558052b7bc74c6ff3ef4571d5e0cfb2835c05a7649040f59a',
      difficulty: 8306474.854267713,
      time: 1775499327,
      mediantime: 1775499106,
      verificationprogress: 1,
      initialblockdownload: false,
      chainwork:
        '000000000000000000000000000000000000000000000001e4a6e7f96969c2299d',
      size_on_disk: 427625127,
      pruned: false,
      warnings: '',
    },
  },
  {
    id: 'getnettotals',
    label: 'getnettotals',
    data: {
      totalbytesrecv: 4_128_901_234,
      totalbytessent: 32_456_789_012,
      timemillis: 1775499327000,
      uploadtarget: null,
    },
  },
  {
    id: 'getnetworkinfo',
    label: 'getnetworkinfo',
    data: {
      version: 220000,
      subversion: '/Satoshi:22.0.0/',
      protocolversion: 70016,
      connections: 50,
      networkactive: true,
      relayfee: 0.00001,
      localaddresses: [],
    },
  },
  {
    id: 'getindexinfo',
    label: 'getindexinfo',
    data: {
      txindex: {
        synced: true,
        best_block_height: 826516,
      },
      basicblockfilterindex: {
        synced: true,
        best_block_height: 826516,
      },
    },
  },
]

/** Pretty-printed JSON string — same formatting `JSON.stringify` uses in browsers (2-space indent). */
function formatJson(data: unknown) {
  return JSON.stringify(data, null, 2)
}

function highlightJsonLine(line: string): ReactNode {
  const kv = /^(\s*)("(?:[^"\\]|\\.)*")\s*:\s*(.*)$/.exec(line)
  if (kv) {
    const [, indent, key, valuePart] = kv
    return (
      <>
        <span className="text-[var(--json-syntax-indent)]">{indent}</span>
        <span className="text-[var(--json-syntax-key)]">{key}</span>
        <span className="text-[var(--json-syntax-punct)]">: </span>
        {highlightJsonValuePart(valuePart)}
      </>
    )
  }
  return <span className="text-[var(--json-syntax-line)]">{line}</span>
}

function highlightJsonValuePart(s: string): ReactNode {
  const trimmed = s.trimEnd()
  if (trimmed === '') {
    return null
  }
  const trailingComma = trimmed.endsWith(',')
  const withoutComma = trailingComma ? trimmed.slice(0, -1).trimEnd() : trimmed.trimEnd()
  const comma = trailingComma ? (
    <span className="text-[var(--json-syntax-punct)]">,</span>
  ) : null

  if (withoutComma === '{' || withoutComma === '[') {
    return (
      <>
        <span className="text-[var(--json-syntax-punct)]">{withoutComma}</span>
        {comma}
      </>
    )
  }
  if (withoutComma === '}' || withoutComma === ']') {
    return (
      <>
        <span className="text-[var(--json-syntax-punct)]">{withoutComma}</span>
        {comma}
      </>
    )
  }
  if (withoutComma === 'true' || withoutComma === 'false') {
    return (
      <>
        <span className="text-[var(--json-syntax-number)]">{withoutComma}</span>
        {comma}
      </>
    )
  }
  if (withoutComma === 'null') {
    return (
      <>
        <span className="text-[var(--json-syntax-number)]">null</span>
        {comma}
      </>
    )
  }
  if (
    withoutComma !== '' &&
    !withoutComma.startsWith('"') &&
    withoutComma !== 'true' &&
    withoutComma !== 'false' &&
    withoutComma !== 'null' &&
    withoutComma !== '{' &&
    withoutComma !== '[' &&
    withoutComma !== '}' &&
    withoutComma !== ']' &&
    Number.isFinite(Number(withoutComma))
  ) {
    return (
      <>
        <span className="text-[var(--json-syntax-number)]">{withoutComma}</span>
        {comma}
      </>
    )
  }
  if (withoutComma.startsWith('"')) {
    return (
      <>
        <span className="text-[var(--json-syntax-string)]">{withoutComma}</span>
        {comma}
      </>
    )
  }
  return <span className="text-[var(--json-syntax-line)]">{trimmed}</span>
}

/** Theme-aware pretty JSON in `<pre>` — shared with Next Block details and RPC explorer. */
export function JsonSyntax({ data }: { data: unknown }) {
  const text = useMemo(() => formatJson(data), [data])
  const lines = useMemo(() => text.split('\n'), [text])

  return (
    <pre
      className="max-h-[min(70vh,520px)] w-full min-w-0 max-w-full overflow-x-hidden overflow-y-auto whitespace-pre-wrap break-words rounded-xl border border-[var(--json-pre-border)] bg-[var(--json-pre-bg)] p-4 font-mono text-[13px] leading-relaxed text-[var(--json-syntax-line)] shadow-[inset_0_1px_0_var(--json-pre-inset)] [overflow-wrap:anywhere]"
    >
      {lines.map((line, i) => (
        <span key={i}>
          {i > 0 ? '\n' : null}
          {highlightJsonLine(line)}
        </span>
      ))}
    </pre>
  )
}

function RpcJsonTab() {
  const [selectedId, setSelectedId] = useState(RPC_METHODS[0].id)
  const selected = useMemo(
    () => RPC_METHODS.find((m) => m.id === selectedId) ?? RPC_METHODS[0],
    [selectedId],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 border-b border-[var(--net-separator)] pb-3">
        {RPC_METHODS.map((m) => {
          const active = m.id === selectedId
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={[
                'rounded-md px-3 py-1.5 text-sm font-semibold transition-colors',
                active
                  ? 'bg-[var(--json-rpc-pill-active-bg)] text-[var(--json-rpc-pill-active-text)] shadow-sm'
                  : 'text-[var(--link)] hover:bg-[var(--json-rpc-pill-hover-bg)] hover:text-[var(--link-hover)]',
              ].join(' ')}
            >
              {m.label}
            </button>
          )
        })}
      </div>

      <div className="text-base font-medium text-[var(--text-h)]">
        {selected.label}
      </div>

      <JsonSyntax data={selected.data} />

      <p className="text-xs text-[var(--json-footer-muted)]">
        In the real explorer, this panel is generated directly from your Bitcoin
        Core RPC responses.
      </p>
    </div>
  )
}

function RestApiExplorer({ endpoints }: { endpoints: ApiEndpointMock[] }) {
  const [selectedId, setSelectedId] = useState<string>(endpoints[0]?.id ?? '')

  const selected = useMemo(
    () => endpoints.find((e) => e.id === selectedId) ?? endpoints[0],
    [endpoints, selectedId],
  )

  return (
    <Card
      title="JSON REST API"
      right={
        <span className="text-xs text-[rgba(226,232,240,0.62)]">
          Mock responses
        </span>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="mb-2 text-xs font-semibold tracking-widest text-[var(--muted)]">
            ENDPOINTS
          </div>
          <div className="max-h-[360px] overflow-auto rounded-xl border border-[var(--border)] bg-[rgba(2,6,23,0.25)]">
            {endpoints.map((e) => {
              const active = e.id === selectedId
              return (
                <button
                  key={e.id}
                  className={[
                    'w-full px-3 py-2 text-left',
                    'border-b border-[rgba(148,163,184,0.14)] last:border-b-0',
                    active
                      ? 'bg-[rgba(110,231,255,0.08)]'
                      : 'hover:bg-[rgba(148,163,184,0.08)]',
                  ].join(' ')}
                  onClick={() => setSelectedId(e.id)}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold text-white/90">
                      <span className="mr-2 text-[rgba(110,231,255,0.9)]">
                        {e.method}
                      </span>
                      {e.path}
                    </div>
                  </div>
                  <div className="mt-1 text-xs text-[rgba(226,232,240,0.62)]">
                    {e.description}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        <div className="lg:col-span-8">
          <div className="mb-2 text-xs font-semibold tracking-widest text-[var(--muted)]">
            {selected?.method} {selected?.path}
          </div>
          {selected && <JsonViewer data={selected.sampleResponse} />}
          <div className="mt-3 text-xs text-[rgba(226,232,240,0.60)]">
            In the real explorer, this panel is generated directly from your
            Bitcoin Core RPC responses.
          </div>
        </div>
      </div>
    </Card>
  )
}

type Props =
  | { endpoints: ApiEndpointMock[]; mode?: 'rest' }
  | { mode?: 'rpc' }

export default function ApiExplorerMock(props: Props) {
  if ('endpoints' in props && props.endpoints?.length) {
    return <RestApiExplorer endpoints={props.endpoints} />
  }
  return <RpcJsonTab />
}

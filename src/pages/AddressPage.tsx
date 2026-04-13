import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackToHomeRow from '../components/BackToHomeRow'
import Card from '../components/Card'
import Badge from '../components/Badge'
import JsonViewer from '../components/JsonViewer'
import { useExplorer } from '../context/useExplorer'
import { getSummaryNetwork } from '../mock/mockData'
import type { AddressMock } from '../mock/types'
import { formatBtc, formatNumber } from '../utils/format'

function historyTone(deltaBtc: number) {
  if (deltaBtc >= 0) return 'good' as const
  return 'bad' as const
}

export default function AddressPage() {
  const { address } = useParams()
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])

  const addr: AddressMock | undefined = address ? net.addressesById[address] : undefined
  const [includeHistory, setIncludeHistory] = useState(true)

  if (!addr) {
    return (
      <div className="space-y-4">
        <BackToHomeRow />
        <Card title="Address not found" right={<span className="text-xs text-[var(--muted)]">Mock dataset</span>}>
          <div className="text-sm text-[rgba(226,232,240,0.78)]">
            No mock address matches <span className="font-semibold">{address}</span>.
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <BackToHomeRow />
      <Card
        title="Address"
        right={<Badge tone="accent">{addr.scriptType}</Badge>}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.18)] p-4">
              <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
                {addr.address}
              </div>
              <div className="mt-3 text-3xl font-bold text-white/95">
                {formatBtc(addr.balanceBtc)}
              </div>
              <div className="mt-1 text-xs text-[rgba(226,232,240,0.62)]">
                {formatNumber(addr.txCount, 0)} tx • First seen {addr.firstSeenTime}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.25)] p-3">
                  <div className="text-xs text-[rgba(226,232,240,0.62)]">Received</div>
                  <div className="mt-1 font-semibold text-white/90">{formatBtc(addr.receivedBtc)}</div>
                </div>
                <div className="rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.25)] p-3">
                  <div className="text-xs text-[rgba(226,232,240,0.62)]">Sent</div>
                  <div className="mt-1 font-semibold text-white/90">{formatBtc(addr.sentBtc)}</div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-xs text-[rgba(226,232,240,0.72)]">
                  <input
                    type="checkbox"
                    checked={includeHistory}
                    onChange={(e) => setIncludeHistory(e.target.checked)}
                    className="h-4 w-4 accent-[rgba(110,231,255,0.9)]"
                  />
                  Include tx history (mock)
                </label>
              </div>

              <div className="mt-3 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.25)] p-3">
                <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
                  LAST ACTIVITY
                </div>
                <div className="mt-2 text-sm font-semibold text-white/90">
                  {addr.lastSeenTime}
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
              RAW JSON (mock)
            </div>
            <div className="mt-2">
              <JsonViewer data={addr} />
            </div>
          </div>
        </div>
      </Card>

      <Card
        title="Transaction History"
        right={
          <span className="text-xs text-[rgba(226,232,240,0.62)]">
            {includeHistory && addr.history ? `${addr.history.length} items` : 'hidden'}
          </span>
        }
      >
        {!includeHistory ? (
          <div className="text-sm text-[rgba(226,232,240,0.72)]">
            History is disabled.
          </div>
        ) : addr.history && addr.history.length ? (
          <div className="space-y-2">
            {addr.history.map((h) => (
              <div
                key={`${h.txid}-${h.time}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[rgba(148,163,184,0.12)] bg-[rgba(2,6,23,0.18)] px-4 py-3"
              >
                <div className="min-w-[220px]">
                  <Link
                    to={`/tx/${h.txid}`}
                    className="font-semibold text-white/90 hover:underline"
                  >
                    {h.txid}
                  </Link>
                  <div className="mt-1 text-xs text-[rgba(226,232,240,0.62)]">
                    {h.time}
                  </div>
                </div>
                <Badge tone={historyTone(h.deltaBtc)}>{formatBtc(h.deltaBtc)}</Badge>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-sm text-[rgba(226,232,240,0.72)]">
            No mock history for this address.
          </div>
        )}
      </Card>
    </div>
  )
}


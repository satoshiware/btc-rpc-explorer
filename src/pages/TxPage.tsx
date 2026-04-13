import { useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import BackToHomeRow from '../components/BackToHomeRow'
import Card from '../components/Card'
import Badge from '../components/Badge'
import type { TxInputMock, TxMock, TxOutputMock } from '../mock/types'
import { getSummaryNetwork } from '../mock/mockData'
import { useExplorer } from '../context/useExplorer'
import JsonViewer from '../components/JsonViewer'
import { formatBtc, formatSatVb } from '../utils/format'

function statusTone(tx: TxMock) {
  return tx.status === 'confirmed' ? 'good' : 'warn'
}

function formatScriptType(scriptType: string) {
  return scriptType.replace('-', ' → ')
}

function InputsTable({ inputs }: { inputs: TxInputMock[] }) {
  return (
    <table className="w-full border-separate border-spacing-0">
      <thead>
        <tr className="text-left text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
          <th className="py-2 pr-2">PREV TX</th>
          <th className="py-2 pr-2">VOUT</th>
          <th className="py-2 pr-2">SCRIPT</th>
          <th className="py-2 pr-2">AMOUNT</th>
          <th className="py-2">SEQUENCE</th>
        </tr>
      </thead>
      <tbody>
        {inputs.map((i, idx) => (
          <tr key={`${i.prevTxid}-${idx}`} className="border-t border-[rgba(148,163,184,0.10)]">
            <td className="py-3 pr-2 text-[rgba(226,232,240,0.88)]">
              <Link
                to={`/tx/${i.prevTxid}`}
                className="font-semibold hover:underline"
              >
                {i.prevTxid}
              </Link>
            </td>
            <td className="py-3 pr-2 text-[rgba(226,232,240,0.68)]">
              {i.vout}
            </td>
            <td className="py-3 pr-2 text-[rgba(226,232,240,0.68)]">
              {formatScriptType(i.scriptType)}
            </td>
            <td className="py-3 pr-2 font-semibold text-white/90">
              {formatBtc(i.amountBtc)}
            </td>
            <td className="py-3 text-[rgba(226,232,240,0.68)]">
              {`0x${i.sequence.toString(16)}`}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function OutputsTable({ outputs }: { outputs: TxOutputMock[] }) {
  return (
    <table className="w-full border-separate border-spacing-0">
      <thead>
        <tr className="text-left text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
          <th className="py-2 pr-2">ADDRESS</th>
          <th className="py-2 pr-2">SCRIPT</th>
          <th className="py-2 pr-2">VALUE</th>
        </tr>
      </thead>
      <tbody>
        {outputs.map((o, idx) => (
          <tr key={`${o.address}-${idx}`} className="border-t border-[rgba(148,163,184,0.10)]">
            <td className="py-3 pr-2">
              <Link
                to={`/address/${encodeURIComponent(o.address)}`}
                className="font-semibold text-white/90 hover:underline"
              >
                {o.address}
              </Link>
            </td>
            <td className="py-3 pr-2 text-[rgba(226,232,240,0.68)]">
              {formatScriptType(o.scriptType)}
            </td>
            <td className="py-3 pr-2 font-semibold text-white/90">
              {formatBtc(o.valueBtc)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function TxPage() {
  const { txid } = useParams()
  const { networkId } = useExplorer()
  const net = useMemo(() => getSummaryNetwork(networkId), [networkId])

  const tx = txid ? net.txsById[txid] : undefined

  if (!tx) {
    return (
      <div className="space-y-4">
        <BackToHomeRow />
        <Card
          title="Transaction not found"
          right={<span className="text-xs text-[var(--muted)]">Mock dataset</span>}
        >
          <div className="text-sm text-[rgba(226,232,240,0.78)]">
            No mock transaction matches <span className="font-semibold">{txid}</span>.
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <BackToHomeRow />
      <Card
        title={`Transaction ${tx.txid}`}
        right={
          <Badge tone={statusTone(tx)}>
            {tx.status === 'confirmed' ? 'Confirmed' : 'Mempool'}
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
                  <span className="text-[rgba(226,232,240,0.62)]">Fee</span>
                  <span className="font-semibold text-white/90">
                    {formatBtc(tx.feeBtc)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Fee rate</span>
                  <span className="font-semibold text-white/90">
                    {formatSatVb(tx.feeRateBtcPerKvB * 1000)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[rgba(226,232,240,0.62)]">Size</span>
                  <span className="font-semibold text-white/90">
                    {tx.sizeBytes} B / {tx.vsizeBytes} vB
                  </span>
                </div>
                {tx.status === 'confirmed' && (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[rgba(226,232,240,0.62)]">Block</span>
                      <span className="font-semibold text-white/90">
                        {tx.blockHeight}
                      </span>
                    </div>
                    <div className="text-xs text-[rgba(226,232,240,0.62)]">
                      Mined at {tx.blockTime}
                    </div>
                    <div>
                      <Link
                        to={`/block/${encodeURIComponent(
                          net.latestBlocks.find((b) => b.height === tx.blockHeight)
                            ?.hash ?? '',
                        )}`}
                        className="mt-2 inline-flex items-center rounded-xl border border-[rgba(110,231,255,0.25)] bg-[rgba(110,231,255,0.08)] px-3 py-2 text-xs font-semibold text-[rgba(110,231,255,0.95)] hover:bg-[rgba(110,231,255,0.12)]"
                      >
                        View block
                      </Link>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-semibold tracking-widest text-[rgba(226,232,240,0.62)]">
              RAW JSON (mock)
            </div>
            <div className="mt-2">
              <JsonViewer data={tx} />
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Inputs">
          <InputsTable inputs={tx.inputs} />
        </Card>
        <Card title="Outputs">
          <OutputsTable outputs={tx.outputs} />
        </Card>
      </div>
    </div>
  )
}


import { useMemo } from 'react'
import ApiExplorerMock from '../components/ApiExplorerMock'
import BackToHomeRow from '../components/BackToHomeRow'
import Card from '../components/Card'
import { getApiEndpoints } from '../mock/mockData'

export default function ApiPage() {
  const endpoints = useMemo(() => getApiEndpoints(), [])

  return (
    <div className="space-y-4">
      <BackToHomeRow />
      <div>
        <h1 className="!my-0 text-2xl font-medium tracking-tight text-[var(--text-h)] md:text-[28px]">
          API
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)] md:text-base">
          JSON REST overview and mock RPC-style samples
        </p>
      </div>
      <Card
        title="API Overview"
        right={<span className="text-xs text-[var(--muted)]">Mock endpoints</span>}
      >
        <div className="text-sm text-[rgba(226,232,240,0.72)]">
          This page demonstrates the JSON REST API shape for a self-hosted
          Bitcoin explorer. In this mock frontend, responses are generated
          locally.
        </div>
      </Card>

      <ApiExplorerMock endpoints={endpoints} />
    </div>
  )
}


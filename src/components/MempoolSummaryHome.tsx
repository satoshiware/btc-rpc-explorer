import { Link } from 'react-router-dom'
import Card, { cardSectionTitleClassName } from './Card'
import type { SummaryNetworkMock } from '../mock/types'
import { MempoolSummaryStatsGrid } from './MempoolSummaryStats'

export default function MempoolSummaryHome({
  net,
  isLive = false,
}: {
  net: SummaryNetworkMock
  isLive?: boolean
}) {
  return (
    <Card
      title="Mempool Summary"
      titleClassName={cardSectionTitleClassName}
      right={
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            {isLive ? 'Live RPC' : 'Mock'}
          </span>
          <Link
            to="/mempool-summary"
            className="text-xs font-semibold text-[var(--link)] hover:text-[var(--link-hover)]"
          >
            Mempool summary »
          </Link>
        </div>
      }
    >
      <div className="rounded-xl border border-[var(--predicted-inner-border)] bg-[var(--predicted-inner-bg)] px-5 py-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] md:px-8 md:py-7">
        <h3 className="mb-4 text-sm font-semibold tracking-tight text-[var(--text-h)]">
          Summary
        </h3>
        <MempoolSummaryStatsGrid net={net} variant="home" />
      </div>
    </Card>
  )
}

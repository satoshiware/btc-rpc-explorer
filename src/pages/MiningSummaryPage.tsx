import { Link } from 'react-router-dom'
import MiningSummary from '../components/MiningSummary'

export default function MiningSummaryPage() {
  return (
    <div className="space-y-4">
      <div>
        <Link
          to="/"
          className="inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--link)] shadow-sm hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]"
        >
          ← Back to Home
        </Link>
      </div>

      <MiningSummary />
    </div>
  )
}

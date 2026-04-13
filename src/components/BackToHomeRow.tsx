import { Link } from 'react-router-dom'

/** Same styles as Next Block / Mempool Summary / Mining Summary page shells. */
export const backToHomeLinkClassName =
  'inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-2 text-sm font-semibold text-[var(--link)] shadow-sm hover:bg-[var(--accent-bg)] hover:text-[var(--link-hover)]'

export default function BackToHomeRow() {
  return (
    <div>
      <Link to="/" className={backToHomeLinkClassName}>
        ← Back to Home
      </Link>
    </div>
  )
}

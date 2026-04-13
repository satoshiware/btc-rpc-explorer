import type { ReactNode } from 'react'

export default function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: 'neutral' | 'good' | 'warn' | 'bad' | 'accent'
  children: ReactNode
}) {
  const cls =
    tone === 'good'
      ? 'text-[rgba(52,211,153,0.95)] bg-[rgba(52,211,153,0.10)] border-[rgba(52,211,153,0.35)]'
      : tone === 'warn'
        ? 'text-[rgba(251,191,36,0.95)] bg-[rgba(251,191,36,0.10)] border-[rgba(251,191,36,0.35)]'
        : tone === 'bad'
          ? 'text-[rgba(251,113,133,0.95)] bg-[rgba(251,113,133,0.10)] border-[rgba(251,113,133,0.35)]'
          : tone === 'accent'
            ? 'text-[rgba(110,231,255,0.98)] bg-[rgba(110,231,255,0.10)] border-[rgba(110,231,255,0.38)]'
            : 'text-[rgba(226,232,240,0.80)] bg-[rgba(148,163,184,0.10)] border-[rgba(148,163,184,0.28)]'

  return (
    <span
      className={[
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
        cls,
      ].join(' ')}
    >
      {children}
    </span>
  )
}


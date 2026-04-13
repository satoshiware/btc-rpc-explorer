import { useMemo } from 'react'

export default function JsonViewer({ data }: { data: unknown }) {
  const text = useMemo(() => JSON.stringify(data, null, 2), [data])

  return (
    <pre className="max-h-[360px] overflow-auto rounded-xl border border-[var(--border)] bg-[rgba(2,6,23,0.35)] p-3 text-xs leading-relaxed text-[rgba(226,232,240,0.88)]">
      {text}
    </pre>
  )
}


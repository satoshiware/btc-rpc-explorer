export type FeeRateBarDatum = {
  label: string
  blocks: number
  gap?: boolean
}

/** X: 30+, 29 … 1 — Y: block count (log). Gaps at a few fee levels match reference. */
export function buildFeeRateBlockChartData(): FeeRateBarDatum[] {
  const gapLabels = new Set(['27', '24', '20'])
  const out: FeeRateBarDatum[] = []
  out.push({ label: '30+', blocks: 0.022 })
  for (let f = 29; f >= 1; f--) {
    const label = String(f)
    if (gapLabels.has(label)) {
      out.push({ label, blocks: 0.0001, gap: true })
      continue
    }
    const pos = (30 - f) / 29
    const blocks = 0.00015 + Math.pow(pos, 1.45) * 1.05
    out.push({ label, blocks: Math.min(1.08, blocks) })
  }
  return out
}

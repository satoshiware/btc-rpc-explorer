export function formatNumber(n: number, maximumFractionDigits = 2) {
  return new Intl.NumberFormat(undefined, {
    maximumFractionDigits,
  }).format(n)
}

export function formatBtc(btc: number) {
  const abs = Math.abs(btc)
  // Keep small BTC values readable.
  const digits = abs >= 1 ? 4 : abs >= 0.01 ? 6 : 8
  return `${new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(btc)} BTC`
}

export function formatSatVb(n: number) {
  return `${n.toFixed(1)} sat/vB`
}

export function formatCompact(n: number, suffix = '') {
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  const value = abs
  const units: Array<[number, string]> = [
    [1e12, 'T'],
    [1e9, 'B'],
    [1e6, 'M'],
    [1e3, 'K'],
    [1, ''],
  ]
  for (const [threshold, label] of units) {
    if (value >= threshold) {
      return `${sign}${(value / threshold).toFixed(value >= 1e3 ? 1 : 2)}${label}${suffix}`
    }
  }
  return `${n}${suffix}`
}


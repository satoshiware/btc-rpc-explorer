export function parseUtcTime(time: string) {
  return new Date(time.replace(/\sUTC$/, 'Z'))
}

export function formatBlockTime12h(timeUtc: string) {
  return parseUtcTime(timeUtc).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatAgeShort(time: string) {
  const diffMs = Date.now() - parseUtcTime(time).getTime()
  const sec = Math.max(0, Math.floor(diffMs / 1000))
  if (sec < 60) return `${sec}s`
  const minutes = Math.floor(sec / 60)
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  return `${hours}h`
}

/** Time between newer block (first arg) and older block (second): "m:ss" */
export function formatTtmBetween(newerTime: string | undefined, olderTime: string | undefined) {
  if (!newerTime || !olderTime) return '—'
  const diffSec = Math.max(
    0,
    Math.round(
      (parseUtcTime(newerTime).getTime() - parseUtcTime(olderTime).getTime()) / 1000,
    ),
  )
  const m = Math.floor(diffSec / 60)
  const s = diffSec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatHeightComma(height: number) {
  return new Intl.NumberFormat('en-US').format(height)
}

export function truncateMinerAddress(blockHash: string) {
  const mid = blockHash.slice(5, 11)
  const end = blockHash.slice(-6)
  return `bc1q${mid}...${end}`
}

/** Mock payout address used for clipboard copy. */
export function minerCopyString(blockHash: string) {
  return `bc1q${blockHash.slice(0, 38)}`
}

import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/useTheme'
import { TOPBAR_TOOLS_LINKS } from '../constants/toolNav'
import { fetchBlockchainInfo, type BlockchainInfo } from '../utils/bitcoinApi'

type DisplayCurrency = 'btc' | 'sat'
type DisplayTimezone = 'utc' | 'local'

function formatBrowserUtcOffsetHours(): string {
  const hours = -new Date().getTimezoneOffset() / 60
  if (hours === 0) return '0'
  const rounded = Number.isInteger(hours) ? String(hours) : hours.toFixed(1)
  return hours > 0 ? `+${rounded}` : rounded
}

function SunIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12ZM12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonFilledIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  )
}

function InfoIcon({ className = 'h-3.5 w-3.5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 16v-5M12 8h.01" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}

function ChevronDownIcon({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6 9l6 6 6-6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Route a single search string: height → block, address-like → address, 64-char hex → tx (may also be block hash). */
function pathForSearchQuery(raw: string): string | null {
  const q = raw.trim()
  if (!q) return null
  const encoded = encodeURIComponent(q)

  if (/^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$/.test(q)) return `/address/${encoded}`
  if (/^(bc1|tb1|bcrt1)[a-z0-9]{39,62}$/i.test(q)) return `/address/${encoded}`
  if (/^2[a-km-zA-HJ-NP-Z1-9]{33,34}$/.test(q)) return `/address/${encoded}`

  if (/^[0-9]+$/.test(q)) return `/block/${q}`

  if (/^[0-9a-fA-F]{64}$/.test(q)) return `/tx/${encoded}`

  return `/tx/${encoded}`
}

function SettingsIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function WrenchIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function TopBar() {
  const navigate = useNavigate()
  const { theme: themeChoice, setTheme: setThemeChoice } = useTheme()

  const [query, setQuery] = useState('')
  const [showSearchEmptyError, setShowSearchEmptyError] = useState(false)

  const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>('btc')
  const [displayTimezone, setDisplayTimezone] = useState<DisplayTimezone>('local')

  const [toolsOpen, setToolsOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const toolsMenuRef = useRef<HTMLDivElement>(null)
  const settingsMenuRef = useRef<HTMLDivElement>(null)
  const [blockchainInfo, setBlockchainInfo] = useState<BlockchainInfo | null>(null)

  useEffect(() => {
    if (!toolsOpen && !settingsOpen) {
      return
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (toolsMenuRef.current?.contains(target)) {
        return
      }
      if (settingsMenuRef.current?.contains(target)) {
        return
      }
      setToolsOpen(false)
      setSettingsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [toolsOpen, settingsOpen])

  useEffect(() => {
    fetchBlockchainInfo()
      .then((data) => {
        console.log('Blockchain Info:', data)
        setBlockchainInfo(data)
      })
      .catch((error) => {
        console.error('Failed to load blockchain info:', error)
      })
  }, [])

  const submit = () => {
    const path = pathForSearchQuery(query)
    if (!path) {
      setShowSearchEmptyError(true)
      return
    }
    setShowSearchEmptyError(false)
    navigate(path)
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="rounded-b-2xl border border-[var(--topbar-border)] border-t-0 bg-[var(--topbar-bg)] backdrop-blur-md">
        <div className="flex min-w-0 flex-nowrap items-center justify-between gap-2 px-4 pb-2 pt-2.5 sm:gap-3 sm:pb-2.5">
          <div className="flex min-w-0 shrink flex-row items-center gap-2.5 rounded-xl py-1 pr-1 text-[var(--topbar-text)] sm:gap-3 sm:pr-2">
            <Link
              to="/"
              className="shrink-0 rounded-xl outline-none transition hover:bg-[var(--segment-hover)] focus-visible:ring-2 focus-visible:ring-sky-400/45"
              aria-label="Bitcoin Explorer — home"
            >
              <img
                src="/BTC_blockchain_explorer_logo.png"
                alt="Bitcoin Blockchain Explorer logo"
                width={40}
                height={40}
                className="h-9 w-9 shrink-0 object-contain sm:h-10 sm:w-10"
                aria-hidden
              />
            </Link>
            <div className="min-w-0 leading-tight">
              <Link
                to="/"
                className="block rounded-md text-[14px] font-semibold tracking-wide text-[var(--topbar-text)] outline-none transition hover:bg-[var(--segment-hover)] focus-visible:ring-2 focus-visible:ring-sky-400/45 sm:text-[15px]"
              >
                Bitcoin Blockchain Explorer
              </Link>
              <a
                href="http://127.0.0.1:5174/"
                className="block text-xs text-[var(--topbar-text-muted)] hover:underline"
              >
                {blockchainInfo
                  ? `${blockchainInfo.chain} height ${blockchainInfo.blocks.toLocaleString()}`
                  : 'Hosted by BTCofAZ.com'}
              </a>
            </div>
          </div>

          <div className="flex min-w-0 flex-nowrap items-center justify-end gap-1.5 sm:gap-2 md:gap-3">
            <div className="relative" ref={toolsMenuRef}>
              <button
                type="button"
                className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-xl border border-[var(--dropdown-border)] bg-[var(--toolbar-btn-bg)] px-3 text-xs font-semibold text-[var(--topbar-text)] ring-1 ring-[var(--border)]"
                aria-expanded={toolsOpen}
                aria-haspopup="menu"
                aria-controls="topbar-tools-menu"
                onClick={() => {
                  setSettingsOpen(false)
                  setToolsOpen((open) => !open)
                }}
              >
                <WrenchIcon />
                Tools
              </button>
              {toolsOpen ? (
                <div
                  id="topbar-tools-menu"
                  role="menu"
                  className="absolute right-0 z-50 mt-2 min-w-[min(100vw-2rem,260px)] rounded-xl border border-[var(--dropdown-border)] bg-[var(--dropdown-bg)] p-2 text-sm text-[var(--topbar-text)] shadow-lg ring-1 ring-black/10"
                >
                  <nav aria-label="Tools">
                    <ul className="space-y-0.5">
                      {TOPBAR_TOOLS_LINKS.map((item) => (
                        <li key={item.to} role="none">
                          <Link
                            role="menuitem"
                            to={item.to}
                            className="block rounded-lg px-3 py-2 hover:bg-[var(--segment-hover)]"
                            onClick={() => setToolsOpen(false)}
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </div>
              ) : null}
            </div>

            <div className="relative" ref={settingsMenuRef}>
              <button
                type="button"
                className="flex h-9 cursor-pointer list-none items-center gap-1 rounded-xl border border-[var(--dropdown-border)] bg-[var(--toolbar-btn-bg)] px-1.5 pl-2 text-[var(--topbar-text)] ring-1 ring-[var(--border)]"
                aria-expanded={settingsOpen}
                aria-haspopup="dialog"
                aria-controls="topbar-settings-panel"
                onClick={() => {
                  setToolsOpen(false)
                  setSettingsOpen((open) => !open)
                }}
              >
                <span className="sr-only">Settings</span>
                <SettingsIcon className="h-[18px] w-[18px] shrink-0" />
                <ChevronDownIcon
                  className={[
                    'h-3 w-3 shrink-0 text-[var(--topbar-text-muted)] transition-transform',
                    settingsOpen ? 'rotate-180' : '',
                  ].join(' ')}
                />
              </button>
              {settingsOpen ? (
                <div
                  id="topbar-settings-panel"
                  className="absolute right-0 z-[60] mt-2 w-[min(calc(100vw-2rem),320px)] rounded-xl border border-[var(--dropdown-border)] bg-[var(--dropdown-bg)] p-4 text-sm text-[var(--topbar-text)] shadow-lg ring-1 ring-black/10"
                >
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[var(--settings-muted)]">Display Currency</div>
                  <div className="inline-flex rounded-lg border border-[var(--segment-border)] p-0.5">
                    <button
                      type="button"
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition ${
                        displayCurrency === 'btc'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setDisplayCurrency('btc')}
                    >
                      BTC
                    </button>
                    <button
                      type="button"
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition ${
                        displayCurrency === 'sat'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setDisplayCurrency('sat')}
                    >
                      SATS
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-medium text-[var(--settings-muted)]">Theme</div>
                  <div className="inline-flex gap-1 rounded-lg border border-[var(--segment-border)] p-0.5">
                    <button
                      type="button"
                      title="Light"
                      aria-label="Light theme"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition ${
                        themeChoice === 'light'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setThemeChoice('light')}
                    >
                      <SunIcon />
                    </button>
                    <button
                      type="button"
                      title="Dark"
                      aria-label="Dark theme"
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-md transition ${
                        themeChoice === 'dark'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setThemeChoice('dark')}
                    >
                      <MoonFilledIcon />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="text-xs font-medium text-[var(--settings-muted)]">Display Timezone</div>
                  <div className="inline-flex rounded-lg border border-[var(--segment-border)] p-0.5">
                    <button
                      type="button"
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition ${
                        displayTimezone === 'utc'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setDisplayTimezone('utc')}
                    >
                      UTC
                    </button>
                    <button
                      type="button"
                      className={`rounded-md px-4 py-1.5 text-xs font-semibold transition ${
                        displayTimezone === 'local'
                          ? 'bg-sky-600 text-white shadow-sm'
                          : 'text-[var(--segment-inactive-text)] hover:bg-[var(--segment-hover)]'
                      }`}
                      onClick={() => setDisplayTimezone('local')}
                    >
                      Local
                    </button>
                  </div>
                  {displayTimezone === 'local' ? (
                    <p className="flex flex-wrap items-center gap-1.5 text-xs leading-relaxed text-[var(--settings-muted)]">
                      <span>&quot;Local&quot; uses your browser&apos;s default offset:</span>
                      <span className="rounded border border-[var(--border)] bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-900">
                        {formatBrowserUtcOffsetHours()} hr
                      </span>
                      <span
                        className="inline-flex text-[var(--settings-muted)]"
                        title="Uses your system / browser timezone for times shown in the app."
                      >
                        <InfoIcon />
                      </span>
                    </p>
                  ) : null}
                </div>

                </div>
              ) : null}
            </div>

            <div className="flex min-w-0 max-w-[min(100%,380px)] flex-1 items-center gap-2 rounded-2xl border border-[var(--search-border)] bg-[var(--search-bg)] px-2 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:px-3">
              <input
                className="h-9 min-w-0 flex-1 bg-transparent text-sm text-[var(--topbar-text)] outline-none placeholder:text-[var(--search-placeholder)]"
                placeholder="Block height/hash, txid, or address"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setShowSearchEmptyError(false)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') submit()
                }}
                aria-invalid={showSearchEmptyError}
                aria-describedby={showSearchEmptyError ? 'search-empty-hint' : undefined}
              />
              <button
                type="button"
                className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-sky-600 px-3 text-sm font-semibold text-white shadow-sm ring-1 ring-sky-400/30 hover:bg-sky-500"
                onClick={submit}
                aria-label="Search"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M16.5 16.5 21 21"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {showSearchEmptyError ? (
          <div className="border-t border-[var(--border)] px-4 pb-3 pt-2">
            <div
              id="search-empty-hint"
              role="alert"
              className="flex items-start gap-2 rounded-md border border-[#b8891a] bg-[#8B6508] py-2 pl-3 pr-1.5 text-sm font-normal text-white shadow-sm"
            >
              <span className="min-w-0 flex-1 pt-0.5 leading-snug">
                Enter a block height, block hash, or transaction id.
              </span>
              <button
                type="button"
                className="shrink-0 rounded-md p-1 text-white/90 transition hover:bg-black/15 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                aria-label="Dismiss notification"
                onClick={() => setShowSearchEmptyError(false)}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M6 6l12 12M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </header>
  )
}

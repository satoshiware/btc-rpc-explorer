import { type ReactNode } from 'react'

/** Shared style for main homepage section titles (overrides Card defaults). */
export const cardSectionTitleClassName =
  '!text-[15px] !font-semibold !tracking-tight !text-[var(--text-h)]'

export default function Card({
  title,
  titleClassName = '',
  right,
  children,
  className = '',
}: {
  title?: string
  titleClassName?: string
  right?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section
      className={[
        'rounded-2xl border border-[var(--border)] bg-[var(--card)] backdrop-blur supports-[backdrop-filter]:bg-[var(--card2)]',
        'shadow-[0_0_0_1px_rgba(110,231,255,0.04)]',
        className,
      ].join(' ')}
    >
      {(title || right) && (
        <header className="flex items-start justify-between gap-3 px-4 py-3">
          {title ? (
            <div>
              <div
                className={[
                  'text-xs font-semibold tracking-widest text-[var(--muted)]',
                  titleClassName,
                ].join(' ')}
              >
                {title}
              </div>
            </div>
          ) : (
            <div />
          )}
          {right}
        </header>
      )}

      {children && (
        <div className={title || right ? 'px-4 pb-4' : 'p-4'}>{children}</div>
      )}
    </section>
  )
}


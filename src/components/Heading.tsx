import type { ReactNode } from 'react'

/** Short facts split by thin vertical rules, e.g. 8 people | $50 limit | Thu, Dec 24. */
export function Divided({ parts, className = '' }: { parts: string[]; className?: string }) {
  return (
    <span className={`flex flex-wrap items-center justify-center gap-y-1 ${className}`}>
      {parts.map((part, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          {i > 0 && <span className="mx-3 h-4 w-px bg-current opacity-40" aria-hidden />}
          {part}
        </span>
      ))}
    </span>
  )
}

/** The one hero heading on a screen. */
export function DisplayTitle({ children, icon, subtitle }: { children: ReactNode; icon?: ReactNode; subtitle?: string[] }) {
  return (
    <header className="flex flex-col items-center gap-3 px-4 pt-8 pb-4 text-center">
      {icon && (
        <span className="text-[2.75rem] leading-none" aria-hidden>
          {icon}
        </span>
      )}
      <h1 className="m-0 font-sans text-display text-balance text-fg">{children}</h1>
      {subtitle && <Divided parts={subtitle} className="m-0 font-sans text-eyebrow text-fg-muted" />}
    </header>
  )
}

/** Quiet small label that introduces a group of cards; optional note on the right. */
export function SectionLabel({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mt-9 mb-3 flex items-baseline justify-between gap-3 px-1">
      <h2 className="m-0 font-sans text-eyebrow text-fg-muted">{children}</h2>
      {aside && <span className="text-sm font-semibold text-fg-subtle">{aside}</span>}
    </div>
  )
}

/** Muted helper copy under a card. */
export function Note({ children }: { children: ReactNode }) {
  return <p className="m-0 mt-3 px-1 text-base text-pretty text-fg-muted">{children}</p>
}

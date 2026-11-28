import { useId, type ReactNode } from 'react'

/** Shared look for every card: lighter red on the page, bordered, rounded. */
export const cardSurface = 'box-border overflow-hidden rounded-card border border-border bg-surface font-sans text-fg'

/** One card holding a list of rows, split by dark red rules. */
export const cardList = `${cardSurface} flex flex-col divide-y divide-string px-5`

/** Row inside a cardList whose bauble string should stop at the divider above it. */
export const hangingRow = '[clip-path:inset(0_-100vw_-100vh_-100vw)]'

type Tone = 'filled' | 'empty' | 'dashed'
type Size = 'lg' | 'md' | 'sm'

const box: Record<Size, string> = {
  lg: 'size-24 text-[2.25rem]',
  md: 'size-avatar text-[1.25rem]',
  sm: 'size-11 text-base',
}

/**
 * A person: their initials printed on a white bauble. Empty = the same bauble in red, waiting
 * for a name. With `hang`, it hangs from a cap on a string that runs up and off the card.
 */
export function Bauble({
  tone,
  size = 'md',
  hang = false,
  children,
}: {
  tone: Tone
  size?: Size
  hang?: boolean
  children?: ReactNode
}) {
  if (tone === 'dashed') {
    return (
      <span
        className={`box-border grid ${box[size]} flex-none place-items-center rounded-full border border-dashed border-border-strong font-bold text-fg-subtle`}
        aria-hidden
      >
        {children}
      </span>
    )
  }
  return (
    <span className={`relative grid ${box[size]} flex-none place-items-center`} aria-hidden>
      {hang && (
        <>
          <span className="absolute bottom-full left-1/2 h-[100vh] w-0.5 -translate-x-1/2 bg-string" />
          <span className="absolute -top-1.5 left-1/2 h-2 w-[30%] -translate-x-1/2 rounded-[3px] bg-cap" />
        </>
      )}
      <BaubleArt empty={tone === 'empty'} />
      <span
        className={`relative font-deco font-bold leading-none tracking-[0.02em] ${
          tone === 'filled' ? 'text-on-inverse' : 'text-fg-subtle'
        }`}
      >
        {children}
      </span>
    </span>
  )
}

function BaubleArt({ empty }: { empty: boolean }) {
  const id = useId()
  // Full variable names (not built from parts) so Tailwind keeps these theme variables.
  const c = empty
    ? {
        fill: 'var(--color-bauble-empty)',
        shade: 'var(--color-bauble-empty-shade)',
        band: 'var(--color-bauble-empty-band)',
      }
    : { fill: 'var(--color-bauble)', shade: 'var(--color-bauble-shade)', band: 'var(--color-bauble-band)' }
  return (
    <svg viewBox="0 0 56 56" className="absolute inset-0 size-full">
      <defs>
        <radialGradient id={`${id}-shade`} cx="36%" cy="30%" r="75%">
          <stop offset="50%" stopColor={c.fill} />
          <stop offset="100%" stopColor={c.shade} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="28" cy="28" r="28" />
        </clipPath>
      </defs>
      <circle cx="28" cy="28" r="28" fill={`url(#${id}-shade)`} />
      {/* two printed bands curving round the sphere, clear of the initials */}
      <g clipPath={`url(#${id}-clip)`} fill="none" stroke={c.band} strokeWidth="2.5">
        <path d="M0 9 Q28 16 56 9" />
        <path d="M0 13.5 Q28 20.5 56 13.5" strokeDasharray="1 4" strokeLinecap="round" />
        <path d="M0 42.5 Q28 49.5 56 42.5" strokeDasharray="1 4" strokeLinecap="round" />
        <path d="M0 47 Q28 54 56 47" />
      </g>
      {!empty && <ellipse cx="17" cy="15" rx="6" ry="3.2" transform="rotate(-35 17 15)" fill="var(--color-sheen)" />}
    </svg>
  )
}

/** Gift tag with a label printed on it. Same footprint as a bauble so option tiles line up. */
export function GiftTag({ selected, label }: { selected: boolean; label: string }) {
  const c = selected
    ? { tag: 'var(--color-inverse)', ink: 'var(--color-on-inverse)' }
    : { tag: 'var(--color-surface-muted)', ink: 'var(--color-fg-subtle)' }
  return (
    <svg viewBox="0 0 56 56" className="size-avatar flex-none overflow-visible" aria-hidden>
      <g transform="rotate(-8 28 28)">
        <path d="M2 4 C8 14 4 22 11 27" fill="none" stroke="var(--color-string)" strokeWidth="1.6" />
        <path d="M14 15 H51 a3 3 0 0 1 3 3 V38 a3 3 0 0 1 -3 3 H14 L3 28 Z" fill={c.tag} />
        <circle cx="11" cy="28" r="2.6" fill="var(--color-surface)" />
        <text
          x="33"
          y="32.4"
          textAnchor="middle"
          fontSize={label.length > 3 ? 11 : 13}
          fontWeight="700"
          fill={c.ink}
          style={{ fontFamily: 'var(--font-deco)' }}
        >
          {label}
        </text>
      </g>
    </svg>
  )
}

/** Round dark-red icon button that sits at the end of a row. */
export function IconChip({
  label,
  onClick,
  children,
}: {
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      className="grid size-10 flex-none cursor-pointer place-items-center rounded-full border-0 bg-string text-fg active:scale-95"
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

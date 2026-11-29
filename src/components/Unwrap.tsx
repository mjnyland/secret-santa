import { useEffect, useState, type ReactNode } from 'react'
import { Divided } from './Heading'
import { Bauble } from './Card'
import { initialsOf } from '../lib/names'
import { WishlistItems } from './Wishlist'

/** A wrapped present. Open = the lid flies off and the box fades away. */
function Gift({ open }: { open: boolean }) {
  const t = 'transition-[transform,opacity] duration-500 ease-out motion-reduce:transition-none [transform-box:fill-box] [transform-origin:center]'
  return (
    <svg viewBox="0 0 200 200" className="size-gift overflow-visible" aria-hidden>
      <ellipse cx="100" cy="190" rx="72" ry="7" fill="var(--color-string)" opacity={open ? 0 : 0.6} className={t} />
      <g className={`${t} delay-200 ${open ? 'scale-75 opacity-0' : ''}`}>
        <rect x="30" y="94" width="140" height="92" rx="8" fill="var(--color-inverse)" />
        <rect x="30" y="94" width="140" height="10" fill="var(--color-bauble-shade)" />
        <rect x="88" y="94" width="24" height="92" fill="var(--color-accent)" />
      </g>
      <g className={`${t} ${open ? 'translate-x-10 -translate-y-28 rotate-[24deg] opacity-0' : ''}`}>
        <ellipse cx="76" cy="54" rx="26" ry="14" transform="rotate(-28 76 54)" fill="var(--color-accent)" />
        <ellipse cx="124" cy="54" rx="26" ry="14" transform="rotate(28 124 54)" fill="var(--color-accent)" />
        <ellipse cx="80" cy="56" rx="12" ry="5" transform="rotate(-28 80 56)" fill="var(--color-accent-pressed)" />
        <ellipse cx="120" cy="56" rx="12" ry="5" transform="rotate(28 120 56)" fill="var(--color-accent-pressed)" />
        <rect x="20" y="68" width="160" height="30" rx="8" fill="var(--color-inverse)" />
        <rect x="88" y="68" width="24" height="30" fill="var(--color-accent)" />
        <circle cx="100" cy="66" r="11" fill="var(--color-accent-pressed)" />
      </g>
    </svg>
  )
}

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

/**
 * The moment someone finds out who they're buying for: tap the present, it unwraps,
 * and their person's name pops out. Used by private links and pass-the-phone.
 */
export function Unwrap({
  event,
  giver,
  receiver,
  facts,
  wishlist,
  closeLabel,
  onClose,
  footer,
}: {
  event: string
  giver: string
  receiver: string
  facts: string[]
  wishlist?: string[]
  closeLabel: string
  onClose: () => void
  footer?: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!open) return setShown(false)
    const t = setTimeout(() => setShown(true), prefersReducedMotion() ? 0 : 450)
    return () => clearTimeout(t)
  }, [open])

  return (
    <div className="box-border flex min-h-dvh flex-col items-center px-8 pt-10 pb-8 text-center">
      <p className="m-0 text-eyebrow text-fg-muted">{event}</p>

      <div className="grid flex-1 place-items-center py-6">
        {/* both states share one grid cell so nothing jumps when they swap */}
        <div className="grid place-items-center [&>*]:[grid-area:1/1]">
          {!shown && (
            <div className={`flex flex-col items-center gap-3 transition-opacity duration-300 ${open ? 'opacity-0' : ''}`}>
              <h1 className="m-0 text-display text-balance">Hi {giver}</h1>
              <p className="m-0 max-w-64 text-lg text-balance text-fg-muted">Tap the present to see who you're buying for</p>
              <button
                className="mt-6 cursor-pointer border-0 bg-transparent p-0 motion-safe:animate-wiggle"
                onClick={() => setOpen(true)}
                aria-label="Unwrap"
                disabled={open}
              >
                <Gift open={open} />
              </button>
            </div>
          )}
          {shown && (
            <div className="flex flex-col items-center gap-4 motion-safe:animate-pop">
              <p className="m-0 text-xl font-semibold text-fg-muted">{giver}, you're buying for</p>
              <span className="mt-2 origin-top motion-safe:animate-sway">
                <Bauble tone="filled" size="lg">
                  {initialsOf(receiver)}
                </Bauble>
              </span>
              <h1 className="m-0 mt-2 text-reveal text-balance break-words">{receiver}</h1>
              {facts.length > 0 && <Divided parts={facts} className="mt-1 text-lg font-semibold text-fg-muted" />}
              {wishlist?.length ? (
                <div className="mt-6 w-full max-w-sm">
                  <p className="m-0 mb-3 px-1 text-left text-eyebrow text-fg-muted">{receiver.split(' ')[0]}’s wishlist</p>
                  <WishlistItems items={wishlist} />
                </div>
              ) : null}
              <p className="m-0 mt-3 max-w-72 text-base text-balance text-fg-subtle">
                Shh. Keep it to yourself until the big day.
              </p>
            </div>
          )}
        </div>
      </div>

      {shown && (
        <button
          className="mt-6 box-border h-button w-full max-w-sm flex-none cursor-pointer rounded-card border border-border bg-surface font-sans text-lg font-semibold text-fg active:bg-surface-muted"
          onClick={() => {
            setOpen(false)
            onClose()
          }}
        >
          {closeLabel}
        </button>
      )}
      {footer}
    </div>
  )
}

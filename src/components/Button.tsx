import type { ButtonHTMLAttributes } from 'react'
import { ArrowRight } from 'lucide-react'
import { Bauble } from './Card'

const base =
  'box-border flex w-full cursor-pointer rounded-card border-0 bg-accent font-sans text-on-accent transition-transform active:scale-[0.98] active:bg-accent-pressed disabled:cursor-default disabled:opacity-40 disabled:active:scale-100'

/** Quiet companion action, styled like a card. */
export function SecondaryButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`box-border flex h-button cursor-pointer items-center justify-center gap-2 rounded-card border border-border bg-surface px-5 font-sans text-lg font-semibold text-fg active:bg-surface-muted disabled:cursor-default disabled:opacity-35 ${className}`}
      {...props}
    />
  )
}

/** The one main action on a screen: full width, gold. */
export function PrimaryButton({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`${base} h-button items-center justify-center gap-3 px-6 text-button font-bold tracking-[0.01em] ${className}`}
      {...props}
    />
  )
}

/** How far each bauble hangs below the top edge, so the row looks like a garland, not a grid. */
const DROP = [14, 34, 20, 40, 10, 28]
const MAX_BAUBLES = DROP.length

type HeroProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  title: string
  detail: string[]
  /** People as initials ('' = an empty slot). Drawn as baubles hanging from the top edge. */
  baubles: string[]
}

/** Giant primary action that doubles as a summary: everyone in the draw, hung up and ready. */
export function HeroButton({ title, detail, baubles, className = '', ...props }: HeroProps) {
  const shown = baubles.slice(0, MAX_BAUBLES)
  const more = baubles.length - shown.length
  return (
    <button className={`${base} relative min-h-hero flex-col overflow-hidden px-5 pb-5 text-left ${className}`} {...props}>
      <span className="flex w-full items-start gap-2">
        {shown.map((b, i) => (
          <span key={i} style={{ marginTop: DROP[i] }}>
            <Bauble tone={b ? 'filled' : 'empty'} size="sm" hang>
              {b}
            </Bauble>
          </span>
        ))}
        {more > 0 && (
          <span className="self-center pt-6 pl-1 font-deco text-lg font-bold" aria-hidden>
            +{more}
          </span>
        )}
      </span>
      <span className="mt-auto flex w-full items-end gap-3 pt-6">
        <span className="min-w-0 flex-1">
          <span className="block text-4xl font-extrabold tracking-[0.005em]">{title}</span>
          <span className="mt-1.5 flex flex-wrap items-center text-base font-semibold opacity-75">
            {detail.map((part, i) => (
              <span key={i} className="flex items-center whitespace-nowrap">
                {i > 0 && <span className="mx-2.5 h-4 w-px bg-on-accent opacity-40" aria-hidden />}
                {part}
              </span>
            ))}
          </span>
        </span>
        <span className="grid size-14 flex-none place-items-center rounded-full bg-on-accent text-accent">
          <ArrowRight size={30} strokeWidth={2.75} aria-hidden />
        </span>
      </span>
    </button>
  )
}

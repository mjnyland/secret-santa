import { GiftTag, cardSurface } from './Card'

interface Option<T> {
  value: T
  badge: string
  title: string
}

/** A single choice drawn as one card of equal tiles side by side, split by thin rules. */
export function OptionTiles<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: Option<T>[]
  onChange: (v: T) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={`${cardSurface} grid`}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o, i) => {
        const selected = o.value === value
        const divider = i > 0 ? 'before:absolute before:inset-y-4 before:left-0 before:w-px before:bg-string' : ''
        return (
          <button
            key={o.value}
            role="radio"
            aria-checked={selected}
            className={`relative flex min-w-0 cursor-pointer flex-col items-center gap-2 border-0 bg-transparent px-1.5 pt-4 pb-3.5 text-center font-sans text-fg ${divider}`}
            onClick={() => onChange(o.value)}
          >
            <GiftTag selected={selected} label={o.badge} />
            <span className={`block w-full truncate text-base font-semibold leading-tight ${selected ? '' : 'text-fg-muted'}`}>
              {o.title}
            </span>
          </button>
        )
      })}
    </div>
  )
}

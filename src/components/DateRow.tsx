import { CalendarDays } from 'lucide-react'
import { formatDate } from '../lib/exchange'
import { cardSurface } from './Card'

/** One-row card showing the exchange day; the whole row opens the native date picker. */
export function DateRow({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className={`${cardSurface} relative flex min-h-card-min items-center gap-3.5 px-5`}>
      <span className="grid size-avatar flex-none place-items-center rounded-full bg-string text-fg" aria-hidden>
        <CalendarDays size={26} strokeWidth={2.25} />
      </span>
      <span className={`flex-1 text-xl font-semibold ${value ? '' : 'font-medium text-fg-subtle'}`}>
        {value ? formatDate(value) : 'Pick a day (optional)'}
      </span>
      <input
        type="date"
        aria-label="Exchange day"
        className="absolute inset-0 cursor-pointer opacity-0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onClick={(e) => {
          try {
            e.currentTarget.showPicker?.()
          } catch {
            /* older browsers open it on their own */
          }
        }}
      />
      {value && (
        <button
          className="relative grid h-tap w-8 flex-none cursor-pointer place-items-center border-none bg-transparent text-2xl leading-none text-fg-subtle"
          onClick={() => onChange('')}
          aria-label="Clear date"
        >
          ×
        </button>
      )}
    </div>
  )
}

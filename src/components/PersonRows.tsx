import { UserRoundPlus } from 'lucide-react'
import { initialsOf } from '../lib/names'
import { Bauble, hangingRow } from './Card'

interface Props {
  id: string
  index: number
  name: string
  autoFocus: boolean
  onName: (v: string) => void
  onEnter: () => void
  onRemove: () => void
}

/** One row in the people card: bauble on its string, name field, remove button in the card gutter. */
export function PersonEntryRow({ id, index, name, autoFocus, onName, onEnter, onRemove }: Props) {
  const initials = initialsOf(name)
  return (
    <div className={`relative box-border flex min-h-card-min w-full items-center gap-3.5 py-4 pr-3 ${hangingRow}`}>
      <Bauble tone={initials ? 'filled' : 'empty'} hang>
        {initials || <UserRoundPlus size={26} strokeWidth={2.25} className="translate-x-0.5 text-fg" />}
      </Bauble>
      <input
        id={`person-${id}`}
        className="box-border min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 font-sans text-xl font-semibold text-fg outline-none placeholder:font-medium placeholder:text-fg-subtle"
        placeholder="Name"
        aria-label={`Person ${index + 1} name`}
        value={name}
        autoFocus={autoFocus}
        autoCapitalize="words"
        autoComplete="off"
        autoCorrect="off"
        enterKeyHint="next"
        onChange={(e) => onName(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            onEnter()
          }
        }}
      />
      <button
        className="absolute -right-5 top-1/2 grid h-tap w-8 -translate-y-1/2 cursor-pointer place-items-center border-none bg-transparent text-2xl leading-none text-fg-subtle"
        onClick={onRemove}
        aria-label={`Remove ${name.trim() || `person ${index + 1}`}`}
      >
        ×
      </button>
    </div>
  )
}

/** Dashed "+" row at the end of a list card. */
export function AddRow({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      className="box-border flex w-full cursor-pointer items-center gap-3 border-0 bg-transparent py-3.5 text-left font-sans text-fg disabled:cursor-default disabled:opacity-50"
      onClick={onClick}
      disabled={disabled}
    >
      <Bauble tone="dashed" size="sm">
        +
      </Bauble>
      <span className="text-lg font-semibold text-fg-subtle">{label}</span>
    </button>
  )
}

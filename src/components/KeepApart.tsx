import { useState } from 'react'
import type { Pair } from '../lib/draw'
import type { Person } from '../lib/exchange'
import { initialsOf } from '../lib/names'
import { Bauble, cardList } from './Card'
import { AddRow } from './PersonRows'

const field =
  'box-border min-w-0 flex-1 cursor-pointer appearance-none rounded-field border-2 border-transparent bg-string px-3 py-2.5 font-sans text-lg font-semibold text-fg outline-none focus:border-focus'

/** Pairs who won't draw each other (couples, housemates). Two pickers appear when adding one. */
export function KeepApart({
  people,
  pairs,
  onChange,
}: {
  people: Person[]
  pairs: Pair[]
  onChange: (pairs: Pair[]) => void
}) {
  const [adding, setAdding] = useState(false)
  const [first, setFirst] = useState('')
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name.trim() ?? ''
  const paired = (a: string, b: string) => pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a))

  const reset = () => {
    setAdding(false)
    setFirst('')
  }
  const pickSecond = (second: string) => {
    if (second && second !== first && !paired(first, second)) onChange([...pairs, [first, second]])
    reset()
  }

  return (
    <div className={cardList}>
      {pairs.map(([a, b]) => (
        <div key={`${a}-${b}`} className="relative flex items-center gap-3.5 py-3.5 pr-3">
          <span className="flex flex-none">
            <Bauble tone="filled" size="sm">
              {initialsOf(nameOf(a))}
            </Bauble>
            <span className="-ml-3">
              <Bauble tone="filled" size="sm">
                {initialsOf(nameOf(b))}
              </Bauble>
            </span>
          </span>
          <span className="min-w-0 flex-1 truncate text-lg font-semibold">
            {nameOf(a)} <span className="font-medium text-fg-muted">&amp;</span> {nameOf(b)}
          </span>
          <button
            className="absolute -right-5 top-1/2 grid h-tap w-8 -translate-y-1/2 cursor-pointer place-items-center border-none bg-transparent text-2xl leading-none text-fg-subtle"
            onClick={() => onChange(pairs.filter((p) => p[0] !== a || p[1] !== b))}
            aria-label={`Let ${nameOf(a)} and ${nameOf(b)} draw each other`}
          >
            ×
          </button>
        </div>
      ))}

      {adding ? (
        <div className="flex items-center gap-2 py-3.5">
          <select className={field} aria-label="First person" value={first} onChange={(e) => setFirst(e.target.value)} autoFocus>
            <option value="">Who…</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name.trim()}
              </option>
            ))}
          </select>
          <span className="flex-none font-semibold text-fg-muted">&amp;</span>
          <select
            className={field}
            aria-label="Second person"
            value=""
            disabled={!first}
            onChange={(e) => pickSecond(e.target.value)}
          >
            <option value="">…who</option>
            {people
              .filter((p) => p.id !== first && !paired(first, p.id))
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name.trim()}
                </option>
              ))}
          </select>
          <button
            className="grid h-tap w-8 flex-none cursor-pointer place-items-center border-none bg-transparent text-2xl leading-none text-fg-subtle"
            onClick={reset}
            aria-label="Cancel"
          >
            ×
          </button>
        </div>
      ) : (
        <AddRow label="Keep two people apart" onClick={() => setAdding(true)} disabled={people.length < 2} />
      )}
    </div>
  )
}

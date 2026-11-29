import { useMemo, useState } from 'react'
import { draw, isDrawable } from '../lib/draw'
import { blankPerson, budgetLabel, livePairs, type Budget, type Exchange } from '../lib/exchange'
import { duplicateName, initialsOf, plural } from '../lib/names'
import { cardList } from '../components/Card'
import { AddRow, PersonEntryRow } from '../components/PersonRows'
import { KeepApart } from '../components/KeepApart'
import { OptionTiles } from '../components/OptionTiles'
import { DateRow } from '../components/DateRow'
import { WishlistInviteCard } from '../components/Wishlist'
import { HeroButton } from '../components/Button'
import { Divided, Note, SectionLabel } from '../components/Heading'

const MIN_PEOPLE = 3

export default function Setup({
  exchange: ex,
  onChange,
  onDraw,
}: {
  exchange: Exchange
  onChange: (ex: Exchange) => void
  onDraw: (ex: Exchange) => void
}) {
  const [focusId, setFocusId] = useState<string | null>(null)
  const set = (patch: Partial<Exchange>) => onChange({ ...ex, ...patch })

  const named = ex.people.filter((p) => p.name.trim())
  const apart = livePairs(ex.apart, ex.people)
  const dupe = duplicateName(named.map((p) => p.name))

  // Only re-check when who's in the draw or the rules change, not on every keystroke.
  const key = `${named.map((p) => p.id).join()}|${apart.map((p) => p.join('-')).join()}`
  const drawable = useMemo(() => isDrawable(named.map((p) => p.id), apart), [key]) // eslint-disable-line react-hooks/exhaustive-deps

  const blocker =
    named.length < MIN_PEOPLE
      ? `Add ${plural(MIN_PEOPLE - named.length, 'more person', 'more people')}`
      : dupe
        ? `Two people are called ${dupe}`
        : !drawable
          ? 'Too many people kept apart'
          : null
  const detail = blocker
    ? [blocker]
    : [plural(named.length, 'person', 'people'), budgetLabel(ex.budget).replace(' spending', '')]

  const rename = (id: string, name: string) => set({ people: ex.people.map((p) => (p.id === id ? { ...p, name } : p)) })
  const remove = (id: string) => {
    const people = ex.people.filter((p) => p.id !== id)
    set({ people: people.length ? people : [blankPerson()], apart: ex.apart.filter(([a, b]) => a !== id && b !== id) })
  }
  const addPerson = () => {
    const p = blankPerson()
    setFocusId(p.id)
    set({ people: [...ex.people, p] })
  }
  const next = (i: number) => {
    const after = ex.people[i + 1]
    if (after) document.getElementById(`person-${after.id}`)?.focus()
    else addPerson()
  }

  const start = () => {
    const people = named.map((p) => ({ ...p, name: p.name.trim().replace(/\s+/g, ' ') }))
    const matches = draw(
      people.map((p) => p.id),
      apart,
    )
    if (!matches) return
    onDraw({ ...ex, people, apart, matches, delivered: {}, drawnAt: new Date().toISOString() })
  }

  return (
    <div>
      <header className="flex flex-col items-center gap-3 px-4 pt-8 pb-4 text-center">
        <span className="text-[2.75rem] leading-none" aria-hidden>
          🎁
        </span>
        <input
          className="box-border w-full appearance-none border-0 bg-transparent p-0 text-center font-sans text-display text-fg outline-none placeholder:text-fg-subtle"
          placeholder="Secret Santa"
          aria-label="Name your gift exchange"
          value={ex.name}
          autoCapitalize="words"
          autoComplete="off"
          onChange={(e) => set({ name: e.target.value })}
        />
        <Divided
          parts={ex.name.trim() ? ['Secret Santa', plural(named.length, 'person', 'people')] : ['Tap the title to name your exchange']}
          className="text-eyebrow text-fg-muted"
        />
      </header>

      <div className="mx-8">
        <SectionLabel aside={named.length ? plural(named.length, 'person', 'people') : undefined}>Who's in</SectionLabel>
        <div className={cardList}>
          {ex.people.map((p, i) => (
            <PersonEntryRow
              key={p.id}
              id={p.id}
              index={i}
              name={p.name}
              autoFocus={p.id === focusId}
              onName={(name) => rename(p.id, name)}
              onEnter={() => next(i)}
              onRemove={() => remove(p.id)}
            />
          ))}
          <AddRow label="Add person" onClick={addPerson} />
        </div>
        {dupe && <Note>Two people are called {dupe}. Add a surname or initial so everyone knows who's who.</Note>}

        {named.length >= 2 && (
          <>
            <SectionLabel>Wishlists</SectionLabel>
            <WishlistInviteCard exchange={ex} />
            <Note>Send it to the group chat now, or after the draw. Wishlists ride along with each Santa’s name.</Note>
          </>
        )}

        <SectionLabel>Keep apart</SectionLabel>
        <KeepApart people={named} pairs={apart} onChange={(pairs) => set({ apart: pairs })} />
        <Note>
          {!drawable && named.length >= MIN_PEOPLE
            ? 'With these rules there’s no way to draw names. Remove a pair or add more people.'
            : 'Couples, housemates, or anyone who shouldn’t draw each other.'}
        </Note>

        <SectionLabel>Spending limit</SectionLabel>
        <OptionTiles<Budget>
          label="Spending limit"
          value={ex.budget}
          onChange={(budget) => set({ budget })}
          options={[
            { value: '20', badge: '$20', title: 'Small' },
            { value: '50', badge: '$50', title: 'Classic' },
            { value: '100', badge: '$100', title: 'Big' },
            { value: '250', badge: '$250', title: 'Lavish' },
            { value: 'none', badge: '–', title: 'No limit' },
          ]}
        />

        <SectionLabel>Exchange day</SectionLabel>
        <DateRow value={ex.date} onChange={(date) => set({ date })} />

        <div className="pt-8 pb-8">
          <HeroButton
            disabled={!!blocker}
            onClick={start}
            title="Draw names"
            detail={detail}
            baubles={ex.people.map((p) => initialsOf(p.name))}
          />
        </div>
      </div>
    </div>
  )
}

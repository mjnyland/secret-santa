import { useEffect, useState } from 'react'
import { ArrowLeft, Check } from 'lucide-react'
import { titleOf } from '../lib/exchange'
import { initialsOf } from '../lib/names'
import { shareOrCopy } from '../lib/share'
import { cleanItems, MAX_ITEM_LENGTH, MAX_ITEMS, replyLink, type Invite } from '../lib/wishlist'
import { Bauble, cardList, hangingRow } from '../components/Card'
import { AddRow } from '../components/PersonRows'
import { PrimaryButton } from '../components/Button'
import { DisplayTitle, Note, SectionLabel } from '../components/Heading'

const draftKey = (x: string, p: string) => `santa.wish.${x}.${p}`
const readDraft = (x: string, p: string): string[] | null => {
  try {
    return JSON.parse(localStorage.getItem(draftKey(x, p)) ?? 'null')
  } catch {
    return null
  }
}

/** Opened from the group link: pick your name, write a few ideas, send them back to the organizer. */
export default function WishlistForm({ invite }: { invite: Invite }) {
  const [personId, setPersonId] = useState<string | null>(null)
  const name = invite.p.find(([id]) => id === personId)?.[1] ?? ''
  const event = titleOf(invite.e)

  if (!personId) {
    return (
      <div>
        <DisplayTitle icon="📝" subtitle={[event]}>
          Add your wishlist
        </DisplayTitle>
        <div className="mx-8 pb-10">
          <SectionLabel>Who are you?</SectionLabel>
          <div className={cardList}>
            {invite.p.map(([id, n]) => (
              <button
                key={id}
                className={`flex min-h-card-min w-full cursor-pointer items-center gap-3.5 border-0 bg-transparent py-4 text-left font-sans text-fg ${hangingRow}`}
                onClick={() => setPersonId(id)}
              >
                <Bauble tone="filled" hang>
                  {initialsOf(n)}
                </Bauble>
                <span className="min-w-0 flex-1 truncate text-xl font-semibold">{n}</span>
                {readDraft(invite.x, id)?.length ? <Check size={20} strokeWidth={3} className="text-fg-muted" aria-label="Started" /> : null}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return <Editor key={personId} invite={invite} personId={personId} name={name} onBack={() => setPersonId(null)} />
}

function Editor({ invite, personId, name, onBack }: { invite: Invite; personId: string; name: string; onBack: () => void }) {
  const [items, setItems] = useState<string[]>(() => readDraft(invite.x, personId) ?? ['', '', ''])
  const [focus, setFocus] = useState<number | null>(null)
  const [sent, setSent] = useState<'shared' | 'copied' | null>(null)
  const event = titleOf(invite.e)
  const clean = cleanItems(items)

  useEffect(() => {
    try {
      localStorage.setItem(draftKey(invite.x, personId), JSON.stringify(items))
    } catch {
      /* private mode: the draft just isn't kept */
    }
  }, [items, invite.x, personId])

  const setItem = (i: number, v: string) => setItems((xs) => xs.map((x, j) => (j === i ? v : x)))
  const add = () => {
    if (items.length >= MAX_ITEMS) return
    setFocus(items.length)
    setItems((xs) => [...xs, ''])
  }

  const send = async () => {
    const outcome = await shareOrCopy({
      title: `${name}'s wishlist`,
      text: `🎁 Here's my wishlist for ${event}. Tap to add it — ${name}`,
      url: replyLink({ x: invite.x, p: personId, n: name, w: clean }),
    })
    if (outcome === 'shared' || outcome === 'copied') setSent(outcome)
  }

  return (
    <div>
      <button
        className="ml-6 mt-5 flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-2 font-sans text-base font-semibold text-fg-muted"
        onClick={onBack}
      >
        <ArrowLeft size={18} strokeWidth={2.5} aria-hidden /> Not {name.split(' ')[0]}?
      </button>
      <DisplayTitle subtitle={[event]}>Hi {name.split(' ')[0]}</DisplayTitle>

      <div className="mx-8 pb-10">
        <SectionLabel aside={`${clean.length} of ${MAX_ITEMS}`}>Gift ideas</SectionLabel>
        <div className={cardList}>
          {items.map((item, i) => (
            <label key={i} className="flex items-center gap-3.5 py-3.5">
              <span className="w-5 flex-none text-right font-deco text-base font-bold text-fg-subtle">{i + 1}</span>
              <input
                className="box-border min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 font-sans text-lg font-semibold text-fg outline-none placeholder:font-medium placeholder:text-fg-subtle"
                placeholder={['Something you’d love', 'Paste a link to a product', 'Sizes, colours, hobbies…'][i] ?? 'Another idea'}
                value={item}
                maxLength={MAX_ITEM_LENGTH}
                autoFocus={i === focus}
                autoComplete="off"
                enterKeyHint="next"
                onChange={(e) => setItem(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return
                  e.preventDefault()
                  const next = e.currentTarget.closest('label')?.nextElementSibling?.querySelector('input')
                  if (next) next.focus()
                  else add()
                }}
              />
            </label>
          ))}
          {items.length < MAX_ITEMS && <AddRow label="Add an idea" onClick={add} />}
        </div>
        <Note>Only your Secret Santa will see this. Links show up as tappable buttons.</Note>

        <div className="pt-8">
          <PrimaryButton disabled={!clean.length} onClick={send}>
            {sent ? 'Send again' : 'Send to organizer'}
          </PrimaryButton>
        </div>
        {sent && (
          <p className="m-0 mt-4 flex items-center justify-center gap-1.5 text-center text-base font-semibold text-fg">
            <Check size={18} strokeWidth={3} aria-hidden />
            {sent === 'copied' ? 'Copied. Paste it in a message to your organizer.' : 'Sent. Your organizer will add it.'}
          </p>
        )}
      </div>
    </div>
  )
}

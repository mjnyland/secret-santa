import { useState } from 'react'
import { Check, Eye, Pencil, RefreshCw, ScrollText, Send, Shuffle } from 'lucide-react'
import { draw } from '../lib/draw'
import { formatDate, titleOf, type Exchange, type Person } from '../lib/exchange'
import { initialsOf, plural } from '../lib/names'
import { linkFor } from '../lib/slip'
import { shareOrCopy } from '../lib/share'
import { WishlistInviteCard } from '../components/Wishlist'
import { Bauble, IconChip, cardList, cardSurface, hangingRow } from '../components/Card'
import { SecondaryButton } from '../components/Button'
import { DisplayTitle, Note, SectionLabel } from '../components/Heading'

export default function Drawn({
  exchange: ex,
  onChange,
  onPass,
  onEdit,
}: {
  exchange: Exchange
  onChange: (ex: Exchange) => void
  onPass: (personId: string) => void
  onEdit: () => void
}) {
  const [copied, setCopied] = useState<string | null>(null)
  const title = titleOf(ex.name)
  const done = ex.people.filter((p) => ex.delivered[p.id]).length
  const anySent = done > 0

  const markSent = (id: string) => {
    const { [id]: _, ...stale } = ex.stale ?? {}
    onChange({ ...ex, delivered: { ...ex.delivered, [id]: 'shared' }, stale })
  }

  const send = async (p: Person) => {
    const outcome = await shareOrCopy({
      title,
      text: `🎅 ${p.name}, your Secret Santa for ${title} is inside. It's just for you, so no peeking if you're not ${p.name}!`,
      url: linkFor(ex, p.id),
    })
    if (outcome === 'copied') {
      setCopied(p.id)
      setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 2500)
    }
    if (outcome === 'shared' || outcome === 'copied') markSent(p.id)
  }

  const confirmRedo = (what: string) =>
    !anySent || window.confirm(`${what}? ${plural(done, 'person has', 'people have')} already got a name. Their old links will still show the old names, so send everyone a new one.`)

  const redraw = () => {
    if (!confirmRedo('Draw again')) return
    const matches = draw(ex.people.map((p) => p.id), ex.apart)
    if (matches) onChange({ ...ex, matches, delivered: {}, stale: {}, drawnAt: new Date().toISOString() })
  }

  const status = (p: Person) =>
    copied === p.id
      ? 'Link copied, paste it to them'
      : ex.stale?.[p.id]
        ? 'New wishlist, resend'
        : ex.delivered[p.id] === 'shared'
        ? 'Link sent'
        : ex.delivered[p.id] === 'revealed'
          ? 'Saw it on this phone'
          : 'Not sent yet'

  return (
    <div>
      <DisplayTitle icon="🎄" subtitle={[title, formatDate(ex.date)].filter(Boolean)}>
        Names drawn
      </DisplayTitle>

      <div className="mx-8">
        <p className="m-0 px-1 text-center text-lg text-balance text-fg-muted">
          Nobody knows who got who, not even you. Send each person their private link, or pass this phone round.
        </p>

        <SectionLabel aside={`${done} of ${ex.people.length} told`}>Tell everyone</SectionLabel>
        <div className={cardList}>
          {ex.people.map((p) => {
            const stale = !!ex.stale?.[p.id]
            const sent = !!ex.delivered[p.id] && !stale
            const hasList = !!ex.wishlists?.[p.id]?.length
            return (
              <div key={p.id} className={`flex min-h-card-min items-center gap-3 py-4 ${hangingRow}`}>
                <Bauble tone="filled" hang>
                  {initialsOf(p.name)}
                </Bauble>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-lg font-semibold leading-snug">{p.name}</span>
                    {hasList && <ScrollText size={15} strokeWidth={2.5} className="flex-none text-fg-muted" aria-label="Wishlist in" />}
                  </span>
                  <span className={`flex items-center gap-1 text-sm ${sent || stale ? 'font-semibold text-fg' : 'text-fg-muted'}`}>
                    {sent && <Check size={15} strokeWidth={3} aria-hidden />}
                    {stale && <RefreshCw size={14} strokeWidth={3} aria-hidden />}
                    {status(p)}
                  </span>
                </span>
                <span className="flex flex-none gap-2">
                  <IconChip label={`Show ${p.name} on this phone`} onClick={() => onPass(p.id)}>
                    <Eye size={20} strokeWidth={2.25} aria-hidden />
                  </IconChip>
                  <IconChip label={`Send ${p.name} their link`} onClick={() => send(p)}>
                    <Send size={19} strokeWidth={2.25} className="-translate-x-px translate-y-px" aria-hidden />
                  </IconChip>
                </span>
              </div>
            )
          })}
        </div>
        <Note>
          <Send size={14} strokeWidth={2.5} className="mr-1 inline align-[-1px]" aria-hidden />
          sends a private link. <Eye size={15} strokeWidth={2.5} className="mx-1 inline align-[-2px]" aria-hidden />
          shows their name here, once you've handed the phone over. Don’t open anyone else’s link, or you’ll spoil it.
        </Note>

        <SectionLabel>Wishlists</SectionLabel>
        <WishlistInviteCard exchange={ex} />
        <Note>Wishlists that arrive before you send someone their link go in automatically.</Note>

        <div className={`${cardSurface} mt-9 grid grid-cols-2 border-0 bg-transparent`}>
          <SecondaryButton className="mr-1.5" onClick={redraw}>
            <Shuffle size={20} strokeWidth={2.25} aria-hidden /> Redraw
          </SecondaryButton>
          <SecondaryButton
            className="ml-1.5"
            onClick={() => {
              if (confirmRedo('Change the group')) onEdit()
            }}
          >
            <Pencil size={18} strokeWidth={2.25} aria-hidden /> Edit group
          </SecondaryButton>
        </div>
        <div className="h-8" />
      </div>
    </div>
  )
}

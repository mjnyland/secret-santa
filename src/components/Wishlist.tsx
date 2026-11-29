import { useState } from 'react'
import { ExternalLink, Check, ScrollText, Send } from 'lucide-react'
import type { Exchange } from '../lib/exchange'
import { plural } from '../lib/names'
import { shareOrCopy } from '../lib/share'
import { inviteLink } from '../lib/wishlist'
import { cardList, cardSurface, IconChip } from './Card'

const URL_RE = /(https?:\/\/[^\s]+)/g

/** "Lego set https://amazon.com/xyz" → text plus a tappable "amazon.com" link. */
function ItemText({ text }: { text: string }) {
  return (
    <>
      {text.split(URL_RE).map((part, i) => {
        if (!URL_RE.test(part)) return <span key={i}>{part}</span>
        URL_RE.lastIndex = 0
        let host = part
        try {
          host = new URL(part).hostname.replace(/^www\./, '')
        } catch {
          /* not a parseable URL: show as is */
        }
        return (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-fg underline decoration-fg-subtle underline-offset-4"
          >
            {host}
            <ExternalLink size={14} strokeWidth={2.5} aria-hidden />
          </a>
        )
      })}
    </>
  )
}

/** A person's wishlist as a card of numbered rows. */
export function WishlistItems({ items }: { items: string[] }) {
  return (
    <ol className={`${cardList} m-0 list-none text-left`}>
      {items.map((item, i) => (
        <li key={i} className="flex items-baseline gap-3.5 py-3.5">
          <span className="w-5 flex-none text-right font-deco text-base font-bold text-fg-subtle">{i + 1}</span>
          <span className="min-w-0 flex-1 text-lg break-words">
            <ItemText text={item} />
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Organizer's card for the one group link that collects everyone's wishlist. */
export function WishlistInviteCard({ exchange: ex }: { exchange: Exchange }) {
  const [copied, setCopied] = useState(false)
  const named = ex.people.filter((p) => p.name.trim())
  const got = named.filter((p) => ex.wishlists?.[p.id]?.length).length
  const title = ex.name.trim() || 'Secret Santa'

  const send = async () => {
    const outcome = await shareOrCopy({
      title: `${title} wishlists`,
      text: `🎁 ${title}: add your wishlist so your Secret Santa knows what to get you. Tap your name, add a few ideas, then send it back to me.`,
      url: inviteLink(ex),
    })
    if (outcome === 'copied') {
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className={`${cardSurface} flex min-h-card-min items-center gap-3.5 px-5 py-4`}>
      <span className="grid size-avatar flex-none place-items-center rounded-full bg-string text-fg" aria-hidden>
        <ScrollText size={26} strokeWidth={2.25} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold leading-snug">Wishlist link</span>
        <span className={`flex items-center gap-1 text-sm ${got ? 'font-semibold text-fg' : 'text-fg-muted'}`}>
          {copied ? (
            'Link copied, paste it in the group chat'
          ) : got ? (
            <>
              <Check size={15} strokeWidth={3} aria-hidden /> {got} of {plural(named.length, 'wishlist')} in
            </>
          ) : (
            'One link for the whole group'
          )}
        </span>
      </span>
      <IconChip label="Send the wishlist link" onClick={send}>
        <Send size={19} strokeWidth={2.25} className="-translate-x-px translate-y-px" aria-hidden />
      </IconChip>
    </div>
  )
}

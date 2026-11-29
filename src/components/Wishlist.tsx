import { useState } from 'react'
import { ExternalLink, Check, ClipboardPaste, Copy, ScrollText, Send } from 'lucide-react'
import type { Exchange } from '../lib/exchange'
import { plural } from '../lib/names'
import { shareOrCopy } from '../lib/share'
import { inviteLink } from '../lib/wishlist'
import { openReply, replyTokenIn } from '../lib/paste'
import { cardList, IconChip } from './Card'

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

  const message = {
    title: `${title} wishlists`,
    text: `🎁 ${title}: add your wishlist so your Secret Santa knows what to get you. Tap your name, add a few ideas, then send it back to me.`,
  }
  const flashCopied = () => {
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }
  const send = async () => {
    if ((await shareOrCopy({ ...message, url: inviteLink(ex) })) === 'copied') flashCopied()
  }
  /** Just the link, for pasting wherever (group chat, email, a note). */
  const copy = async () => {
    const url = inviteLink(ex)
    try {
      await navigator.clipboard.writeText(url)
      flashCopied()
    } catch {
      window.prompt('Copy the wishlist link', url)
    }
  }

  return (
    <div className={cardList}>
      <div className="flex min-h-card-min items-center gap-3.5 py-4">
        <span className="grid size-avatar flex-none place-items-center rounded-full bg-string text-fg" aria-hidden>
          <ScrollText size={26} strokeWidth={2.25} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold leading-snug">Wishlist link</span>
          <span className={`flex items-center gap-1 text-sm ${got ? 'font-semibold text-fg' : 'text-fg-muted'}`}>
            {copied ? (
              'Copied, paste it in the group chat'
            ) : got ? (
              <>
                <Check size={15} strokeWidth={3} aria-hidden /> {got} of {plural(named.length, 'wishlist')} in
              </>
            ) : (
              'One link for the whole group'
            )}
          </span>
        </span>
        <span className="flex flex-none gap-2">
          <IconChip label="Copy the wishlist link" onClick={copy}>
            {copied ? <Check size={20} strokeWidth={3} aria-hidden /> : <Copy size={18} strokeWidth={2.25} aria-hidden />}
          </IconChip>
          <IconChip label="Send the wishlist link" onClick={send}>
            <Send size={19} strokeWidth={2.25} className="-translate-x-px translate-y-px" aria-hidden />
          </IconChip>
        </span>
      </div>
      <PasteRow />
    </div>
  )
}

/**
 * Add a wishlist someone sent back by pasting their link. Needed when the link opens somewhere
 * that can't see this exchange, e.g. Safari when the organizer uses the home-screen app.
 */
function PasteRow() {
  const [typing, setTyping] = useState(false)
  const [text, setText] = useState('')
  const [error, setError] = useState(false)

  const tryText = (t: string) => {
    const token = replyTokenIn(t)
    if (token) openReply(token)
    else setError(true)
    return !!token
  }
  const paste = async () => {
    try {
      const clip = await navigator.clipboard.readText()
      if (replyTokenIn(clip)) return tryText(clip)
    } catch {
      /* clipboard blocked: fall back to a paste box */
    }
    setTyping(true)
  }

  if (typing) {
    return (
      <div className="py-4">
        <input
          className="box-border w-full appearance-none rounded-field border-2 border-transparent bg-string px-3.5 py-3 font-sans text-lg text-fg outline-none placeholder:text-fg-subtle focus:border-focus"
          placeholder="Paste the wishlist link here"
          value={text}
          autoFocus
          onChange={(e) => {
            setText(e.target.value)
            setError(false)
            if (replyTokenIn(e.target.value)) tryText(e.target.value)
          }}
        />
        <p className="m-0 mt-2 text-sm text-fg-muted">
          {error ? 'That doesn’t look like a wishlist link. Copy the whole link from their message.' : 'Long-press their message, copy, then paste here.'}
        </p>
      </div>
    )
  }

  return (
    <button
      className="flex w-full cursor-pointer items-center gap-3.5 border-0 bg-transparent py-4 text-left font-sans text-fg"
      onClick={paste}
    >
      <span className="box-border grid size-avatar flex-none place-items-center rounded-full border border-dashed border-border-strong text-fg-subtle" aria-hidden>
        <ClipboardPaste size={24} strokeWidth={2.25} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold leading-snug">Paste a wishlist</span>
        <span className="block text-sm text-fg-muted">If tapping their link didn’t add it</span>
      </span>
    </button>
  )
}

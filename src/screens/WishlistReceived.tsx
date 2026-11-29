import { useEffect, useState } from 'react'
import { loadExchange, saveExchange } from '../lib/storage'
import { titleOf } from '../lib/exchange'
import { importReply, type ImportResult, type Reply } from '../lib/wishlist'
import { DisplayTitle, Note } from '../components/Heading'
import { PrimaryButton } from '../components/Button'
import { WishlistItems } from '../components/Wishlist'

const goHome = () => {
  history.replaceState(null, '', import.meta.env.BASE_URL)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

/** The organizer tapped a wishlist someone sent back: save it into the exchange on this phone. */
export default function WishlistReceived({ reply }: { reply: Reply }) {
  const [result] = useState<ImportResult>(() => importReply(loadExchange(), reply))
  useEffect(() => {
    if (result.ok) saveExchange(result.exchange)
  }, [result])

  if (!result.ok) return <NotHere reply={reply} reason={result.reason} />

  return (
    <div className="box-border flex min-h-dvh flex-col px-8 pb-8">
      <DisplayTitle icon="📬" subtitle={[titleOf(result.exchange.name)]}>
        Got {result.name}’s wishlist
      </DisplayTitle>
      {result.items.length ? <WishlistItems items={result.items} /> : <Note>They sent an empty list.</Note>}
      {result.resend && (
        <Note>
          {result.resend} already has their name, so send {result.resend} their link again to include this wishlist.
        </Note>
      )}
      <div className="mt-auto pt-10">
        <PrimaryButton onClick={goHome}>Done</PrimaryButton>
      </div>
    </div>
  )
}

/**
 * Opened somewhere that doesn't have this Secret Santa: usually the organizer's Safari when they
 * set it up in the home-screen app, or the link was forwarded. Show the list and how to add it.
 */
function NotHere({ reply, reason }: { reply: Reply; reason: 'other-exchange' | 'not-in-group' }) {
  const [copied, setCopied] = useState(false)
  const first = reply.n.split(' ')[0]
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopied(true)
    } catch {
      window.prompt('Copy this link', location.href)
    }
  }

  if (reason === 'not-in-group') {
    return (
      <div className="box-border flex min-h-dvh flex-col px-8 pb-8">
        <DisplayTitle icon="📮">{first}’s wishlist</DisplayTitle>
        <Note>{reply.n} isn’t in this Secret Santa any more, so there’s nowhere to add this wishlist.</Note>
        <div className="mt-auto pt-10">
          <PrimaryButton onClick={goHome}>Open Secret Santa</PrimaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="box-border flex min-h-dvh flex-col px-8 pb-8">
      <DisplayTitle icon="📮" subtitle={['For the organizer']}>
        {first}’s wishlist
      </DisplayTitle>
      {reply.w.length ? <WishlistItems items={reply.w} /> : <Note>They sent an empty list.</Note>}
      <ol className="m-0 mt-6 flex list-none flex-col gap-2 p-0 px-1 text-base text-fg-muted">
        <li>
          <b className="text-fg">Organizing?</b> This phone’s browser can’t see your Secret Santa. That’s normal if you
          use it from your home screen.
        </li>
        <li>1. Copy this link</li>
        <li>2. Open Secret Santa from your home screen</li>
        <li>3. Tap <b className="text-fg">Paste a wishlist</b></li>
        <li className="mt-2">Not the organizer? Send this link to them.</li>
      </ol>
      <div className="mt-auto pt-10">
        <PrimaryButton onClick={copy}>{copied ? 'Copied' : 'Copy link'}</PrimaryButton>
      </div>
    </div>
  )
}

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

  if (!result.ok) {
    return (
      <div className="box-border flex min-h-dvh flex-col px-8 pb-8">
        <DisplayTitle icon="📮">Send this to your organizer</DisplayTitle>
        <p className="m-0 text-center text-lg text-balance text-fg-muted">
          {result.reason === 'not-in-group'
            ? `${reply.n} isn’t in this Secret Santa any more, so there’s nowhere to add this wishlist.`
            : `This is ${reply.n}’s wishlist. It only works on the phone that set up the Secret Santa, so pass the link on to them.`}
        </p>
        <div className="mt-auto pt-10">
          <PrimaryButton onClick={goHome}>Open Secret Santa</PrimaryButton>
        </div>
      </div>
    )
  }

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

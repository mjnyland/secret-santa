import { useEffect, useState } from 'react'
import { blankExchange, type Exchange } from './lib/exchange'
import { loadExchange, saveExchange } from './lib/storage'
import { REVEAL_PREFIX } from './lib/slip'
import Setup from './screens/Setup'
import Drawn from './screens/Drawn'
import PassPhone from './screens/PassPhone'
import LinkReveal from './screens/LinkReveal'
import WishlistForm from './screens/WishlistForm'
import WishlistReceived from './screens/WishlistReceived'
import { INVITE_PREFIX, REPLY_PREFIX, decodeInvite, decodeReply } from './lib/wishlist'

function useHash() {
  const [hash, setHash] = useState(() => location.hash)
  useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return hash
}

export default function App() {
  const hash = useHash()
  return (
    <main className="mx-auto w-full max-w-lg">
      <Route hash={hash} />
    </main>
  )
}

function Route({ hash }: { hash: string }) {
  if (hash.startsWith(REVEAL_PREFIX)) return <LinkReveal token={hash.slice(REVEAL_PREFIX.length)} />
  if (hash.startsWith(INVITE_PREFIX)) {
    const invite = decodeInvite(hash.slice(INVITE_PREFIX.length))
    if (invite) return <WishlistForm invite={invite} />
  }
  if (hash.startsWith(REPLY_PREFIX)) {
    const reply = decodeReply(hash.slice(REPLY_PREFIX.length))
    // keyed so a second wishlist link opened in the same tab imports too
    if (reply) return <WishlistReceived key={hash} reply={reply} />
  }
  if (hash.startsWith(INVITE_PREFIX) || hash.startsWith(REPLY_PREFIX)) return <LinkReveal token="" />
  return <Organizer key={hash} />
}

/** The organizer's side: set up the group, draw, then hand out names. Saved on every change. */
function Organizer() {
  const [ex, setEx] = useState<Exchange>(() => loadExchange() ?? blankExchange())
  const [passing, setPassing] = useState<string | null>(null)

  useEffect(() => saveExchange(ex), [ex])
  useEffect(() => window.scrollTo(0, 0), [!!ex.matches, passing])

  if (!ex.matches) return <Setup exchange={ex} onChange={setEx} onDraw={setEx} />

  if (passing) {
    return (
      <PassPhone
        exchange={ex}
        personId={passing}
        onCancel={() => setPassing(null)}
        onDone={() => {
          const { [passing]: _, ...stale } = ex.stale ?? {}
          setEx({ ...ex, delivered: { ...ex.delivered, [passing]: ex.delivered[passing] ?? 'revealed' }, stale })
          setPassing(null)
        }}
      />
    )
  }

  return (
    <Drawn
      exchange={ex}
      onChange={setEx}
      onPass={setPassing}
      onEdit={() => setEx({ ...ex, matches: undefined, delivered: {}, drawnAt: undefined })}
    />
  )
}

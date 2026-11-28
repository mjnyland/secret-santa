import { useEffect, useState } from 'react'
import { blankExchange, type Exchange } from './lib/exchange'
import { loadExchange, saveExchange } from './lib/storage'
import { REVEAL_PREFIX } from './lib/slip'
import Setup from './screens/Setup'
import Drawn from './screens/Drawn'
import PassPhone from './screens/PassPhone'
import LinkReveal from './screens/LinkReveal'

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
      {hash.startsWith(REVEAL_PREFIX) ? <LinkReveal token={hash.slice(REVEAL_PREFIX.length)} /> : <Organizer />}
    </main>
  )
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
          if (!ex.delivered[passing]) setEx({ ...ex, delivered: { ...ex.delivered, [passing]: 'revealed' } })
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

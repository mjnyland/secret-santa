import { useState } from 'react'
import { budgetLabel, formatDate, titleOf, type Exchange } from '../lib/exchange'
import { initialsOf } from '../lib/names'
import { Bauble } from '../components/Card'
import { PrimaryButton, SecondaryButton } from '../components/Button'
import { Unwrap } from '../components/Unwrap'

/** Show one person their name on the organizer's phone: hand-off screen first, then the unwrap. */
export default function PassPhone({
  exchange: ex,
  personId,
  onDone,
  onCancel,
}: {
  exchange: Exchange
  personId: string
  onDone: () => void
  onCancel: () => void
}) {
  const [ready, setReady] = useState(false)
  const giver = ex.people.find((p) => p.id === personId)
  const receiver = ex.people.find((p) => p.id === ex.matches?.[personId])
  if (!giver || !receiver) return null

  if (!ready) {
    return (
      <div className="box-border flex min-h-dvh flex-col items-center px-8 pt-16 pb-8 text-center">
        <span className="pt-6">
          <Bauble tone="filled" size="lg">
            {initialsOf(giver.name)}
          </Bauble>
        </span>
        <h1 className="m-0 mt-8 text-display text-balance">Pass the phone to {giver.name}</h1>
        <p className="m-0 mt-4 max-w-72 text-lg text-balance text-fg-muted">
          Everyone else, look away. Only {giver.name} should see the next screen.
        </p>
        <div className="mt-auto flex w-full max-w-sm flex-col gap-3 pt-10">
          <PrimaryButton onClick={() => setReady(true)}>I'm {giver.name}</PrimaryButton>
          <SecondaryButton onClick={onCancel}>Cancel</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <Unwrap
      event={titleOf(ex.name)}
      giver={giver.name}
      receiver={receiver.name}
      facts={[budgetLabel(ex.budget), formatDate(ex.date)].filter(Boolean)}
      wishlist={ex.wishlists?.[receiver.id]}
      closeLabel="Got it, hide it"
      onClose={onDone}
    />
  )
}

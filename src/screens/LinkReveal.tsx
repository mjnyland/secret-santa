import { budgetLabel, formatDate, titleOf } from '../lib/exchange'
import { decodeSlip } from '../lib/slip'
import { DisplayTitle } from '../components/Heading'
import { Unwrap } from '../components/Unwrap'

const home = import.meta.env.BASE_URL

/** What someone sees when they open their private link. Never touches the organizer's saved exchange. */
export default function LinkReveal({ token }: { token: string }) {
  const slip = decodeSlip(token)
  const startOwn = (
    <a href={home} className="mt-6 text-base font-semibold text-fg-muted underline underline-offset-4">
      Organizing your own? Start a Secret Santa
    </a>
  )

  if (!slip) {
    return (
      <div className="box-border flex min-h-dvh flex-col items-center px-8 pb-8 text-center">
        <DisplayTitle icon="🧦">This link doesn’t work</DisplayTitle>
        <p className="m-0 max-w-72 text-lg text-balance text-fg-muted">
          It may have been cut off when it was pasted. Ask your organizer to send it again.
        </p>
        <div className="mt-auto">{startOwn}</div>
      </div>
    )
  }

  return (
    <Unwrap
      event={titleOf(slip.e)}
      giver={slip.g}
      receiver={slip.r}
      facts={[budgetLabel(slip.b), formatDate(slip.d)].filter(Boolean)}
      wishlist={slip.w}
      closeLabel="Wrap it back up"
      onClose={() => {}}
      footer={startOwn}
    />
  )
}

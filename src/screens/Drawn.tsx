import { useState } from 'react'
import { Check, Eye, Pencil, Send, Shuffle } from 'lucide-react'
import { draw } from '../lib/draw'
import { formatDate, titleOf, type Exchange, type Person } from '../lib/exchange'
import { initialsOf, plural } from '../lib/names'
import { linkFor } from '../lib/slip'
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

  const markSent = (id: string) => onChange({ ...ex, delivered: { ...ex.delivered, [id]: 'shared' } })

  const send = async (p: Person) => {
    const url = linkFor(ex, p.id)
    const text = `🎅 ${p.name}, your Secret Santa for ${title} is inside. It's just for you, so no peeking if you're not ${p.name}!`
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return markSent(p.id)
      }
    } catch (e) {
      if ((e as Error).name === 'AbortError') return // closed the share sheet
    }
    try {
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(p.id)
      setTimeout(() => setCopied((c) => (c === p.id ? null : c)), 2500)
      markSent(p.id)
    } catch {
      window.prompt(`Copy ${p.name}'s private link`, url)
    }
  }

  const confirmRedo = (what: string) =>
    !anySent || window.confirm(`${what}? ${plural(done, 'person has', 'people have')} already got a name. Their old links will still show the old names, so send everyone a new one.`)

  const redraw = () => {
    if (!confirmRedo('Draw again')) return
    const matches = draw(ex.people.map((p) => p.id), ex.apart)
    if (matches) onChange({ ...ex, matches, delivered: {}, drawnAt: new Date().toISOString() })
  }

  const status = (p: Person) =>
    copied === p.id
      ? 'Link copied, paste it to them'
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
            const sent = !!ex.delivered[p.id]
            return (
              <div key={p.id} className={`flex min-h-card-min items-center gap-3 py-4 ${hangingRow}`}>
                <Bauble tone="filled" hang>
                  {initialsOf(p.name)}
                </Bauble>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-lg font-semibold leading-snug">{p.name}</span>
                  <span className={`flex items-center gap-1 text-sm ${sent ? 'font-semibold text-fg' : 'text-fg-muted'}`}>
                    {sent && <Check size={15} strokeWidth={3} aria-hidden />}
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

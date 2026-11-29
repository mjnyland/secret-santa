import type { Budget, Exchange } from './exchange'

/** Everything one person needs to see, carried inside their private link. */
export interface Slip {
  /** exchange name */ e: string
  /** giver */ g: string
  /** receiver */ r: string
  b: Budget
  /** ISO date or '' */ d: string
}

/*
 * The slip is XOR-scrambled then base64url'd so the recipient's name isn't readable in the URL
 * (no accidental spoilers in a message preview). It is not encryption: there's no server, so
 * anyone determined could decode it. That's fine for Secret Santa.
 */
const KEY = new TextEncoder().encode('ho-ho-ho, no peeking')

function scramble(bytes: Uint8Array) {
  return bytes.map((b, i) => b ^ KEY[i % KEY.length]!)
}

export function encodeSlip(slip: Slip): string {
  const bytes = scramble(new TextEncoder().encode(JSON.stringify(slip)))
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeSlip(token: string): Slip | null {
  try {
    const bin = atob(token.replace(/-/g, '+').replace(/_/g, '/'))
    const bytes = scramble(Uint8Array.from(bin, (c) => c.charCodeAt(0)))
    const s = JSON.parse(new TextDecoder().decode(bytes)) as Partial<Slip>
    const str = (v: unknown) => typeof v === 'string'
    if (!str(s.e) || !str(s.g) || !str(s.r) || !str(s.d) || !['20', '50', '100', '250', 'none'].includes(s.b as string))
      return null
    if (!s.g!.trim() || !s.r!.trim()) return null
    return s as Slip
  } catch {
    return null
  }
}

export function slipFor(ex: Exchange, giverId: string): Slip | null {
  const giver = ex.people.find((p) => p.id === giverId)
  const receiver = ex.people.find((p) => p.id === ex.matches?.[giverId])
  if (!giver || !receiver) return null
  return { e: ex.name.trim(), g: giver.name, r: receiver.name, b: ex.budget, d: ex.date }
}

export const REVEAL_PREFIX = '#/r/'

export function linkFor(ex: Exchange, giverId: string): string {
  const slip = slipFor(ex, giverId)
  if (!slip) throw new Error(`No match for ${giverId}`)
  return `${location.origin}${import.meta.env.BASE_URL}${REVEAL_PREFIX}${encodeSlip(slip)}`
}

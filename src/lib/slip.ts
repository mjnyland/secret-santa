import { appLink, decode, encode, isStr, isStrList } from './codec'
import { BUDGETS, type Budget, type Exchange } from './exchange'

/** Everything one person needs to see, carried inside their private link. */
export interface Slip {
  /** exchange name */ e: string
  /** giver */ g: string
  /** receiver */ r: string
  b: Budget
  /** ISO date or '' */ d: string
  /** receiver's wishlist, if they sent one */ w?: string[]
}

export const encodeSlip = (slip: Slip) => encode(slip)

export function decodeSlip(token: string): Slip | null {
  const s = decode(token) as Partial<Slip> | null
  if (!s || !isStr(s.e) || !isStr(s.g) || !isStr(s.r) || !isStr(s.d) || !BUDGETS.includes(s.b as Budget)) return null
  if (s.w !== undefined && !isStrList(s.w)) return null
  if (!s.g.trim() || !s.r.trim()) return null
  return s as Slip
}

export function slipFor(ex: Exchange, giverId: string): Slip | null {
  const giver = ex.people.find((p) => p.id === giverId)
  const receiver = ex.people.find((p) => p.id === ex.matches?.[giverId])
  if (!giver || !receiver) return null
  const w = ex.wishlists?.[receiver.id]
  return { e: ex.name.trim(), g: giver.name, r: receiver.name, b: ex.budget, d: ex.date, ...(w?.length ? { w } : {}) }
}

export const REVEAL_PREFIX = '#/r/'

export function linkFor(ex: Exchange, giverId: string): string {
  const slip = slipFor(ex, giverId)
  if (!slip) throw new Error(`No match for ${giverId}`)
  return appLink(REVEAL_PREFIX + encodeSlip(slip))
}

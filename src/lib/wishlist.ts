import { appLink, decode, encode, isStr, isStrList } from './codec'
import type { Exchange } from './exchange'

export const MAX_ITEMS = 10
export const MAX_ITEM_LENGTH = 300

/** The one link the organizer sends to the whole group: who's in, so each person can pick their name. */
export interface Invite {
  /** exchange id */ x: string
  /** exchange name */ e: string
  /** people as [id, name] */ p: [string, string][]
}

/** What a person sends back to the organizer. */
export interface Reply {
  x: string
  /** person id */ p: string
  /** their name, for the confirmation screen */ n: string
  /** wishlist items */ w: string[]
}

export const INVITE_PREFIX = '#/g/'
export const REPLY_PREFIX = '#/w/'

export const cleanItems = (items: string[]) =>
  items
    .map((i) => i.trim().slice(0, MAX_ITEM_LENGTH))
    .filter(Boolean)
    .slice(0, MAX_ITEMS)

export function inviteLink(ex: Exchange) {
  const invite: Invite = {
    x: ex.id,
    e: ex.name.trim(),
    p: ex.people.filter((p) => p.name.trim()).map((p) => [p.id, p.name.trim()]),
  }
  return appLink(INVITE_PREFIX + encode(invite))
}

export function decodeInvite(token: string): Invite | null {
  const v = decode(token) as Partial<Invite> | null
  if (!v || !isStr(v.x) || !isStr(v.e) || !Array.isArray(v.p)) return null
  if (!v.p.every((pair) => isStrList(pair) && pair.length === 2)) return null
  return v.p.length ? (v as Invite) : null
}

export const replyLink = (reply: Reply) => appLink(REPLY_PREFIX + encode({ ...reply, w: cleanItems(reply.w) }))

export function decodeReply(token: string): Reply | null {
  const v = decode(token) as Partial<Reply> | null
  if (!v || !isStr(v.x) || !isStr(v.p) || !isStr(v.n) || !isStrList(v.w)) return null
  return { ...(v as Reply), w: cleanItems(v.w) }
}

export type ImportResult =
  | { ok: true; exchange: Exchange; name: string; items: string[]; resend: string | null }
  | { ok: false; reason: 'other-exchange' | 'not-in-group' }

/**
 * Add a reply to the organizer's exchange. If that person's Santa already has their name,
 * the Santa is flagged to get a fresh link (or another look on this phone) with the wishlist in it.
 */
export function importReply(ex: Exchange | null, reply: Reply): ImportResult {
  if (!ex || ex.id !== reply.x) return { ok: false, reason: 'other-exchange' }
  const person = ex.people.find((p) => p.id === reply.p)
  if (!person) return { ok: false, reason: 'not-in-group' }

  const santa = ex.matches && Object.keys(ex.matches).find((g) => ex.matches![g] === person.id)
  const changed = JSON.stringify(ex.wishlists?.[person.id] ?? []) !== JSON.stringify(reply.w)
  const resend = santa && changed && ex.delivered[santa] ? santa : null

  return {
    ok: true,
    name: person.name,
    items: reply.w,
    resend: resend ? ex.people.find((p) => p.id === resend)?.name ?? null : null,
    exchange: {
      ...ex,
      wishlists: { ...ex.wishlists, [person.id]: reply.w },
      stale: resend ? { ...ex.stale, [resend]: true } : ex.stale,
    },
  }
}

import { beforeAll, describe, expect, it } from 'vitest'
import { blankExchange, type Exchange } from './exchange'
import { decodeInvite, decodeReply, importReply, inviteLink, replyLink, MAX_ITEMS } from './wishlist'
import { decodeSlip, encodeSlip, slipFor } from './slip'

beforeAll(() => {
  // appLink reads location; vitest runs in node
  ;(globalThis as { location?: unknown }).location = { origin: 'https://x.test' }
})

const tokenOf = (url: string) => url.split('#/')[1]!.slice(2)

function drawn(): Exchange {
  return {
    ...blankExchange(),
    name: 'Nyland Christmas',
    people: [
      { id: 'a', name: 'Mike' },
      { id: 'b', name: 'Sarah' },
      { id: 'c', name: 'Tom' },
    ],
    matches: { a: 'b', b: 'c', c: 'a' },
  }
}

describe('wishlists', () => {
  it('invite link round-trips with everyone named', () => {
    const ex = drawn()
    ex.people.push({ id: 'd', name: '  ' })
    const invite = decodeInvite(tokenOf(inviteLink(ex)))!
    expect(invite.e).toBe('Nyland Christmas')
    expect(invite.p).toEqual([['a', 'Mike'], ['b', 'Sarah'], ['c', 'Tom']])
  })

  it('reply link cleans items', () => {
    const items = ['  Socks ', '', ...Array.from({ length: 20 }, (_, i) => `thing ${i}`)]
    const reply = decodeReply(tokenOf(replyLink({ x: 'e1', p: 'b', n: 'Sarah', w: items })))!
    expect(reply.w[0]).toBe('Socks')
    expect(reply.w).toHaveLength(MAX_ITEMS)
  })

  it('imports into the right exchange and carries into the Santa slip', () => {
    const ex = drawn()
    const r = importReply(ex, { x: ex.id, p: 'b', n: 'Sarah', w: ['Socks', 'https://example.com/book'] })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.resend).toBeNull()
    const slip = decodeSlip(encodeSlip(slipFor(r.exchange, 'a')!))!
    expect(slip.r).toBe('Sarah')
    expect(slip.w).toEqual(['Socks', 'https://example.com/book'])
  })

  it("flags the Santa for a resend when they already have their name", () => {
    const ex = { ...drawn(), delivered: { a: 'shared' as const } }
    const r = importReply(ex, { x: ex.id, p: 'b', n: 'Sarah', w: ['Socks'] })
    expect(r.ok && r.resend).toBe('Mike')
    expect(r.ok && r.exchange.stale).toEqual({ a: true })
    // same list again: nothing new to resend
    const again = importReply(r.ok ? { ...r.exchange, stale: {} } : ex, { x: ex.id, p: 'b', n: 'Sarah', w: ['Socks'] })
    expect(again.ok && again.resend).toBeNull()
  })

  it('rejects replies for another exchange or a removed person', () => {
    const ex = drawn()
    expect(importReply(ex, { x: 'nope', p: 'b', n: 'S', w: [] })).toEqual({ ok: false, reason: 'other-exchange' })
    expect(importReply(null, { x: ex.id, p: 'b', n: 'S', w: [] })).toEqual({ ok: false, reason: 'other-exchange' })
    expect(importReply(ex, { x: ex.id, p: 'zz', n: 'S', w: [] })).toEqual({ ok: false, reason: 'not-in-group' })
  })
})

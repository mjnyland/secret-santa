import { describe, expect, it } from 'vitest'
import { replyTokenIn } from './paste'

describe('pasting a wishlist', () => {
  it('finds the link inside a whole copied message', () => {
    const msg = "🎁 Here's my wishlist for Nyland Christmas. Tap to add it — Tom\nhttps://mjnyland.github.io/secret-santa/#/w/E01VSl_UP-Bg5"
    expect(replyTokenIn(msg)).toBe('E01VSl_UP-Bg5')
  })
  it('ignores other Secret Santa links', () => {
    expect(replyTokenIn('https://mjnyland.github.io/secret-santa/#/r/abc')).toBeNull()
    expect(replyTokenIn('https://mjnyland.github.io/secret-santa/#/g/abc')).toBeNull()
    expect(replyTokenIn('socks please')).toBeNull()
  })
})

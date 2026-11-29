import { REPLY_PREFIX } from './wishlist'

/** Pull a wishlist reply token out of whatever was pasted: a bare link or a whole message. */
export function replyTokenIn(text: string): string | null {
  const m = text.match(/#\/w\/([A-Za-z0-9_-]+)/)
  return m ? m[1]! : null
}

/** Open the "Got Tom's wishlist" screen for a pasted reply. */
export function openReply(token: string) {
  location.hash = REPLY_PREFIX + token
}

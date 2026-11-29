/*
 * Data carried inside links: JSON, XOR-scrambled, then base64url. The scramble only keeps names
 * unreadable in a URL or message preview (no accidental spoilers). It is not encryption: there's
 * no server, so anyone determined could decode it. That's fine for Secret Santa.
 */
const KEY = new TextEncoder().encode('ho-ho-ho, no peeking')

const scramble = (bytes: Uint8Array) => bytes.map((b, i) => b ^ KEY[i % KEY.length]!)

export function encode(value: unknown): string {
  const bytes = scramble(new TextEncoder().encode(JSON.stringify(value)))
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decode(token: string): unknown {
  try {
    const bin = atob(token.replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(new TextDecoder().decode(scramble(Uint8Array.from(bin, (c) => c.charCodeAt(0)))))
  } catch {
    return null
  }
}

export const isStr = (v: unknown): v is string => typeof v === 'string'
export const isStrList = (v: unknown): v is string[] => Array.isArray(v) && v.every(isStr)

/** Full URL into this app for a hash route like "#/r/<token>". */
export const appLink = (hash: string) => `${location.origin}${import.meta.env.BASE_URL}${hash}`

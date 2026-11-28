/** "Mike Nyland" → "MN" (first letters of up to two words). */
export const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')

/** First name that appears twice (ignoring case and spacing), or null. */
export function duplicateName(names: string[]): string | null {
  const seen = new Set<string>()
  for (const n of names) {
    const key = n.trim().toLowerCase().replace(/\s+/g, ' ')
    if (seen.has(key)) return n.trim()
    seen.add(key)
  }
  return null
}

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

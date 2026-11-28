export type Pair = readonly [string, string]
export type Matches = Record<string, string>
type Rng = () => number

const STEP_LIMIT = 100_000

export function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

function rules(apart: readonly Pair[]) {
  const blocked = new Set(apart.flatMap(([a, b]) => [`${a}>${b}`, `${b}>${a}`]))
  return (giver: string, receiver: string) => giver !== receiver && !blocked.has(`${giver}>${receiver}`)
}

/**
 * Who buys for whom (giver id → receiver id). Everyone gives once and receives once;
 * nobody draws themselves or anyone they're kept apart from.
 * Prefers one big loop (A→B→C→…→A) so nobody is simply swapping with one other person;
 * falls back to any valid draw when the rules don't allow a loop. Null when no draw exists.
 */
export function draw(ids: readonly string[], apart: readonly Pair[], rng: Rng = Math.random): Matches | null {
  if (ids.length < 2) return null
  const ok = rules(apart)
  return loop(ids, ok, rng) ?? anyDraw(ids, ok, rng)
}

/** Fast exact check used to warn on the setup screen before anyone taps "Draw". */
export const isDrawable = (ids: readonly string[], apart: readonly Pair[]) =>
  ids.length >= 2 && anyDraw(ids, rules(apart), () => 0.5) !== null

/** Random Hamiltonian cycle by backtracking; gives up (null) after STEP_LIMIT steps. */
function loop(ids: readonly string[], ok: (g: string, r: string) => boolean, rng: Rng): Matches | null {
  const order = shuffle(ids, rng)
  const start = order[0]!
  const path = [start]
  const used = new Set(path)
  let steps = 0

  const extend = (): boolean => {
    if (++steps > STEP_LIMIT) return false
    const last = path[path.length - 1]!
    if (path.length === ids.length) return ok(last, start)
    for (const next of shuffle(order, rng)) {
      if (used.has(next) || !ok(last, next)) continue
      path.push(next)
      used.add(next)
      if (extend()) return true
      path.pop()
      used.delete(next)
    }
    return false
  }

  if (!extend()) return null
  return Object.fromEntries(path.map((g, i) => [g, path[(i + 1) % path.length]!]))
}

/** Any valid draw: a perfect matching of givers to receivers (Kuhn's augmenting paths, random order). */
function anyDraw(ids: readonly string[], ok: (g: string, r: string) => boolean, rng: Rng): Matches | null {
  const giverOf = new Map<string, string>() // receiver → giver
  const place = (giver: string, seen: Set<string>): boolean => {
    for (const r of shuffle(ids, rng)) {
      if (seen.has(r) || !ok(giver, r)) continue
      seen.add(r)
      const holder = giverOf.get(r)
      if (holder === undefined || place(holder, seen)) {
        giverOf.set(r, giver)
        return true
      }
    }
    return false
  }
  for (const g of shuffle(ids, rng)) if (!place(g, new Set())) return null
  return Object.fromEntries([...giverOf].map(([r, g]) => [g, r]))
}

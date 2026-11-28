import { describe, expect, it } from 'vitest'
import { draw, isDrawable, type Matches, type Pair } from './draw'

/** Seeded RNG so failures reproduce. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const people = (n: number) => Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i))

function expectValid(ids: string[], apart: Pair[], m: Matches | null) {
  expect(m).not.toBeNull()
  expect(Object.keys(m!).sort()).toEqual([...ids].sort())
  expect(Object.values(m!).sort()).toEqual([...ids].sort())
  for (const [g, r] of Object.entries(m!)) {
    expect(g).not.toBe(r)
    expect(apart.some(([a, b]) => (a === g && b === r) || (a === r && b === g))).toBe(false)
  }
}

function cycleLength(m: Matches) {
  const start = Object.keys(m)[0]!
  let n = 1
  for (let at = m[start]!; at !== start; at = m[at]!) n++
  return n
}

describe('draw', () => {
  it('gives everyone exactly one person who is not themselves', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const ids = people(3 + (seed % 12))
      expectValid(ids, [], draw(ids, [], mulberry32(seed)))
    }
  })

  it('makes one big loop when the rules allow it', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const ids = people(8)
      const m = draw(ids, [['a', 'b'], ['c', 'd']], mulberry32(seed))!
      expect(cycleLength(m)).toBe(8)
    }
  })

  it('respects keep-apart pairs in both directions', () => {
    const ids = people(6)
    const apart: Pair[] = [['a', 'b'], ['c', 'd'], ['e', 'f'], ['a', 'c']]
    for (let seed = 1; seed <= 200; seed++) expectValid(ids, apart, draw(ids, apart, mulberry32(seed)))
  })

  it('falls back to swaps when a loop is impossible', () => {
    // a and b can only draw each other; so can c and d.
    const ids = people(4)
    const apart: Pair[] = [['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd']]
    const m = draw(ids, apart, mulberry32(7))
    expectValid(ids, apart, m)
    expect(m).toEqual({ a: 'b', b: 'a', c: 'd', d: 'c' })
  })

  it('returns null when nobody is left for someone', () => {
    const ids = people(3)
    const apart: Pair[] = [['a', 'b'], ['a', 'c']]
    expect(draw(ids, apart)).toBeNull()
    expect(isDrawable(ids, apart)).toBe(false)
  })

  it('isDrawable agrees with draw', () => {
    expect(isDrawable(people(3), [])).toBe(true)
    expect(isDrawable(people(1), [])).toBe(false)
    expect(isDrawable(people(4), [['a', 'c'], ['a', 'd'], ['b', 'c'], ['b', 'd']])).toBe(true)
  })

  it('stays fast with a big group', () => {
    const ids = people(26)
    const apart: Pair[] = ids.slice(0, 24).map((id, i) => [id, ids[(i + 1) % 26]!] as const)
    const t = performance.now()
    expectValid(ids, apart, draw(ids, apart, mulberry32(3)))
    expect(performance.now() - t).toBeLessThan(500)
  })
})

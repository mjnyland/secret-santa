import type { Matches, Pair } from './draw'

export interface Person {
  id: string
  name: string
}

export const BUDGETS = ['20', '50', '100', '250', 'none'] as const
export type Budget = (typeof BUDGETS)[number]

/** How a person got their name: a link was sent to them, or they saw it on the organizer's phone. */
export type Delivery = 'shared' | 'revealed'

export interface Exchange {
  id: string
  /** '' = untitled; shown as "Secret Santa". */
  name: string
  /** ISO date (YYYY-MM-DD) of the gift exchange, or ''. */
  date: string
  budget: Budget
  /** During setup this includes blank rows; after the draw, only named people. */
  people: Person[]
  apart: Pair[]
  /** Giver id → receiver id. Present once names are drawn. */
  matches?: Matches
  delivered: Record<string, Delivery>
  /** Person id → their wishlist items, collected through the group wishlist link. */
  wishlists?: Record<string, string[]>
  /** Givers whose name was delivered before their person's wishlist arrived: send again. */
  stale?: Record<string, true>
  drawnAt?: string
}

export const newId = () => Math.random().toString(36).slice(2, 10)
export const blankPerson = (): Person => ({ id: newId(), name: '' })

export const blankExchange = (): Exchange => ({
  id: newId(),
  name: '',
  date: '',
  budget: '50',
  people: [blankPerson(), blankPerson(), blankPerson()],
  apart: [],
  delivered: {},
})

export const titleOf = (name: string) => name.trim() || 'Secret Santa'

export const budgetLabel = (b: Budget) => (b === 'none' ? 'No spending limit' : `$${b} limit`)

/** "2026-12-24" → "Thu, Dec 24". */
export function formatDate(iso: string) {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return ''
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Keep-apart pairs whose people both still exist with names. */
export const livePairs = (apart: readonly Pair[], people: readonly Person[]) => {
  const ids = new Set(people.filter((p) => p.name.trim()).map((p) => p.id))
  return apart.filter(([a, b]) => ids.has(a) && ids.has(b))
}

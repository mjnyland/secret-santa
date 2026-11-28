import type { Exchange } from './exchange'

const KEY = 'santa.exchange.v1'

export function loadExchange(): Exchange | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Exchange) : null
  } catch {
    return null
  }
}

export function saveExchange(ex: Exchange) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ex))
  } catch {
    /* storage unavailable (private mode, full); the app keeps working in memory */
  }
}

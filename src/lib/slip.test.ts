import { describe, expect, it } from 'vitest'
import { decodeSlip, encodeSlip, type Slip } from './slip'

const slip: Slip = { e: 'Nyland Christmas 🎄', g: 'Mike', r: 'Zoë O’Brien', b: '50', d: '2026-12-24' }

describe('slip links', () => {
  it('round-trips, including emoji and accents', () => {
    expect(decodeSlip(encodeSlip(slip))).toEqual(slip)
  })

  it("doesn't show the recipient's name in the URL", () => {
    const token = encodeSlip(slip)
    expect(token).not.toMatch(/Zo/)
    expect(token).not.toMatch(/Mike/)
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it('rejects garbage and tampered links', () => {
    expect(decodeSlip('')).toBeNull()
    expect(decodeSlip('not-a-real-token')).toBeNull()
    expect(decodeSlip(encodeSlip({ ...slip, r: ' ' }))).toBeNull()
    expect(decodeSlip(encodeSlip({ ...slip, b: '7' as Slip['b'] }))).toBeNull()
  })
})

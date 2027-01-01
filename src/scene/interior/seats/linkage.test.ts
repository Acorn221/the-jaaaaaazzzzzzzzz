import { describe, expect, it } from 'vitest'
import { ARM, dist, GUIDE, HINGE, LEG, LEG_AT, SIT, solve, step } from './linkage'
const N = 200
describe('Magic Seat linkage', () => {
  it('keeps every joint connected and moves smoothly through the dive', () => {
    let last = solve(0, 0)
    for (let i = 0; i <= N; i++) {
      const p = solve(i / N, 0)
      expect(dist(p.pivot, HINGE)).toBeCloseTo(Math.hypot(...ARM), 6)
      expect(dist(p.pivot, p.legAt)).toBeCloseTo(Math.hypot(...LEG_AT), 6)
      expect(dist(p.legAt, GUIDE)).toBeCloseTo(LEG, 6)
      expect(Math.abs(p.cushion - last.cushion)).toBeLessThan(0.03); expect(dist(p.legAt, last.legAt)).toBeLessThan(0.01)
      last = p
    }
  })
  it('sits, then lies level and further forward and lower when folded', () => {
    const a = solve(0, 0), b = solve(1, 0)
    expect(a.cushion).toBeCloseTo(SIT, 3); expect(Math.abs(b.cushion)).toBeLessThan(0.06)
    expect(b.pivot[0] - a.pivot[0]).toBeGreaterThan(0.2); expect(a.pivot[1] - b.pivot[1]).toBeGreaterThan(0.12) // the bolt drops 0.14 m in the photos
  })
  it('tips the cushion up with the leg still attached and folded under it', () => {
    let last = solve(0, 0)
    for (let i = 1; i <= N; i++) { const p = solve(0, i / N); expect(dist(p.pivot, p.legAt)).toBeCloseTo(Math.hypot(...LEG_AT), 6); expect(dist(p.legAt, p.foot)).toBeCloseTo(LEG, 6); expect(dist(p.foot, last.foot)).toBeLessThan(0.05); last = p }
    expect(last.cushion).toBeGreaterThan(1.6); expect(last.foot[1]).toBeGreaterThan(0.4)
  })
  it('goes back to normal between tipped up and folded', () => {
    const s = { dive: 0, tip: 1 }; let met = false
    for (let i = 0; i < 300; i++) { step(s, 'flat', 1 / 60); expect(s.dive * s.tip).toBe(0); if (!s.dive && !s.tip) met = true }
    expect(met).toBe(true); expect(s.dive).toBe(1)
  })
})

import { describe, expect, it } from 'vitest'
import { CHAIN } from '../scene/engine/dims'
import { CHAINING, chainCounter, pinAt } from '../scene/engine/chain'
import { GAPS } from '../scene/engine/flame'
import * as K from './kinematics'

describe('spark timing against Honda\'s paper', () => {
  it('passes through every full load point of Fig. 14', () => {
    for (const [rpm, deg] of K.FULL_LOAD.intake) expect(K.sparkTiming(rpm, 1)[0]).toBeCloseTo(deg, 6)
    for (const [rpm, deg] of K.FULL_LOAD.exhaust) expect(K.sparkTiming(rpm, 1)[1]).toBeCloseTo(deg, 6)
  })
  it('gives the quoted 20 and 17 degrees at 1500 rpm, 176 kPa, and 8 at idle', () => {
    const [i, e] = K.sparkTiming(1500, K.loadFor(0.176)); expect(i).toBeCloseTo(20, 1); expect(e).toBeCloseTo(17, 1)
    expect(K.sparkTiming(650, 0.03)[0]).toBeCloseTo(8, 0)
  })
  it('follows the Fig. 15 map: staggered to 3560 rpm at part load, and well past it at high load', () => {
    for (const q of [0.1, 0.4, 0.8]) {
      const l = K.loadFor(q), gap = (n: number) => K.sparkTiming(n, l)[0] - K.sparkTiming(n, l)[1]
      expect(gap(1500)).toBeGreaterThan(2.5); expect(gap(3300)).toBeGreaterThan(2.5); expect(gap(3600)).toBeCloseTo(0, 6)
    }
    expect(K.sparkTiming(4500, 1)[0] - K.sparkTiming(4500, 1)[1]).toBeCloseTo(7, 6)
  })
  it('never fires the exhaust plug first and has no jumps', () => {
    for (let l = 0; l <= 1; l += 0.05) for (let n = 600; n < 6300; n += 20) {
      const [a, b] = K.sparkTiming(n, l), [c, d] = K.sparkTiming(n + 20, l)
      expect(a - b).toBeGreaterThanOrEqual(-1e-9); expect(Math.abs(c - a)).toBeLessThan(1); expect(Math.abs(d - b)).toBeLessThan(1.8)
    }
  })
  it('burns across the chamber as in Fig. 9', () => {
    // farthest share of the bore not yet reached by either front, at a crank angle, with 20 / 17 degree timing
    const burnt = (c: number) => { const a = K.flameRadius(c + 20, false), b = K.flameRadius(c + 17, true); let n = 0, hit = 0
      for (let x = -36; x <= 36; x += 2) for (let z = -36; z <= 36; z += 2) if (Math.hypot(x, z) < 36) { n++; if (Math.hypot(x - GAPS[0].x, 3, z - GAPS[0].z) < a || Math.hypot(x - GAPS[1].x, 3, z - GAPS[1].z) < b) hit++ }
      return hit / n }
    expect(burnt(-10)).toBeLessThan(0.35); expect(burnt(0)).toBeGreaterThan(0.5); expect(burnt(0)).toBeLessThan(0.95); expect(burnt(17)).toBeGreaterThan(0.98)
  })
})
describe('timing chain', () => {
  it('has a whole, even number of links at one pitch, and turns two to one', () => {
    expect(CHAINING.links % 2).toBe(0); expect(Math.abs(CHAINING.pitch - CHAIN.pitch)).toBeLessThan(0.06); expect(CHAIN.cam / CHAIN.crank).toBe(2)
    for (let k = 0; k < CHAINING.links; k++) { const [a, b] = pinAt(k, 0.3), [c, d] = pinAt(k + 1, 0.3); expect(Math.abs(Math.hypot(c - a, d - b) - CHAINING.pitch)).toBeLessThan(0.03) }
  })
  it('runs on smoothly when the crank angle restarts, forwards and backwards', () => {
    const f = chainCounter(), at = (deg: number) => pinAt(0, f(K.mod(deg * K.DEG, 4 * Math.PI)))
    for (const s of [1, -1]) { let [x, y] = at(0); for (let d = 5; d < 3000; d += 5) { const [a, b] = at(s * d); expect(Math.hypot(a - x, b - y)).toBeLessThan(2.1); x = a; y = b } for (let d = 3000; d >= 0; d -= 5) at(s * d) }
  })
  it('keeps its pins in the tooth gaps of both wheels as it turns', () => {
    for (let t = 0; t < 46; t += 0.37) for (let k = 0; k < CHAINING.links; k++) {
      const [x, y] = pinAt(k, t)
      for (const [teeth, r, cx, cy, turn] of [[CHAIN.crank, CHAINING.rC, 0, 0, t / 23], [CHAIN.cam, CHAINING.rS, 11.7, CHAINING.camY, t / 46]] as const) {
        const dx = x - cx, dy = y - cy; if (Math.abs(Math.hypot(dx, dy) - r) > 0.01) continue
        const at = Math.atan2(dy, dx) + turn * 2 * Math.PI, home = teeth === CHAIN.cam ? K.mod((90 - 11.7) * K.DEG, 2 * Math.PI) : crankTooth
        const f = K.mod((at - home) / (2 * Math.PI / teeth), 1); expect(Math.abs(f - 0.5)).toBeLessThan(0.07)
      }
    }
  })
})
const crankTooth = (90 - 173.3 - 3.2 + CHAINING.markError) * K.DEG

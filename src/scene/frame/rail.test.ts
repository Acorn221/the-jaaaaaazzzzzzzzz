import { describe, expect, it } from 'vitest'
import { CHART, type ChartId } from './layout'
import { ringOf } from './mesh'
import { frontRails, RAIL, rail, TOW_HOLE } from './rail'
describe('front side rails against the frame repair chart', () => {
  for (const s of [1, -1] as const) {
    const m = rail(s)
    for (const id of ['a', 'g', 'k', 'l', 'c4'] as ChartId[]) it(`${id} ${s > 0 ? 'right' : 'left'}`, () => {
      const c: { side: string } = CHART[id]; if (c.side !== 'both' && (c.side === 'R') !== s > 0) return
      const q = ringOf(m, id, s); expect(q.inside).toBe(0); expect(q.count).toBeGreaterThan(11); expect(q.gap).toBeLessThan(0.8) // a whole ring of the right size at the right place
    })
  }
  it('leaves hole j open, whose ring is shared with the floor', () => { for (const s of [1, -1] as const) expect(ringOf(rail(s), 'j', s).inside).toBe(0) })
  it('has the fitting sheet\'s hole 70 mm behind the front end, right through the underside', () => {
    for (const s of [1, -1] as const) {
      const { p } = rail(s), x = RAIL.front - TOW_HOLE.behind, d: number[] = []
      for (let k = 0; k < p.length; k += 3) if (Math.abs(p[k + 1] - RAIL.low(x)) < 0.003) d.push(Math.hypot(p[k] - x, p[k + 2] - TOW_HOLE.z * s))
      expect(Math.min(...d)).toBeCloseTo(TOW_HOLE.d / 2000, 3); expect(d.filter(q => q < TOW_HOLE.d / 2000 + 0.0003).length).toBeGreaterThan(11)
    }
  })
  it('stays within its budget and can stop short', () => {
    const all = frontRails(), stub = frontRails(1.59); stub.computeBoundingBox()
    expect(all.index!.count / 3).toBeLessThan(30000); expect(stub.boundingBox!.min.x).toBeCloseTo(1.59, 3); expect(stub.boundingBox!.max.x).toBeCloseTo(RAIL.front, 3)
  })
})

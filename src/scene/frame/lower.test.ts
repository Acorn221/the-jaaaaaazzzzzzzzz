import { describe, expect, it, vi } from 'vitest'
import type { Mesh } from '../../geo/body'
import { FLOOR_LOW, floorTop } from '../chassis/geo'
import { floorSheet, heelMember, tankFront, tankRear } from './floor'
import { BASE, CHART, type ChartId } from './layout'
import { lowerWelds, parts } from './lower'
import { ringOf } from './mesh'
import { RAIL } from './rail'
import { damperBox, rearRail, seatBackMember, wellMember } from './rear'

vi.setConfig({ testTimeout: 30000 }) // the floor sheet takes seconds on a busy machine
const both = (m: Mesh): [Mesh, Mesh] => [m, m]
/** Which piece carries each of Honda's points: right, left */
const OWNER: Partial<Record<ChartId, () => [Mesh, Mesh]>> = {
  i: () => both(tankFront()), m: () => both(tankRear()), n: () => both(floorSheet()), o: () => [heelMember(1), heelMember(-1)], p: () => [heelMember(1), heelMember(-1)],
  q: () => both(seatBackMember()), s: () => [rearRail(1), rearRail(-1)], t: () => both(floorSheet()), u: () => [damperBox(1), damperBox(-1)], v: () => both(wellMember()), v1: () => both(wellMember()), w: () => both(floorSheet()),
}
describe('floor and rear body against the frame repair chart', () => {
  for (const id of Object.keys(OWNER) as ChartId[]) it(`point ${id}`, () => {
    const [r, l] = OWNER[id]!(), side = CHART[id].side
    for (const [m, s] of [[r, 1], [l, -1]] as const) {
      if (side !== 'both' && (side === 'R') !== s > 0) continue
      const q = ringOf(m, id, s); expect(q.inside).toBe(0); expect(q.count).toBeGreaterThan(11); expect(q.gap).toBeLessThan(0.8)
    }
  })
  it('keeps the rear footwell and puts the boot floor on the rear rails', () => {
    expect(floorTop(-0.45, 0.284)).toBeCloseTo(FLOOR_LOW, 3); expect(floorTop(-1.68, 0.4945)).toBeCloseTo(BASE + 0.189, 4)
  })
  it('has no member coming up through the floor sheet', () => {
    const { seatMounts: _, housing: __, damperBox: ___, ...below } = parts()
    for (const [name, m] of Object.entries(below)) { let up = 0; for (let k = 0; k < m.p.length; k += 3) if (Math.abs(m.p[k + 2]) < 0.525 && m.p[k] < 0.9) up = Math.max(up, m.p[k + 1] - floorTop(m.p[k], m.p[k + 2])); expect(up, name).toBeLessThan(0.0005) }
  })
  it('keeps the front rails under the floor', () => {
    for (let x = 1.03; x > 0; x -= 0.005) expect(RAIL.top(x), x.toFixed(3)).toBeLessThan(floorTop(x, (RAIL.inner(x) + RAIL.outer(x)) / 2))
  })
  it('stays within its budget, with sound numbers', () => {
    const all = Object.values(parts()); expect(all.reduce((n, m) => n + m.i.length / 3, 0)).toBeLessThan(60000)
    for (const m of all) expect(m.p.every(Number.isFinite)).toBe(true)
    for (const w of lowerWelds()) expect([...w.at, ...w.n].every(Number.isFinite)).toBe(true)
  })
})

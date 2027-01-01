import { expect, it } from 'vitest'
import { Vector3, type BufferGeometry } from 'three'
import { floorTop } from '../chassis/geo'
import { buildSeats } from '../interior/seats/build'
import { frontParts } from '../interior/seats/pose'
import { buildSeatFeet } from './feet'

const G = buildSeatFeet()
/** Every corner and three points on every edge. */
function each(g: BufferGeometry, f: (v: Vector3) => void) {
  const p = g.attributes.position, ix = g.index!, v = new Vector3(), w = new Vector3()
  for (let i = 0; i < ix.count; i += 3) for (let e = 0; e < 3; e++) for (const t of [0, 0.25, 0.5, 0.75]) f(v.fromBufferAttribute(p as never, ix.getX(i + e)).lerp(w.fromBufferAttribute(p as never, ix.getX(i + ((e + 1) % 3))), t))
}
it('stands the front seats on the steel floor, not through it', () => {
  for (const s of [-1, 1] as const) {
    const m = frontParts(s, { slide: 0, recline: 0 }).fixed.feet
    for (const g of [G.cover, G.leg]) { let low = 1, near = 1; each(g, v => { v.applyMatrix4(m); const gap = v.y - floorTop(v.x, v.z); low = Math.min(low, gap); near = Math.min(near, Math.abs(gap)) }); expect(low).toBeGreaterThan(0.0003); expect(near).toBeLessThan(0.004) }
  }
})
it('leaves room for the seat over its whole travel', () => {
  // highest point of the feet per 4 mm square, against the lowest point of everything that slides
  const key = (v: Vector3) => `${Math.round(v.x / 0.004)},${Math.round(v.z / 0.004)}`, seats = buildSeats().front as unknown as Record<string, BufferGeometry>, worst: Record<string, number> = {}
  for (const s of [-1, 1] as const) {
    const top = new Map<string, number>(); for (const g of [G.cover, G.leg]) each(g, v => { v.applyMatrix4(frontParts(s, { slide: 0, recline: 0 }).fixed.feet); top.set(key(v), Math.max(top.get(key(v)) ?? 0, v.y)) })
    for (const slide of [-0.04, -0.02, 0, 0.04, 0.08, 0.12, 0.17]) for (const [name, m] of Object.entries(frontParts(s, { slide, recline: 0 }).moving)) { const g = seats[name]; if (g?.index) each(g, v => { v.applyMatrix4(m); if (v.y > 0.6) return; const t = top.get(key(v)); if (t !== undefined) worst[name] = Math.min(worst[name] ?? 1, v.y - t) }) }
  }
  console.log(worst); for (const [n, d] of Object.entries(worst)) expect(d, n).toBeGreaterThan(0)
})

import { expect, it } from 'vitest'
import type { BufferGeometry } from 'three'
import { DOTS, SILL_POINTS as P, TROLLEY_POINTS as T } from '../../data/jacking'
import { careOf, TARGETS } from '../../ui/find/targets'
import { search } from '../../ui/find/search'
import { jackMarks, jackTabs, trolleyMarks } from './jackingShapes'
import { SILL } from './layout'

/* People put a jack where the model shows. Positions may only change together with their source in data/jacking.ts. */
const points = (g: BufferGeometry) => { const a = g.attributes.position; return Array.from({ length: a.count }, (_, i) => [a.getX(i), a.getY(i), a.getZ(i)]) }
const key = ([x, y, z]: number[]) => [x, y, z].map(v => (Math.round(v * 1e4) / 1e4 + 0).toFixed(4)).join()
it('left and right are mirror images', () => {
  for (const g of [jackTabs(), jackMarks()]) { const all = new Set(points(g).map(key)); for (const [x, y, z] of points(g)) expect(all.has(key([x, y, -z]))).toBe(true) }
})
it('every tab sits on the sill\'s welded edge and hangs a little below it', () => {
  for (const end of [P.front, P.rear]) for (const s of [1, -1]) {
    const tab = points(jackTabs()).filter(([x, , z]) => Math.abs(x - end) < 0.1 && z * s > 0); expect(tab.length).toBeGreaterThan(0)
    for (const [x, y, z] of tab) { expect(x).toBeLessThan(SILL.front); expect(x).toBeGreaterThan(SILL.rear); expect(Math.abs(Math.abs(z) - SILL.pinch)).toBeLessThan(0.005); expect(y).toBeLessThan(SILL.seam); expect(y).toBeGreaterThan(SILL.low - 0.01) }
    expect(Math.max(...tab.map(p => p[1]))).toBeGreaterThan(SILL.low + 0.01) // it overlaps the edge, not hangs in the air
  }
})
it('is where the photos show it: inside the cut-outs in the skirt and on the bare sill, within 2 cm', () => {
  expect(P.front - P.half).toBeGreaterThan(0.655 - 0.02); expect(P.front + P.half).toBeLessThan(0.795 + 0.02)
  expect(Math.abs(P.rear - P.half + 0.8)).toBeLessThan(0.02); expect(Math.abs(P.rear + P.half + 0.668)).toBeLessThan(0.02)
})
it('the arrows point at the tabs and the rings lie under the trolley points', () => {
  for (const [x, , z] of DOTS.jackingPoints) expect(points(jackMarks()).some(p => Math.hypot(p[0] - x, p[2] - z) < 0.02)).toBe(true)
  for (const [x, y, z] of [T.front, T.rear]) { const ring = points(trolleyMarks()).filter(p => Math.abs(p[0] - x) < 0.1); for (const p of ring) { expect(Math.hypot(p[0] - x, p[2] - z)).toBeLessThan(0.063); expect(p[1]).toBeLessThan(y) } expect(ring.length).toBeGreaterThan(0) }
})
it('stays small', () => { expect((jackTabs().attributes.position.count + jackMarks().attributes.position.count + trolleyMarks().attributes.position.count) / 3).toBeLessThan(900) })
it('is found by what people type, with the warning once', () => {
  for (const q of ['jacking point', 'jacking points', 'jack', 'jack up', 'jack up the car', 'axle stand', 'axle stands', 'lift point', 'lifting point', 'where to jack']) expect(search(q)[0]?.id, q).toBe('jackingPoints')
  for (const q of ['trolley jack', 'floor jack', 'jacking point']) expect(search(q).slice(0, 2).map(t => t.id), q).toContain('trolleyPoints')
  for (const q of ['trolley jack', 'floor jack']) expect(search(q)[0]?.id, q).toBe('trolleyPoints')
  for (const q of ['jackpoint', 'jack points']) expect(search(q)[0]?.id, q).toBe('jackingPoints')
  expect(search('aux jack')[0]?.id).not.toBe('jackingPoints')
  for (const id of ['jackingPoints', 'trolleyPoints']) expect(careOf(TARGETS.get(id)!).match(/never go under a car held only by a jack/gi)).toHaveLength(1)
})

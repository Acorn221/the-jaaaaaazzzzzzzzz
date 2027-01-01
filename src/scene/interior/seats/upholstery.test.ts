import { expect, it } from 'vitest'
import { box, BoxPad, mirrored, Pad, split, within } from './upholstery'
/** Signed volume: positive only when every face of a closed mesh points outwards. */
const volume = (g: ReturnType<Pad['geo']>) => {
  const p = g.attributes.position, i = g.index!, v = (k: number) => [p.getX(i.getX(k)), p.getY(i.getX(k)), p.getZ(i.getX(k))]; let t = 0
  for (let k = 0; k < i.count; k += 3) { const [a, b, c] = [v(k), v(k + 1), v(k + 2)]; t += (a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6 }
  return t
}
/** Every edge must be used once in each direction. */
const closed = (g: ReturnType<Pad['geo']>) => { const e = new Set<string>(), i = g.index!; for (let k = 0; k < i.count; k += 3) for (let q = 0; q < 3; q++) e.add(`${i.getX(k + q)}_${i.getX(k + ((q + 1) % 3))}`); return e.size === i.count && [...e].every(k => e.has(k.split('_').reverse().join('_'))) }
it.each([false, true])('pads are closed and face outwards (flip %s)', flip => {
  for (const g of [new BoxPad(0, 0.5, -0.3, 0.3, 0.05, 0.05, 0.04, { shape: () => 0, flip, lines: [-0.1, -0.09] }).geo(), new Pad(box(0, 0.5, -0.3, 0.3, 0.05), [0.25, 0], 0.05, 0.04, { flip }).geo(), new Pad(mirrored([[0, 0.1], [0.2, 0.2], [0.5, 0.1]]), [0.25, 0], 0.05, 0.04, { flip }).geo()]) {
    expect(closed(g)).toBe(true); expect(volume(g)).toBeGreaterThan(0.005); expect(volume(g)).toBeLessThan(0.028)
  }
})
it('an insert and its surround share one surface and cover it exactly', () => {
  const area = (g: ReturnType<Pad['geo']>) => { const p = g.attributes.position, i = g.index!; let t = 0; for (let k = 0; k < i.count; k += 3) { const v = [0, 1, 2].map(q => [p.getX(i.getX(k + q)), p.getY(i.getX(k + q)), p.getZ(i.getX(k + q))]), a = v[1].map((x, c) => x - v[0][c]), b = v[2].map((x, c) => x - v[0][c]); t += Math.hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]) / 2 } return t }
  for (const g of [new Pad(box(0, 0.5, -0.3, 0.3, 0.05), [0.25, 0], 0.05, 0.04, { flip: true }).geo(), new BoxPad(0, 0.5, -0.3, 0.3, 0.05, 0.05, 0.04, { shape: () => 0 }).geo()]) {
    const [a, b] = split(g, within(mirrored([[0.6, 0], [0.6, 0.15], [0.3, 0.15], [0.1, 0]])))
    expect(area(a)).toBeGreaterThan(0.08); expect(area(a) + area(b)).toBeCloseTo(area(g), 5)
    a.computeBoundingBox(); expect(a.boundingBox!.max.x).toBeCloseTo(0.5, 2) // runs right over the edge
  }
})

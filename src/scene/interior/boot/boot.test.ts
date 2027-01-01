import { expect, test, vi } from 'vitest'
import { FIELDS, openingAt } from '../../../geo/body'
import type { BufferGeometry } from 'three'
import { board, DIM, header, hooks, pillarTrim, rearPanel, seal, sideFace, sideTrim } from './geo'

// the first test to ask builds the whole moulding, about 2 s; on a busy machine that passed the usual limit of 5 s
vi.setConfig({ testTimeout: 30000 })
const finite = (g: BufferGeometry) => [...g.attributes.position.array, ...g.attributes.normal.array].every(Number.isFinite)
test('every boot moulding is built from finite points', () => {
  for (const g of [sideTrim(1), sideTrim(-1), pillarTrim(1), pillarTrim(-1), header(), seal(), board(), rearPanel(), hooks()]) expect(finite(g)).toBe(true)
})
// Expected depths are read from the photos (A10, dl2/10, 09 and the 2006 side view), not from the steel behind: see geo.ts
test('the side trims stand where the photos put them', () => {
  for (const s of [1, -1] as const) expect(sideFace(s, -1.167, 0.68)).toBeLessThan(0.535) // damper top, z .56 to .58
  const at: [1 | -1, number, number, number, number][] = [ // side, x, y, z, tolerance
    [-1, -1.282, 0.728, 0.522, 0.01], [-1, -1.38, 0.65, 0.522, 0.015], [-1, -1.38, 0.8, 0.53, 0.02], [-1, -1.2, 0.86, 0.65, 0.02], // lamp, lamp face, ridge, shelf
    [1, -1.2, 0.65, 0.515, 0.015], [1, -1.42, 0.62, 0.56, 0.025], [1, -1.3, 0.88, 0.66, 0.025], // tower face, behind its crest, wall above
  ]
  for (const [s, x, y, z, e] of at) expect(Math.abs(sideFace(s, x, y) - z), `${s} ${x} ${y}: ${sideFace(s, x, y)}`).toBeLessThan(e)
})
test('mirrored panels keep the lamp on the left', () => { const p = sideTrim(-1).attributes.position; for (let i = 0; i < p.count; i++) expect(p.getZ(i)).toBeLessThan(0) })
test('the trim stays outboard of the outer rear belt and the upright seatback', () => {
  const belt = [[-0.975, 1.1, 0.606], [-0.9, 0.8, 0.614], [-0.85, 0.515, 0.655]] // from Shell.tsx
  for (const s of [1, -1] as const) for (let k = 0; k < 2; k++) for (let t = 0; t <= 1; t += 0.1) {
    const [x, y, z] = [0, 1, 2].map(i => belt[k][i] + (belt[k + 1][i] - belt[k][i]) * t); if (y < 1.0) expect(sideFace(s, x, y)).toBeGreaterThan(z)
  }
})
test('the seal is one closed ring just inside the edge of the opening', () => {
  const p = seal().attributes.position, rim = Array.from({ length: 721 }, (_, i) => openingAt((i / 720 - 0.5) * Math.PI)), seen = new Set<number>()
  for (let i = 0; i < p.count; i += 5) {
    if (p.getX(i) > -1.4) continue // rear door seals
    const x = p.getX(i), y = p.getY(i), z = Math.abs(p.getZ(i)); let d = 9, k = 0; rim.forEach((q, j) => { const e = Math.hypot(q[0] - x, q[1] - y, q[2] - z); if (e < d) { d = e; k = j } })
    expect(d).toBeLessThan(0.036); seen.add(Math.round(k / 12) * Math.sign(p.getZ(i) || 1))
  }
  expect(seen.size).toBeGreaterThan(115) // no gaps, both sides
})
test('the opening keeps a painted band inside the tailgate shut line', () => { for (let t = -1.4; t < 1.4; t += 0.05) { const [x, y, z] = openingAt(t); expect(FIELDS.tailgate(x, y, z)).toBeLessThan(0) } })
test('the roof lining ends in an even edge, without a spike', () => { const p = header().attributes.position; for (let i = 0; i < p.count; i++) if (Math.abs(p.getZ(i)) < 0.25) expect(p.getY(i)).toBeGreaterThan(1.36) })
test('the trim is hollowed for the rear belt mount', () => { for (const s of [1, -1] as const) for (const [x, y] of [[-0.85, 0.515], [-0.874, 0.54], [-0.874, 0.49]]) expect(sideFace(s, x, y)).toBeGreaterThan(0.667) })
test('the trim clears the upright seatback', () => {
  for (const s of [1, -1] as const) for (let y = 0.54; y < 1.03; y += 0.01) { const back = -0.92 - (0.21 / 0.51) * (y - 0.54); for (let x = back; x < back + 0.09; x += 0.01) if (Math.hypot(x + 1.221, y - 0.3) > 0.392) expect(sideFace(s, x, y)).toBeGreaterThan(0.595) }
})
test('the seal faces outwards, so nothing buried in it shows through', () => {
  const p = seal().attributes.position, n = 2 * 420 * 12 * 6, v = (k: number) => [p.getX(k), p.getY(k), p.getZ(k)]; let six = 0
  for (let k = 0; k < n; k += 3) { const [a, b, c] = [v(k), v(k + 1), v(k + 2)]; six += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) }
  expect(six / 6).toBeGreaterThan(0.001)
})

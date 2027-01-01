import { expect, test } from 'vitest'
import * as THREE from 'three'
import type { V3 } from './geo'
import { brakeLines, ROW } from './Pipes'
import { fuelLine } from './Underbody'
import { buildTankWires } from '../wiring/rearShapes'
import { BOXES } from '../../ui/find/boxes'

const curve = (q: V3[], tension: number) => new THREE.CatmullRomCurve3(q.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension)
/** Points of a line every 1.5 mm or so, on the bulkhead and between tunnel and servo */
const walk = (q: V3[], tension: number) => { const c = curve(q, tension); return c.getSpacedPoints(Math.ceil(c.getLength() / 0.0015)).filter(p => p.x > 1.118 && p.z > -0.2 && p.z < 0.15 && p.y < 0.7) }
const fuel = [0, 1].map(fuelLine)
const all = brakeLines(), LINES = ([['rear right', all[0], 2.8], ['rear left', all[1], 2.8], ['front left', all[3], 2.8], ['fuel a', fuel[0], 4], ['fuel b', fuel[1], 4]] as [string, V3[], number][]).map(([n, q, r]) => ({ n, r, p: walk(q, r > 3 ? 0.5 : 0.25) }))

test('lines on the bulkhead keep clear of each other', () => {
  for (let a = 0; a < LINES.length; a++) for (let b = a + 1; b < LINES.length; b++) {
    const A = LINES[a], B = LINES[b]; let d = 9, at = new THREE.Vector3()
    for (const p of A.p) for (const q of B.p) { const l = p.distanceTo(q); if (l < d) { d = l; at = p } }
    expect(d * 1000 - A.r - B.r, `${A.n} to ${B.n} at ${at.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(1.5)
  }
})
test('and of the gear cables\' plate, the felt and the heater hoses', () => {
  for (const { n, r, p } of LINES) for (const q of p) {
    const at = `${n} at ${q.toArray().map(v => v.toFixed(3))}`
    // plate: interior/controls, z -0.117 to -0.0884, y 0.543 to 0.64; the felt's face is at x 1.133
    expect(Math.hypot(Math.max(0, -0.117 - q.z, q.z + 0.0884), Math.max(0, 0.543 - q.y, q.y - 0.64)) * 1000 - r, 'plate, ' + at).toBeGreaterThan(3)
    if (q.y > 0.5) expect((q.x - 1.133) * 1000 - r, 'felt, ' + at).toBeGreaterThan(0.5)
    // hoses of about 25 mm on the heater's 17 mm pipes (places from the heater's drawing, 00-NEXT.md); they fall 0.4 mm for each mm forward
    for (const [y, z] of [[0.621, -0.027], [0.717, 0.093]]) expect(Math.hypot(q.y - (y - 0.4 * (q.x - 1.117)), q.z - z) * 1000 - r - 12.5, 'heater hose, ' + at).toBeGreaterThan(4)
  }
})
test('fuel lines pass the harness stay on the gearbox', () => {
  const [x0, y0, z0, x1, y1, z1] = (BOXES as unknown as Record<string, number[]>).gbHarnessStay, stay = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1))
  for (const { n, r, p } of LINES) if (n.startsWith('fuel')) for (const q of p) expect(stay.distanceToPoint(q) * 1000 - r, `${n} at ${q.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(3)
})
test('under the floor the four lines never meet, from the pump to the bulkhead', () => {
  const under = ([['rear right', all[0], 2.5, 0.25], ['rear left', all[1], 2.5, 0.25], ['feed', fuel[0], 4, 0.5], ['vapour', fuel[1], 4, 0.5]] as [string, V3[], number, number][]).map(([n, q, r, t]) => { const c = curve(q, t); return { n, r, p: c.getSpacedPoints(Math.ceil(c.getLength() / 0.0015)).filter(p => p.x > -0.14 && p.x < 1.1 && p.y < 0.47) } })
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
    const A = under[a], B = under[b]; let d = 9, at = new THREE.Vector3()
    for (const p of A.p) for (const q of B.p) { const l = p.distanceTo(q); if (l < d) { d = l; at = p } }
    expect(d * 1000 - A.r - B.r, `${A.n} to ${B.n} at ${at.toArray().map(v => v.toFixed(3))}`).toBeGreaterThan(1)
  }
})
test('at the clip ahead of the tank the brake pipes are on the outside (photo from below)', () => {
  const z = [all[0], all[1], fuel[0], fuel[1]].map((q, i) => { const c = curve(q, i < 2 ? 0.25 : 0.5).getSpacedPoints(3000).filter(p => p.y < 0.2 && p.x > 0.4); return c.reduce((m, p) => (Math.abs(p.x - 0.517) < Math.abs(m.x - 0.517) ? p : m)).z })
  expect(z[1]).toBeLessThan(z[0]); expect(z[0]).toBeLessThan(z[3]); expect(z[3]).toBeLessThan(z[2]); expect(ROW.length).toBe(4)
})
test('the fuel lines leave the tank beside the pump\'s lead, not through it', () => {
  const w = buildTankWires().s as unknown as THREE.BufferGeometry, a = w.attributes.position, lead = Array.from({ length: a.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(a, i)), big = lead.some(p => p.length() > 20); if (big) lead.forEach(p => p.multiplyScalar(0.001))
  for (const [i, q] of fuel.entries()) { const p = curve(q, 0.5).getSpacedPoints(2500).filter(v => v.x < 0.35), d = Math.min(...p.map(v => Math.min(...lead.map(l => l.distanceTo(v))))); expect(d * 1000 - 4, `line ${i}`).toBeGreaterThan(3); expect(d).toBeLessThan(0.1) }
})

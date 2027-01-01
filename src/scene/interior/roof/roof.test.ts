import { expect, test, vi } from 'vitest'
import * as THREE from 'three'
import { FIELDS, topY } from '../../../geo/body'
import { aim, buildRoof, MIRROR } from './build'
import { HOLD, LIMIT, wanted } from './lamps'
import { Reflection } from './reflection'
import { AT, at, edgeAt, under } from './shape'

vi.setConfig({ testTimeout: 60000 })
const G = buildRoof()
const all = (o: unknown): THREE.BufferGeometry[] => (o instanceof THREE.BufferGeometry ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(all) : [])
test('every shape on the roof is built from finite points', () => {
  const g = all(G); expect(g.length).toBeGreaterThan(30)
  for (const q of g) { expect(q.attributes.position.count).toBeGreaterThan(3); expect([...q.attributes.position.array, ...q.attributes.normal.array].every(Number.isFinite)).toBe(true) }
})
test('the lining and its edges stay under the roof skin and inside the windscreen', () => {
  const p = G.lining.attributes.position; let least = 9
  for (let i = 0; i < p.count; i++) least = Math.min(least, topY(p.getX(i), p.getZ(i)) - p.getY(i))
  expect(least).toBeGreaterThan(0.002)
})
// Expected places are read from the tailgate photo of a 2008 UK 1.4 SE (A10, solved camera), not from the model
test('nose, visors, reel cover and mirror hang where the photo puts them', () => {
  let low = 9; for (let v = 0.3; v <= 0.362; v += 0.002) low = Math.min(low, at(v, 0)[1])
  expect(Math.abs(low - 1.391)).toBeLessThan(0.028) // the camera's own height is good to 18 mm
  expect(Math.abs(AT.visor.inner + AT.visor.w - 0.505)).toBeLessThan(0.01); expect(AT.reel.low).toBeCloseTo(1.363, 3)
  expect(Math.abs(MIRROR.at[1] - 1.323)).toBeLessThan(0.018); expect(MIRROR.w).toBeCloseTo(0.219, 3)
})
// Flange edges measured by the owner of the body steel: x, y, z
test('the lining runs out just inside the door flanges', () => {
  for (const [x, y, z] of [[0.1, 1.386, 0.519], [-0.02, 1.372, 0.522], [-0.2, 1.375, 0.519], [-0.5, 1.407, 0.501], [-0.8, 1.395, 0.498], [-0.92, 1.389, 0.498]]) { const e = edgeAt(x); expect(z - e[2], `x ${x}`).toBeGreaterThan(0.0005); expect(Math.hypot(e[1] - y, e[2] - z), `x ${x}`).toBeLessThan(0.014) }
})
test('the roof bows clear the lining', () => {
  for (const [x, low] of [[-0.29, 1.507], [-0.66, 1.512], [-1.04, 1.496], [-1.4, 1.449]]) expect(low - under(x, 0.2)[1], `bow ${x}`).toBeGreaterThan(0.002)
})
test('the mirror and its arm keep clear of the glass', () => {
  const m = aim(), v = new THREE.Vector3(), out: number[] = []
  for (const [g, k] of [[G.mirror.shell, m], [G.stay.arm, null]] as const) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (k) v.applyMatrix4(k); out.push(topY(v.x, v.z) - v.y) } }
  expect(Math.min(...out)).toBeGreaterThan(0.004); expect(FIELDS.windscreen(MIRROR.at[0], topY(MIRROR.at[0], 0), 0)).toBeLessThan(0)
})
test('the driver sees the tailgate window in the mirror', () => {
  const o = new THREE.Object3D(); o.matrixWorld.copy(aim()); const r = new Reflection(MIRROR.w, MIRROR.h, 4, 4); expect(r.aim(o, new THREE.Vector3(...MIRROR.eye))).toBe(true)
  const s = new THREE.Vector3(...MIRROR.rear).project(r.camera); expect(Math.abs(s.x)).toBeLessThan(0.25); expect(Math.abs(s.y)).toBeLessThan(0.4)
  expect(r.aim(o, new THREE.Vector3(2, 1.3, 0))).toBe(false)
})
test('the ceiling lamp follows its switch and the doors', () => {
  expect(wanted('off', 5, 0)).toBe(0); expect(wanted('on', 0, Infinity)).toBe(1); expect(wanted('door', 0, Infinity)).toBe(0); expect(wanted('door', 1, 0)).toBe(1)
  expect(wanted('door', LIMIT + 1, 0)).toBe(0); expect(wanted('door', 0, HOLD - 1)).toBe(1); expect(wanted('door', 0, HOLD + 10)).toBe(0)
})

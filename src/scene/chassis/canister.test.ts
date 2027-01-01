import { expect, test } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { BEND, canister, CANISTER, DOWN } from './canister'
import { build } from './Underbody'
import { BOXES } from '../../ui/find/boxes'
import { GATE } from '../gearbox/layout'
import { VAPOUR } from '../engine/bolton/throttleShape'

const box = (g: THREE.BufferGeometry) => new THREE.Box3().setFromBufferAttribute(g.attributes.position as THREE.BufferAttribute)
const parts = Object.entries(canister()).map(([n, g]) => [n, box(g)] as const)
test('stands in the engine bay, below the pedal sensor lead', () => {
  for (const [n, b] of parts) { expect(b.min.x, n).toBeGreaterThan(1.13); expect(b.max.x, n).toBeLessThan(1.33); expect(b.max.y, n).toBeLessThan(0.795); expect(b.max.z, n).toBeLessThan(-0.155) }
})
test('the pipe from the floor ends in its hose, and nothing of it is left behind the rear wheel', () => {
  const U = build(), p = U.fuelLines.attributes.position, end = new THREE.Vector3(...CANISTER.pipe), v = new THREE.Vector3(); let near = 9
  for (let i = 0; i < p.count; i++) near = Math.min(near, v.fromBufferAttribute(p, i).distanceTo(end))
  expect(near).toBeLessThan(0.006)
  const behind = Object.entries(U).filter(([, g]) => (g as THREE.BufferGeometry).isBufferGeometry && box(g as THREE.BufferGeometry).min.x < -1.5).map(([n]) => n)
  expect(behind.filter(n => !['neck', 'conduit'].includes(n))).toEqual([])
})
test('the shift lever has room below it, slid up for 5th and reverse too', () => {
  const lever = BOXES.gbShiftLever, b = box(canister().box); expect(b.min.x).toBeLessThan(lever[3]); expect(b.max.z).toBeGreaterThan(lever[2])
  expect((b.min.y - 0.521 - GATE.C) * 1000).toBeGreaterThan(8) // 0.521: top of the lever's weight, the piece under the canister, as measured from its shape
})
test('the hose from the purge valve sits on its port, not in the box', () => {
  const [x, y, z] = CANISTER.purge, e = VAPOUR.at(-1)!, end = [1.403 + e[0] / 1000, 0.365 + e[1] / 1000, 0.12 + e[2] / 1000]
  expect(Math.hypot(end[0] - x, end[1] - y) * 1000).toBeLessThan(1.5); expect(end[2]).toBeLessThan(z - 0.004); expect(end[2]).toBeGreaterThan(z - 0.014) // over at least a third of the port
})
test('hose and wide bend run round the box, touching it only at their own ports', () => {
  const tree = new MeshBVH(canister().box), v = new THREE.Vector3(), [vx, vy, vz] = CANISTER.valve, left = CANISTER.at[2] - CANISTER.size[2] / 2
  const ports = { hose: [[vx + 0.004, vy + 0.0225, 0.006, vz - 0.026]], bend: [[vx - 0.004, vy + 0.041, 0.0098, vz - 0.013], [BEND.at(-1)![0], BEND.at(-1)![1], 0.0098, left + 0.0025]] } // x, y, radius, root
  for (const [n, q, r] of [['hose', DOWN, 0.0075], ['bend', BEND, 0.0115]] as const) { const c = new THREE.CatmullRomCurve3(q.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.5)
    for (let t = 0; t <= 1; t += 0.004) { c.getPointAt(t, v); const h = tree.closestPointToPoint(v)!, d = (h.distance - r) * 1000
      if (d < 0.2) expect(ports[n].some(([x, y, pr, root]) => Math.hypot(h.point.x - x, h.point.y - y) < pr + 0.0015 && h.point.z < root), `${n} ${d.toFixed(1)} mm at ${v.toArray().map(k => k.toFixed(3))}`).toBe(true) } }
})

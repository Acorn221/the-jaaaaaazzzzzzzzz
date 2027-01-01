import { expect, test } from 'vitest'
import * as THREE from 'three'
import { FIXINGS } from '../../data/fixings'
import { BRAKE_NUTS, CLUTCH_NUTS, MASTER, studNut } from './clutch'
import { BAY } from './layout'

const box = (g: THREE.BufferGeometry) => { g.computeBoundingBox(); return g.boundingBox! }
test('the clutch cylinder is held from the pedal side, the brake cylinder from the engine bay', () => {
  for (const q of CLUTCH_NUTS) expect(box(studNut(q, -1)).min.x).toBeLessThan(BAY.bulkhead - 0.015)
  for (const q of CLUTCH_NUTS) expect(box(studNut(q, -1)).max.x).toBeLessThan(BAY.bulkhead) // nothing of them in the engine bay
  for (const q of BRAKE_NUTS) expect(box(studNut(q, 1)).min.x).toBeGreaterThan(BAY.servo[0])
})
test('the clutch nuts fit between the push rod and the walls of the pedal bracket', () => {
  for (const q of CLUTCH_NUTS) { const b = box(studNut(q, -1)), side = Math.sign(q[2] - MASTER[2]), near = Math.min(Math.abs(b.min.z - MASTER[2]), Math.abs(b.max.z - MASTER[2])), far = Math.max(Math.abs(b.min.z - MASTER[2]), Math.abs(b.max.z - MASTER[2])); expect(side).not.toBe(0); expect(near).toBeGreaterThan(0.0105); expect(far).toBeLessThan(0.0325) }
})
test('the brake nuts stand beside the round part of the flange, and their studs start in the servo', () => {
  for (const q of BRAKE_NUTS) { const b = box(studNut(q, 1, 0.012)), z = BAY.servo[2]; expect(Math.min(Math.abs(b.min.z - z), Math.abs(b.max.z - z))).toBeGreaterThan(0.026); expect(b.min.x).toBeLessThan(BAY.servo[0] + 0.0485) }
})
test('every nut has its mark on it', () => {
  for (const [id, list] of [['brake', BRAKE_NUTS], ['clutch', CLUTCH_NUTS]] as const) list.forEach((q, i) => { const f = FIXINGS.find(x => x.id === `${id}-master-nut-${i + 1}`)!; expect(new THREE.Vector3(...f.at).distanceTo(new THREE.Vector3(...q))).toBeLessThan(0.007) })
})

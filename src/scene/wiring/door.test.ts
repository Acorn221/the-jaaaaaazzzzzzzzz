import type * as THREE from 'three'
import { expect, test } from 'vitest'
import D from '../../data/circuits.json'
import { PLACE, steps } from '../../ui/fault/model'
import type { Data } from '../../ui/fault/types'
import { buildDoorWires, buildRearDoorWires } from './doorShapes'
import { buildLines } from './view/lines'

const built = buildDoorWires(), points = (g: THREE.BufferGeometry) => { const a = g.attributes.position; return Array.from({ length: a.count }, (_, i) => [a.getX(i), a.getY(i), a.getZ(i)]) }, p = built.s.attributes.position, all = points(built.s), inMirror = points(built.m)
test('whole, modest, and inside the front door', () => {
  expect(all.flat().every(Number.isFinite)).toBe(true); expect(p.count / 3).toBeLessThan(15000)
  expect(all.filter(([x, y, z]) => !(x > -0.16 && x < 0.8 && y > 0.5 && y < 0.94 && z > 0.6 && z < 0.8))).toEqual([])
})
test('every line lies on the wiring of its own door and turns with it', () => {
  const l = buildLines().filter(x => x.lid === 'FR' || x.lid === 'FL'); expect(new Set(l.map(x => x.id)).size).toBe(14)
  for (const { id, p, at, lid } of l) { const s = lid === 'FR' ? 1 : -1; expect(id).toMatch(s > 0 ? /right$|driver$/ : /left$|passenger$/); for (const q of [p, ...(at ? [at] : [])]) for (let i = 0; i < q.length; i += 3) expect(Math.min(...[...all, ...inMirror].map(a => Math.hypot(a[0] - q[i], a[1] - q[i + 1], a[2] - q[i + 2] * s))), id).toBeLessThan(0.02) }
})
test('the indicator repeater has its lead inside the mirror, from where the door lead ends', () => {
  expect(inMirror.length / 3).toBeLessThan(2500); expect(inMirror.filter(([x, y, z]) => !(x > 0.55 && x < 0.67 && y > 0.91 && y < 1.05 && z > 0.73 && z < 0.915))).toEqual([])
  const l = buildLines(), end = (id: string) => l.find(x => x.id === id)!.p.slice(0, 3), a = end('door repeater right'), b = l.find(x => x.id === 'door mirror right' && x.p[1] > 0.9)!.p.slice(0, 3); expect(Math.hypot(...a.map((v, i) => v - b[i]))).toBeLessThan(0.02)
})
test('the fault finder calls the way of the door wires estimated', () => {
  const d = D as unknown as Data
  for (const id of ['window-driver', 'window-passenger', 'locking', 'mirrors', 'mirror-heaters']) { const s = steps(d.circuits.find(c => c.id === id)!, d).find(s => s.id === 'path')!; expect(s.runs, id).toContain('x-door-passenger'.replace('passenger', id === 'window-passenger' ? 'passenger' : 'driver')); expect(s.tag, id).toBe('Route estimated'); expect(s.care, id).toContain(PLACE) }
})

const q = buildRearDoorWires().s.attributes.position, rear = Array.from({ length: q.count }, (_, i) => [q.getX(i), q.getY(i), q.getZ(i)])
test('rear doors: whole, inside the door, and every line on its own door', () => {
  expect(rear.flat().every(Number.isFinite)).toBe(true); expect(q.count / 3).toBeLessThan(12000)
  expect(rear.filter(([x, y, z]) => !(x > -1.05 && x < -0.25 && y > 0.5 && y < 0.9 && z > 0.66 && z < 0.8))).toEqual([])
  const l = buildLines().filter(x => x.lid === 'RR' || x.lid === 'RL'); expect(new Set(l.map(x => x.id)).size).toBe(10)
  for (const { id, p, at, lid } of l) { const s = lid === 'RR' ? 1 : -1; expect(id).toMatch(s > 0 ? /right$/ : /left$/); for (const a of [p, ...(at ? [at] : [])]) for (let i = 0; i < a.length; i += 3) expect(Math.min(...rear.map(v => Math.hypot(v[0] - a[i], v[1] - a[i + 1], v[2] - a[i + 2] * s))), id).toBeLessThan(0.02) }
})
test('rear windows, room lamps: route estimated in the fault finder', () => {
  const d = D as unknown as Data
  for (const id of ['window-rear-left', 'window-rear-right', 'room-lamps']) { const s = steps(d.circuits.find(c => c.id === id)!, d).find(s => s.id === 'path')!; expect(s.runs!.length, id).toBeGreaterThan(2); expect(s.tag, id).toBe('Route estimated'); expect(s.care, id).toContain(PLACE) }
})

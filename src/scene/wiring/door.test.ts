import { expect, test } from 'vitest'
import D from '../../data/circuits.json'
import { PLACE, steps } from '../../ui/fault/model'
import type { Data } from '../../ui/fault/types'
import { buildDoorWires } from './doorShapes'
import { buildLines } from './view/lines'

const p = buildDoorWires().s.attributes.position, all = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])
test('whole, modest, and inside the front door', () => {
  expect(all.flat().every(Number.isFinite)).toBe(true); expect(p.count / 3).toBeLessThan(15000)
  expect(all.filter(([x, y, z]) => !(x > -0.16 && x < 0.8 && y > 0.5 && y < 0.94 && z > 0.6 && z < 0.8))).toEqual([])
})
test('every line lies on the wiring of its own door and turns with it', () => {
  const l = buildLines().filter(x => x.lid === 'FR' || x.lid === 'FL'); expect(new Set(l.map(x => x.id)).size).toBe(12)
  for (const { id, p, at, lid } of l) { const s = lid === 'FR' ? 1 : -1; expect(id).toMatch(s > 0 ? /right$|driver$/ : /left$|passenger$/); for (const q of [p, ...(at ? [at] : [])]) for (let i = 0; i < q.length; i += 3) expect(Math.min(...all.map(a => Math.hypot(a[0] - q[i], a[1] - q[i + 1], a[2] - q[i + 2] * s))), id).toBeLessThan(0.02) }
})
test('the fault finder calls the way of the door wires estimated', () => {
  const d = D as unknown as Data
  for (const id of ['window-driver', 'window-passenger', 'locking', 'mirrors', 'mirror-heaters']) { const s = steps(d.circuits.find(c => c.id === id)!, d).find(s => s.id === 'path')!; expect(s.runs, id).toContain('x-door-passenger'.replace('passenger', id === 'window-passenger' ? 'passenger' : 'driver')); expect(s.tag, id).toBe('Route estimated'); expect(s.care, id).toContain(PLACE) }
})

import { expect, test } from 'vitest'
import { floorTop } from '../chassis/geo'
import { buildBodyElectrics } from './bodyShapes'
import { buildFloorWires } from './floorShapes'
import { noting } from './kit'

const g = buildFloorWires(), all = [g.s, g.m].flatMap(q => { const p = q.attributes.position, o: number[][] = []; for (let i = 0; i < p.count; i++) o.push([p.getX(i), p.getY(i), p.getZ(i)]); return o })
test('modest and whole', () => { const n = (g.s.attributes.position.count + g.m.attributes.position.count) / 3; console.log('triangles', n); expect(n).toBeLessThan(40000); expect(all.flat().every(Number.isFinite)).toBe(true) })
test('nothing dips through the steel floor', () => { const bad = all.filter(([x, y, z]) => x > -0.7 && Math.abs(z) < 0.6538 && y < floorTop(x, z) - 0.0006); console.log(bad.length, bad.slice(0, 8).map(v => v.map(q => q.toFixed(3)).join())); expect(bad.length).toBe(0) })
test('the crossing stays under the carpet, except where a plug comes up', () => { const bad = all.filter(([x, y, z]) => x > 0.46 && x < 0.488 && Math.abs(z) < 0.63 && Math.abs(z + 0.014) > 0.012 && y > floorTop(x, z, false) + 0.012); console.log(bad.length, bad.slice(0, 8).map(v => v.map(q => q.toFixed(3)).join())); expect(bad.length).toBe(0) })
test('the sill runs stay between the trim and the sill wall', () => { const bad = all.filter(([x, y, z]) => x < 0.38 && x > -0.19 && y > 0.285 && (Math.abs(z) < 0.6405 || Math.abs(z) > 0.655)); console.log(bad.length, bad.slice(0, 8).map(v => v.map(q => q.toFixed(3)).join())); expect(bad.length).toBe(0) })
const links = [g.links.s, g.links.m].flatMap(q => { const p = q.attributes.position; return Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)]) })
test('the runs between the harnesses are whole and modest', () => { expect(links.flat().every(Number.isFinite)).toBe(true); expect(links.length / 3).toBeLessThan(60000) })

test('every line lies on its own harness, on the side its name says', () => {
  const front = noting(buildBodyElectrics).filter(l => l.id === 'front run bay').flatMap(l => l.p)
  for (const { id, p, at } of noting(buildFloorWires)) {
    const side = / right$|G502/.test(id) ? 1 : / left$|G501/.test(id) ? -1 : 0
    if (/wiper motor|x-washers|x-horn/.test(id)) continue // the first part of these leads is drawn with the motor, the pumps and the horn (scene/missing)
    for (const q of [...p, ...(at ? [at] : [])]) { if (id === 'x-wing-right' && front.some(f => Math.hypot(f[0] - q[0], f[1] - q[1], f[2] - q[2]) < 5)) continue // its last bends are on the front run, up into the box
      const v = q.map(c => c / 1000); if (side) expect(v[2] * side, id).toBeGreaterThan(0.2); expect([...all, ...links].reduce((m, a) => Math.min(m, Math.hypot(a[0] - v[0], a[1] - v[1], a[2] - v[2])), 9), id + ' ' + q).toBeLessThan(0.03) }
  }
})

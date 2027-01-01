import { expect, test } from 'vitest'
import { floorTop } from '../chassis/geo'
import { noting } from './kit'
import { buildGateWires, buildRearWires, buildTankWires } from './rearShapes'

for (const [name, build] of [['rear', buildRearWires], ['tailgate', buildGateWires], ['tank', buildTankWires]] as const) {
  const p = build().s.attributes.position, all = Array.from({ length: p.count }, (_, i) => [p.getX(i), p.getY(i), p.getZ(i)])
  test(name + ': whole and modest', () => { expect(all.flat().every(Number.isFinite)).toBe(true); expect(p.count / 3).toBeLessThan(26000) })
  test(name + ': every line lies on its own harness, on the side its name says', () => {
    for (const { id, p, at } of noting(build)) {
      const side = / right$/.test(id) ? 1 : / left$|^boot lamp/.test(id) ? -1 : 0
      for (const q of [...p, ...(at ? [at] : [])]) { const v = q.map(c => c / 1000); if (side) expect(v[2] * side, id).toBeGreaterThan(0.2); expect(Math.min(...all.map(a => Math.hypot(a[0] - v[0], a[1] - v[1], a[2] - v[2]))), id + ' ' + q).toBeLessThan(0.03) }
    }
  })
}
test('the pump lead lies on the floor until its grommet', () => { const p = buildTankWires().s.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 0.29) expect(p.getY(i)).toBeGreaterThan(floorTop(p.getX(i), p.getZ(i)) - 0.0006) })

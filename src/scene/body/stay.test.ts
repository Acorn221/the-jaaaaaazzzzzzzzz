import { expect, it } from 'vitest'
import * as THREE from 'three'
import { FIELDS, topY } from '../../geo/body'
import { OPEN } from './hinges'
import { at, depth, DOWN, HOLE, LINE, stayShapes, turnAt } from './stay'

const S = stayShapes(), line: THREE.Vector3[] = []; for (let i = 1; i < LINE.length - 1; i++) for (let t = 0; t <= 1; t += 0.2) line.push(LINE[i].clone().lerp(LINE[i + 1], t))
it('reaches the hole in the open bonnet, inside its frame', () => {
  const [a, b] = LINE.slice(-2), d = depth(a.clone().lerp(b, (HOLE.z - a.z) / (b.z - a.z)), OPEN.bonnet); expect(d).toBeGreaterThan(0.008); expect(d).toBeLessThan(0.02)
  expect(FIELDS.bonnet(HOLE.x, topY(HOLE.x, HOLE.z), HOLE.z)).toBeLessThan(-0.01); expect(S.table[S.table.length - 1]).toBeCloseTo(0, 6)
})
it('lies under the shut bonnet and never comes through it', () => {
  for (const p of line) { const q = at(p, DOWN); if (q.x > 1.4) expect(depth(q, 0)).toBeGreaterThan(0.036) }
  for (let k = 0; k <= 60; k++) { const w = (k / 60) * OPEN.bonnet, a = turnAt(S.table, w); for (const p of line) expect(depth(at(p, a), w), `bonnet at ${k}/60`).toBeGreaterThan(0.009) }
})
it('turns one way only', () => { for (let i = 1; i < S.table.length; i++) expect(S.table[i]).toBeGreaterThanOrEqual(S.table[i - 1] - 0.02) })

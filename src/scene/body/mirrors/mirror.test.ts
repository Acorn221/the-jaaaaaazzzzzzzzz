import { expect, test } from 'vitest'
import * as THREE from 'three'
import { buildMirror, TIP } from './geo'
import { END, lower, upper } from './repeater'

const g = buildMirror(), box = (m: THREE.BufferGeometry) => new THREE.Box3().setFromBufferAttribute(m.attributes.position as THREE.BufferAttribute)

test('the mirror keeps the brochure width', () => { expect(box(g.paint).max.z).toBeLessThan(TIP + 2e-4); expect(box(g.paint).max.z).toBeGreaterThan(TIP - 1.5e-3); expect(box(g.lens).max.z).toBeLessThan(TIP + 5e-4) })
test('the indicator ends blunt inside, bows up, and stops short of the rim behind', () => {
  expect(upper(0.004) - lower(0.004)).toBeGreaterThan(0.009) // a thin point would be a few mm high here
  expect(upper(0.03) - lower(0.03)).toBeGreaterThan(0.021)
  for (let s = 0.02; s < 0.12; s += 0.01) expect(Math.abs(lower(s) - 1.0228)).toBeLessThan(0.001)
  const p = g.lens.attributes.position; let z = 1
  for (let k = 0; k < p.count; k++) if (p.getX(k) < 0.532) z = Math.min(z, p.getZ(k))
  expect(z).toBeGreaterThan(0.897); expect(z).toBeLessThan(0.905)
})
test('an even dark gap runs all round the lens, and the lens lies flush', () => {
  const p = g.lens.attributes.position, q = g.paint.attributes.position, v = new THREE.Vector3(), w = new THREE.Vector3(), C = new THREE.Vector3(0.56, 1.035, 0.86), gaps: number[] = []
  const near: THREE.Vector3[] = []
  for (let k = 0; k < q.count; k++) { v.fromBufferAttribute(q, k); if (v.z > 0.88 && v.y > 1.015 && v.y < 1.056) near.push(v.clone()) }
  // the third ring of the lens is the outer edge of its face
  const N = 84
  for (let k = 2 * N; k < 3 * N; k++) { v.fromBufferAttribute(p, k); let d = 1, at = 0; near.forEach((u, i) => { const e = u.distanceTo(v); if (e < d) { d = e; at = i } }); gaps.push(d); w.copy(near[at]); expect(Math.abs(v.distanceTo(C) - w.distanceTo(C))).toBeLessThan(0.0021) }
  expect(Math.max(...gaps)).toBeLessThan(0.0026); expect(Math.min(...gaps)).toBeGreaterThan(0.0004); expect(END).toBeCloseTo(0.1795)
})

import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { expect, it } from 'vitest'
import { buildLid, FOLD } from '../../missing/lid'
import { buildBoot } from '../boot/geo'
import { buildSeats } from './build'
import { LOOSE, rearParts } from './pose'

const B = buildSeats() as unknown as Record<'L' | 'R', Record<string, THREE.BufferGeometry> & { m: never }> & { striker: THREE.BufferGeometry }, boot = buildBoot(), v = new THREE.Vector3(), w = new THREE.Vector3(), u = new THREE.Vector3()
/** Points along every edge, at most 30 mm apart, moved by m. */
function along(g: THREE.BufferGeometry, m: THREE.Matrix4, f: (p: THREE.Vector3) => void) {
  const P = g.attributes.position as THREE.BufferAttribute, I = g.index, n = I ? I.count : P.count, at = (i: number) => (I ? I.getX(i) : i)
  for (let q = 0; q < n; q++) { v.fromBufferAttribute(P, at(q)); w.fromBufferAttribute(P, at(q - (q % 3) + ((q + 1) % 3))); const c = Math.max(1, Math.ceil(v.distanceTo(w) / 0.03)); for (let e = 0; e < c; e++) f(u.lerpVectors(v, w, e / c).applyMatrix4(m)) }
}
it.each(['L', 'R'] as const)('%s backrest reaches the side trim and still swings past it', k => {
  const s = k === 'L' ? -1 : 1, T = [boot.dark, boot.seal, boot.light].map(g => new MeshBVH(g)), ray = new THREE.Ray(); let deep = -1, wide = 0
  for (let i = 0; i <= 25; i++) for (const p of ['back', 'board', 'latchPlate', 'latchCover', 'bezel', 'skirt']) along(B[k][p], rearParts(k, B[k].m, { dive: i / 25, tip: 0, up: 0 })[p], q => {
    const z = q.z * s; if (z < 0.575) return; wide = Math.max(wide, z)
    ray.origin.set(q.x, q.y, 0.3 * s); ray.direction.set(0, 0, s); for (const t of T) { const h = t.raycastFirst(ray, THREE.DoubleSide), d = h ? z - Math.abs(h.point.z) : -1; if (d < 0.15) deep = Math.max(deep, d) }
  })
  expect(deep).toBeLessThan(0); expect(wide).toBeGreaterThan(0.641) // PHOTO: 0.644 to 0.656
})
it.each(['L', 'R'] as const)('%s latch leaves the loop on the body without touching it', k => {
  const loop = new MeshBVH(B.striker)
  for (let i = 0; i <= 40; i++) { const P = rearParts(k, B[k].m, { dive: i / 200, tip: 0, up: 0 }), inv = P.striker.clone().invert(); for (const p of ['back', 'board', 'latch', 'latchPlate', 'latchCover']) { if (!B[k][p].index) new MeshBVH(B[k][p]); expect(loop.intersectsGeometry(B[k][p], inv.clone().multiply(P[p])), `${p} ${i}`).toBe(false) } }
})
it('rests a loose head restraint on the boot carpet', () => {
  const top = buildLid().top; top.computeBoundingBox(); const carpet = FOLD.y + top.boundingBox!.max.y, m = new THREE.Matrix4().makeRotationZ(LOOSE[2]).setPosition(LOOSE[0], LOOSE[1], 0); let low = 1
  for (const p of ['rest', 'posts', 'restSeam']) along(B.L[p], m, q => { low = Math.min(low, q.y) }); expect(low - carpet).toBeGreaterThan(0); expect(low - carpet).toBeLessThan(0.0006)
})

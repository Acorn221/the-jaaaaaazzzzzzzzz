import * as THREE from 'three'
import { expect, test } from 'vitest'
import { plain } from './quick'

const both = (m: THREE.Mesh, rc: THREE.Raycaster) => {
  const a: THREE.Intersection[] = [], b: THREE.Intersection[] = [], p = THREE.Mesh.prototype as unknown as { _computeIntersections: unknown }, quick = p._computeIntersections
  m.raycast(rc, a); p._computeIntersections = plain; try { m.raycast(rc, b) } finally { p._computeIntersections = quick }
  const say = (l: THREE.Intersection[]) => l.map(h => [h.faceIndex, h.distance.toFixed(9), h.face?.materialIndex]); return [say(a), say(b)]
}
const aim = (i: number) => { const r = (k: number) => Math.sin(i * 12.9898 + k * 78.233) * 43758.5453 % 1, o = new THREE.Vector3(r(1), r(2), r(3)).normalize().multiplyScalar(4); return new THREE.Raycaster(o, new THREE.Vector3(r(4), r(5), r(6)).multiplyScalar(0.9).sub(o).normalize()) }
const sets = () => {
  const ball = new THREE.SphereGeometry(1, 160, 120), loose = ball.toNonIndexed(), two = new THREE.BoxGeometry(1.4, 1.4, 1.4, 40, 40, 40)
  return { ball, loose, groups: two }
}
test('finds exactly what three finds, in every kind of shape', () => {
  for (const [name, g] of Object.entries(sets())) {
    const m = new THREE.Mesh(g, name === 'groups' ? Array.from({ length: 6 }, () => new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })) : new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
    m.position.set(0.1, 0.2, -0.1); m.rotation.set(0.3, 0.5, 0.1); m.scale.set(1.2, 0.7, 1); m.updateMatrixWorld(); let hits = 0
    for (let i = 0; i < 150; i++) { const [a, b] = both(m, aim(i)); expect(a).toEqual(b); hits += a.length }
    expect(hits, name).toBeGreaterThan(50); expect([g.drawRange.start, g.drawRange.count]).toEqual([0, Infinity])
  }
})
test('notices when a shape has changed', () => {
  const g = new THREE.SphereGeometry(1, 160, 120), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()), rc = new THREE.Raycaster(new THREE.Vector3(6, 0, 4), new THREE.Vector3(0, 0, -1)); m.updateMatrixWorld()
  expect(both(m, rc)[0]).toEqual([]); g.translate(6, 0, 0); g.computeBoundingSphere(); g.computeBoundingBox(); const [a, b] = both(m, rc); expect(a.length).toBeGreaterThan(0); expect(a).toEqual(b)
})
test('tries far fewer triangles', () => {
  const g = new THREE.SphereGeometry(1, 600, 400), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.updateMatrixWorld(); both(m, aim(1)); let tried = 0
  const real = g.index!.getX.bind(g.index); g.index!.getX = i => { tried++; return real(i) }
  for (let i = 0; i < 20; i++) m.raycast(aim(i), []); expect(tried / 20).toBeLessThan(g.index!.count / 8) // long thin rings are the worst case
})

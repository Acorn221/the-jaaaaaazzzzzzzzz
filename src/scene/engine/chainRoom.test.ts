import * as THREE from 'three'
import { beforeAll, expect, it } from 'vitest'
import { buildCastings } from './castingShapes'
import { CHAINING, fixedGuide, pinAt, tensioner } from './chain'

/** The timing chain runs at z 185 mm. Its links are 11.8 mm wide over the pins and reach 3.4 mm outside and 3.1 mm inside the line through the pins. */
const Z = 185, HALF = 5.9, OUT = 3.4, IN = 3.1
let c: ReturnType<typeof buildCastings>
beforeAll(() => { c = buildCastings() })
/** Triangles of a casting, in mm, that come within `m` of the chain's lane */
function near(g: THREE.BufferGeometry, m = 12) {
  const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, o: { t: THREE.Triangle; b: THREE.Box3 }[] = []
  for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).multiplyScalar(1000)), b = new THREE.Box3().setFromPoints(v)
    if (b.max.z > Z - HALF - m && b.min.z < Z + HALF + m) o.push({ t: new THREE.Triangle(v[0], v[1], v[2]), b }) }
  return o
}
const gap = (pts: THREE.Vector3[], tris: ReturnType<typeof near>) => { let d = 1e9; const q = new THREE.Vector3(); let at = pts[0]; for (const p of pts) for (const { t, b } of tris) if (b.distanceToPoint(p) < d) { const e = t.closestPointToPoint(p, q).distanceTo(p); if (e < d) { d = e; at = p } } return { d, at: at.toArray().map(Math.round).join() } }
/** Everywhere the chain goes in a full turn: both edges of the links, across their width */
const lane = () => Array.from({ length: CHAINING.links * 4 }, (_, i) => { const a = pinAt(i / 4, 0) as unknown as [number, number], b = pinAt(i / 4 + 0.05, 0) as unknown as [number, number], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l
  return [OUT, -IN, -OUT, IN].flatMap(k => [-HALF, 0, HALF].map(z => new THREE.Vector3(a[0] + nx * k, a[1] + ny * k, Z + z))) }).flat()

/** Points of a part, with more along its long edges, in mm */
function points(g: THREE.BufferGeometry) {
  const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, at = (i: number) => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i) : i).multiplyScalar(1000).add(new THREE.Vector3(0, 0, Z)), o: THREE.Vector3[] = []
  for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) { const a = at(i + e), b = at(i + ((e + 1) % 3)), k = Math.ceil(a.distanceTo(b) / 6); for (let j = 0; j < k; j++) o.push(a.clone().lerp(b, j / k)) }
  return o
}
it('leaves the timing chain room in every casting round it', () => {
  const pts = lane()
  for (const k of ['chainCase', 'sump', 'cover', 'head', 'block', 'bridge'] as const) { const r = gap(pts, near(c[k])); expect(r.d, `${k} at ${r.at}`).toBeGreaterThan(1.5) }
})
it('keeps tensioner, guide and their bolts off the chain case', () => {
  const t = tensioner(), g = fixedGuide(), tris = near(c.chainCase, 20)
  for (const [n, s] of Object.entries({ ...t, ...g })) { const r = gap(points(s), tris); expect(r.d, `${n} at ${r.at}`).toBeGreaterThan(1) }
})
/** The blade turns about its lower pivot. 8 mm at the upper end towards the chain, and 4 mm back, is a judged range: no source gives the travel. */
it('keeps the tensioner off the castings over its travel', () => {
  const t = tensioner(), piv = new THREE.Box3().setFromBufferAttribute(t.pivot.attributes.position as THREE.BufferAttribute).getCenter(new THREE.Vector3()).multiplyScalar(1000)
  for (const k of ['chainCase', 'head', 'block'] as const) { const tris = near(c[k], 20); for (const mm of [-4, 0, 4, 8]) for (const n of ['blades', 'frame'] as const) {
    const p = t[n].attributes.position, a = -mm / 156, v = Array.from({ length: p.count }, (_, i) => { const q = new THREE.Vector3().fromBufferAttribute(p, i).multiplyScalar(1000), x = q.x - piv.x, y = q.y - piv.y; return new THREE.Vector3(piv.x + x * Math.cos(a) - y * Math.sin(a), piv.y + x * Math.sin(a) + y * Math.cos(a), q.z + Z) }), r = gap(v, tris)
    expect(r.d, `${n} moved ${mm} mm, ${k} at ${r.at}`).toBeGreaterThan(0.8)
  } }
})

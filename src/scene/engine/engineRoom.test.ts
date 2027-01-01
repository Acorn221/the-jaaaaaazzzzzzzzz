import * as THREE from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { DEG, THROW, TDC, pistonY, rodAngle } from '../../sim/kinematics'
import { plugs } from './bolton/ignitionShape'
import { PAN_BOLTS, buildCastings } from './castingShapes'
import { crownAt } from './chamber'
import { CZ, DK, OX } from './dims'
import { buildInternals } from './internalShapes'
import { movingShapes } from './moving'

/** Nothing that turns or slides may pass through a casting. Edges of the moving part are tried against the casting's faces, every 15 degrees. Metres. */
type G = THREE.BufferGeometry
let c: ReturnType<typeof buildCastings>, m: { crank: G[]; rod: G[]; piston: G[] }
beforeAll(() => {
  c = buildCastings(); const k = movingShapes.crankGeo(), r = movingShapes.rodGeo(), p = movingShapes.pistonGeo()
  m = { crank: [k.webs, k.journals], rod: [r.rod, r.bolts], piston: [p.body] }
})
const corner = (g: G, i: number) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, g.index ? g.index.getX(i) : i)
const size = (g: G) => (g.index ? g.index.count : g.attributes.position.count)
function edges(g: G) {
  const seen = new Set<string>(), o: [THREE.Vector3, THREE.Vector3][] = [], key = (v: THREE.Vector3) => v.toArray().map(x => Math.round(x * 1e5)).join()
  for (let i = 0; i < size(g); i += 3) for (let e = 0; e < 3; e++) { const a = corner(g, i + e), b = corner(g, i + ((e + 1) % 3)), k = [key(a), key(b)].sort().join('|'); if (!seen.has(k)) { seen.add(k); o.push([a, b]) } }
  return o
}
const faces = (g: G, box: THREE.Box3) => { const o: { t: THREE.Vector3[]; b: THREE.Box3 }[] = []; for (let i = 0; i < size(g); i += 3) { const t = [0, 1, 2].map(k => corner(g, i + k)), b = new THREE.Box3().setFromPoints(t); if (b.intersectsBox(box)) o.push({ t, b }) } return o }
/** First place where the moving part cuts the casting, or nothing */
function cut(moving: G[], at: (deg: number) => THREE.Matrix4, casting: G) {
  const es = moving.flatMap(edges), sweep = new THREE.Box3(), degs = Array.from({ length: 24 }, (_, i) => i * 15)
  for (const d of degs) { const M = at(d); for (const g of moving) { g.computeBoundingBox(); sweep.union(g.boundingBox!.clone().applyMatrix4(M)) } }
  const fs = faces(casting, sweep), a = new THREE.Vector3(), b = new THREE.Vector3(), ray = new THREE.Ray(), hit = new THREE.Vector3(), eb = new THREE.Box3()
  for (const d of degs) { const M = at(d); for (const [p, q] of es) {
    a.copy(p).applyMatrix4(M); b.copy(q).applyMatrix4(M); eb.makeEmpty().expandByPoint(a).expandByPoint(b); const l = a.distanceTo(b); ray.origin.copy(a); ray.direction.copy(b).sub(a).divideScalar(l)
    for (const f of fs) if (f.b.intersectsBox(eb) && ray.intersectTriangle(f.t[0], f.t[1], f.t[2], false, hit) && hit.distanceTo(a) < l) return `${d} deg at ${hit.toArray().map(x => Math.round(x * 1000)).join()}`
  } }
  return null
}
const rodAt = (i: number) => (d: number) => { const phi = d * DEG + TDC + THROW[i]; return new THREE.Matrix4().makeRotationZ(rodAngle(i, d)).setPosition(0.04 * Math.sin(phi), 0.04 * Math.cos(phi), CZ[i] / 1000) }
const pistonAt = (i: number) => (d: number) => new THREE.Matrix4().setPosition(OX / 1000, pistonY(i, d), CZ[i] / 1000)

describe('room inside the engine', () => {
  it('has bores that are open from the deck to the crankcase', () => {
    const mesh = new THREE.Mesh(c.block, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
    for (const z of CZ) for (const x of [-30, -15, 0, 15, 30]) { const r = new THREE.Raycaster(new THREE.Vector3((OX + x) / 1000, (DK + 5) / 1000, z / 1000), new THREE.Vector3(0, -1, 0), 0, (DK - 45) / 1000); expect(r.intersectObject(mesh).length, `bore ${z}, ${x} mm off its middle`).toBe(0) }
  })
  it('lets rods and pistons pass the block, bridge and pan', () => {
    for (const i of [0, 1, 2, 3]) for (const k of ['block', 'bridge', 'sump'] as const) { expect(cut(m.rod, rodAt(i), c[k]), `rod ${i + 1} in ${k}`).toBeNull(); expect(cut(m.piston, pistonAt(i), c[k]), `piston ${i + 1} in ${k}`).toBeNull() }
    for (const i of [0, 1, 2, 3]) for (const g of [c.liners, buildInternals().bearings.bores]) expect(cut(m.rod, rodAt(i), g), `rod ${i + 1} in its bore`).toBeNull()
  }, 120000)
  it('lets the crankshaft turn in the block, bridge, pan and chain case', () => {
    for (const k of ['block', 'bridge', 'sump', 'chainCase'] as const) expect(cut(m.crank, d => new THREE.Matrix4().makeRotationZ(-(d * DEG + TDC)), c[k]), `crankshaft in ${k}`).toBeNull()
  }, 120000)
  it('leaves the heads of the oil pan bolts free for a socket', () => {
    const p = c.sump.attributes.position, ix = c.sump.index, n = ix ? ix.count : p.count, tri: THREE.Triangle[] = [], at = new THREE.Vector3()
    for (let i = 0; i < n; i += 3) tri.push(new THREE.Triangle(...([0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).multiplyScalar(1000)) as [THREE.Vector3, THREE.Vector3, THREE.Vector3])))
    const bad: string[] = []
    // the M8 stands right beside a lug of the gearbox flange; both places come from drawings, so it is left out here
    for (const [x, z, m] of PAN_BOLTS.filter(b => b[2] === 6)) for (const y of [-12, -15]) { const q = new THREE.Vector3(x, y, z), d = Math.min(...tri.map(t => (t.closestPointToPoint(q, at), Math.abs(at.y - y) > 1 ? 1e9 : Math.hypot(at.x - x, at.z - z)))); if (d <= m * 1.12) bad.push(`${x},${z} at y ${y}: ${d.toFixed(1)} mm`) }
    expect(bad).toEqual([])
  })
  it('keeps the spark plugs off the pistons at top dead centre', () => {
    let low = 1e9
    for (const s of [1, -1] as const) for (const g of Object.values(plugs(s))) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) * 1000 - DK, z = p.getZ(i) * 1000, x = p.getX(i) * 1000 - OX, r = Math.min(...CZ.map(q => Math.hypot(x, z - q))); if (r < 36) low = Math.min(low, y - crownAt(r)) } }
    expect(low).toBeGreaterThan(0.8)
  })
})

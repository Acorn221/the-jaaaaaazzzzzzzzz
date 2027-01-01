import { expect, it } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { build as buildExhaust } from '../Exhaust'
import { build as buildPipes } from '../Pipes'
import { build as buildUnder } from '../Underbody'
import { buildLower } from '../../frame/lower'
import { buildRear, PAD, twistBeam, WEIGHT_TWIST, WEIGHT_Z } from './geo'
import { CAR } from '../../../data/spec'
import { PIVOT, RearPose, RW, solveRear } from './kin'

type G = THREE.BufferGeometry
const R = buildRear() as unknown as Record<string, G>, one = new THREE.Vector3(1, 1, 1), mm = (v: number) => Math.round(v * 1e4) / 10
const turned = (g: G, a: number, z = 0) => g.clone().applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(PIVOT[0], PIVOT[1], z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a), one))
type Body = { tree: MeshBVH; geo: G; box: THREE.Box3; pts: number[] }
/** A shape ready for measuring: only triangles that `near` accepts, without collapsed ones, which the search takes for touching everything; every corner once */
function body(g: G, near: (t: THREE.Triangle) => boolean = () => true): Body {
  const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, t = new THREE.Triangle(), o: number[] = [], seen = new Set<string>(), pts: number[] = []
  for (let i = 0; i < p.count; i += 3) { t.setFromAttributeAndIndices(p, i, i + 1, i + 2); if (t.getArea() > 1e-10 && near(t)) for (const v of [t.a, t.b, t.c]) { o.push(v.x, v.y, v.z); const k = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`; if (!seen.has(k)) { seen.add(k); pts.push(v.x, v.y, v.z) } } }
  const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); geo.computeBoundingBox()
  const tree = new MeshBVH(geo); Object.assign(geo, { boundsTree: tree }) // with a tree on both, the check for cuts is quick
  return { tree, geo, box: geo.boundingBox!, pts }
}
/** Least distance in mm from the corners of each shape to the other, 12 at most, or -1 if they cut each other */
function gap(a: Body, b: Body) {
  if (!a.box.clone().expandByScalar(0.012).intersectsBox(b.box)) return 12
  const q = new THREE.Vector3(), hit = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 }; let d = 0.012
  for (const [u, w] of [[a, b], [b, a]]) for (let i = 0; i < u.pts.length; i += 3) { q.fromArray(u.pts, i); if (w.box.distanceToPoint(q) < d) { const h = w.tree.closestPointToPoint(q, hit, 0, d); if (h && h.distance < d) d = h.distance } }
  return b.tree.intersectsGeometry(a.geo, new THREE.Matrix4()) ? -1 : mm(d)
}
const room = (a: G, b: G) => gap(body(a), body(b))
const moving = (a: number): [string, G][] => [['middle', turned(R.beam, a)], ['right arm', turned(R.arm, a, PIVOT[2])], ['left arm', turned(R.arm, a, PIVOT[2]).applyMatrix4(new THREE.Matrix4().makeScale(1, 1, -1))]]
const angleAt = (heave: number, roll = 0) => { const o = new RearPose(), b = { heave, roll, pitch: 0 }; solveRear(o, 1, b); solveRear(o, 1, b); return o.angle }

it('is an open channel with the weight inside it, clear of its walls', () => {
  const up = new THREE.Raycaster(), mesh = new THREE.Mesh(R.beam, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }))
  for (const x of [-0.08, -0.06, -0.04]) { up.set(new THREE.Vector3(x, 0.1, 0.05), new THREE.Vector3(0, -1, 0)); expect(up.intersectObject(mesh)[0].point.y).toBeLessThan(-0.045) }
  expect(room(R.massDamper.clone().translate(0, 0, WEIGHT_Z), R.beam)).toBeGreaterThan(1.5)
  R.massDamper.computeBoundingBox(); R.beam.computeBoundingBox(); expect(R.massDamper.boundingBox!.max.y).toBeLessThan(R.beam.boundingBox!.max.y)
})

it('clears exhaust, filler neck, pipes, floor and rails over 70 mm of travel each way', () => {
  const E = buildExhaust(), U = buildUnder() as unknown as Record<string, G>, P = buildPipes() as unknown as Record<string, G>, L = buildLower(), near: Record<string, G> = {}
  const add = (n: string, o: unknown) => { if (o instanceof THREE.BufferGeometry) near[n] = o; else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) add(`${n} ${k}`, v) }
  add('exhaust', E); add('under', U); add('pipes', P); add('floor', L.floor); add('steel', L.parts)
  const box = new THREE.Box3(new THREE.Vector3(-1.08, 0.1, -0.62), new THREE.Vector3(-0.78, 0.45, 0.62)), bad: string[] = [], least: Record<string, number> = {}
  const still = Object.entries(near).filter(([n]) => !/^pipes (cables|arm|hoses)/.test(n)).map(([n, g]) => [n, body(g, t => box.intersectsTriangle(t))] as const).filter(([, b]) => b.pts.length) // those are led to the arm and have tests of their own
  for (const heave of [-0.07, 0, 0.065]) for (const [k, g] of moving(angleAt(heave))) { const b = body(g, t => box.intersectsTriangle(t)); for (const [n, o] of still) { const w = `${n}, ${k}`; least[w] = Math.min(least[w] ?? 12, gap(b, o)) } }
  for (const [n, m] of Object.entries(least)) if (m < 3) bad.push(`${n} ${m}`)
 
  expect(bad).toEqual([])
}, 120000)

it('twists with the arms, so that the joint with their plates stays shut in roll', () => {
  const l = angleAt(-0.04, 0.05), r = angleAt(0.04, 0.05), w = (r - l) / 2, g = R.beam.clone(), p = g.attributes.position as THREE.BufferAttribute, flat = Float32Array.from(p.array)
  twistBeam(p, flat, w); g.rotateZ((l + r) / 2)
  const arm = new MeshBVH(R.arm.clone().translate(0, 0, PIVOT[2]).rotateZ(r)), q = new THREE.Vector3(); let far = 0, n = 0
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(g.attributes.position, i); if (q.z > 0.2499) { n++; far = Math.max(far, arm.closestPointToPoint(q)!.distance) } }
  expect(n).toBeGreaterThan(10); expect(far).toBeLessThan(3e-4); expect(Math.abs(w)).toBeGreaterThan(0.05); expect(WEIGHT_TWIST).toBeCloseTo(-0.48, 2)
})

it('swings each arm through its bracket without touching it', () => {
  for (const heave of [-0.07, -0.035, 0, 0.035, 0.065]) expect(room(R.arm.clone().rotateZ(angleAt(heave)), R.bracket), `heave ${heave}`).toBeGreaterThan(1)
})

it('keeps the hose end with the caliper as that slides', () => {
  const arm = new THREE.Matrix4().compose(new THREE.Vector3(...RW).sub(new THREE.Vector3(...PIVOT)), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 180), one).invert()
  expect(CAR.rearX).toBe(RW[0])
  const bolts = R.hubBolts.clone().applyMatrix4(arm); for (const s of [0, PAD.gap * 0.8]) { const u = R.union.clone().translate(0, 0, s); expect(room(u, bolts), `slide ${s}`).toBeGreaterThan(1); expect(room(u, R.shield)).toBeGreaterThan(1) }
})

it('keeps the bracket below its flange out of the rear rail', () => {
  const rail = body(buildLower().parts.rearRail as unknown as G, t => t.a.x > -0.95 && t.a.x < -0.75 && t.a.z > 0.4), at = (g: G) => g.clone().translate(...PIVOT)
  expect(gap(body(at(R.bracket), t => Math.max(t.a.y, t.b.y, t.c.y) < PIVOT[1] + 0.03), rail)).toBeGreaterThan(1)
})

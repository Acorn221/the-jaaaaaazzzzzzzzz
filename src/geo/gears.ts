/** Involute gears and small mechanical shapes. All are built round the z axis, centred on z = 0. */
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type V2 = [number, number]
const TAU = Math.PI * 2
const ALPHA = (25 * Math.PI) / 180
const inv = (a: number) => Math.tan(a) - a

/** Counter-clockwise outline of an involute gear with a tooth centred on +x. */
export function gearOutline(n: number, r: number, backlash = 0.04): V2[] {
  const m = (2 * r) / n, rb = r * Math.cos(ALPHA), root = r - 1.2 * m, tip = r + 0.95 * m
  const psi = (Math.PI / (2 * n)) * (1 - backlash) + inv(ALPHA)
  const half = (q: number) => Math.max(0.0015, psi - (q > rb ? inv(Math.acos(rb / q)) : 0))
  const lo = Math.max(root, rb), flank: number[] = lo > root + 1e-6 ? [root] : []
  for (let i = 0; i <= 4; i++) flank.push(lo + ((tip - lo) * i) / 4)
  const out: V2[] = [], put = (q: number, a: number) => out.push([q * Math.cos(a), q * Math.sin(a)])
  for (let k = 0; k < n; k++) {
    const c = (k * TAU) / n
    for (const q of flank) put(q, c - half(q))
    for (let i = flank.length - 1; i >= 0; i--) put(flank[i], c + half(flank[i]))
    put(root, c + Math.PI / n)
  }
  return out
}

/**
 * Rotation of gear B so that its teeth sit in the gaps of gear A.
 * a = rotation of A, beta = direction from A's centre to B's. Turns the right way at the right speed as a changes.
 */
export const meshAngle = (a: number, nA: number, nB: number, beta: number) => beta + Math.PI - Math.PI / nB + ((beta - a) * nA) / nB

const shapeOf = (p: V2[]) => new THREE.Shape(p.map(q => new THREE.Vector2(q[0], q[1])))
const ringPath = (r: number, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, TAU, true)

/** Merge anything into one plain position + normal geometry. */
export function merge(list: THREE.BufferGeometry[]) {
  const g = list.map(x => { const o = x.index ? x.toNonIndexed() : x; for (const k of Object.keys(o.attributes)) if (k !== 'position' && k !== 'normal') o.deleteAttribute(k); return o })
  return mergeGeometries(g, false)!
}
export function plate(outline: V2[], z0: number, z1: number, holes: [number, number, number][] = [], ...cuts: (V2[] | undefined)[]) {
  const s = shapeOf(outline)
  holes.forEach(([x, y, r]) => s.holes.push(ringPath(r, x, y)))
  for (const c of cuts) if (c) s.holes.push(new THREE.Path([...c].reverse().map(q => new THREE.Vector2(q[0], q[1]))))
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.abs(z1 - z0), bevelEnabled: false, curveSegments: 20 })
  g.translate(0, 0, Math.min(z0, z1)); return toCreasedNormals(g, 0.5)
}
export const circle = (r: number, x = 0, y = 0, n = 56): V2[] => Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * TAU) / n), y + r * Math.sin((i * TAU) / n)])
/** Flat ring or disc from z0 to z1. */
export const ring = (ro: number, ri: number, z0: number, z1: number, n = 56) => plate(circle(ro, 0, 0, n), z0, z1, ri > 0 ? [[0, 0, ri]] : [])
/** Solid of revolution about z from [z, radius] pairs. */
export function turned(p: V2[], seg = 40) {
  const g = new THREE.LatheGeometry(p.map(([z, r]) => new THREE.Vector2(Math.max(r, 1e-5), z)), seg)
  g.rotateX(Math.PI / 2); return toCreasedNormals(g, 0.5)
}

export interface GearOpts { bore: number; helix?: number; solid?: boolean }
export function gear(n: number, r: number, w: number, { bore, helix = 0, solid }: GearOpts) {
  const root = r - (2.4 * r) / n, webbed = !solid && root - bore > 0.014
  const s = shapeOf(gearOutline(n, r))
  s.holes.push(ringPath(webbed ? root - 0.005 : bore))
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, steps: helix ? 3 : 1, curveSegments: 28 })
  g.translate(0, 0, -w / 2)
  if (helix) { // the same twist on the pitch surface for both gears, opposite hands
    const p = g.attributes.position, t = Math.tan(helix) / r
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), a = p.getZ(i) * t, c = Math.cos(a), q = Math.sin(a)
      p.setXY(i, x * c - y * q, x * q + y * c)
    }
  }
  const parts: THREE.BufferGeometry[] = [toCreasedNormals(g, 0.4)]
  if (webbed) {
    const ro = root - 0.004, hub = bore + 0.006, mid = (ro + hub) / 2, hr = Math.min(0.007, (ro - hub) * 0.33)
    const holes: [number, number, number][] = [[0, 0, bore]]
    for (let i = 0; i < 6; i++) holes.push([mid * Math.cos((i * TAU) / 6), mid * Math.sin((i * TAU) / 6), hr])
    parts.push(plate(circle(ro), -w * 0.2, w * 0.2, holes), ring(hub, bore, -w / 2, w / 2))
  }
  return merge(parts)
}
/** Straight bevel gear, big end at z = 0, small end at z = w. */
export function bevel(n: number, r: number, w: number, scale: number, bore: number) {
  const s = shapeOf(gearOutline(n, r)); s.holes.push(ringPath(bore))
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 20 }), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), q = Math.hypot(x, y), k = q < bore * 1.05 ? 1 : 1 + (scale - 1) * (p.getZ(i) / w)
    p.setXY(i, x * k, y * k)
  }
  return toCreasedNormals(g, 0.4)
}

/** Convex outline wrapped round a set of circles [x, y, r]. */
export function hull(cs: [number, number, number][]): V2[] {
  const pts = cs.flatMap(([x, y, r]) => circle(r, x, y, 64)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cross = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (p: V2[]) => { const h: V2[] = []; for (const q of p) { while (h.length > 1 && cross(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q) } h.pop(); return h }
  return [...half(pts), ...half([...pts].reverse())]
}
/** Points and outward normals spaced evenly along an outline: [x, y, nx, ny]. */
export function along(p: V2[], count: number): [number, number, number, number][] {
  const len = p.map((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(b[0] - a[0], b[1] - a[1]) }), total = len.reduce((a, b) => a + b, 0)
  const out: [number, number, number, number][] = []; let i = 0, s = 0
  for (let k = 0; k < count; k++) {
    const t = (k * total) / count
    while (s + len[i] < t) s += len[i++]
    const a = p[i], b = p[(i + 1) % p.length], u = (t - s) / len[i], dx = (b[0] - a[0]) / len[i], dy = (b[1] - a[1]) / len[i]
    out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, dy, -dx])
  }
  return out
}
/** Move every point of an outline outwards by d. */
export function grow(p: V2[], d: number): V2[] {
  const turn = Math.sign(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0))
  return p.map((q, i) => { const a = p.at(i - 1)!, b = p[(i + 1) % p.length], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [q[0] + (turn * d * y) / l, q[1] - (turn * d * x) / l] })
}
/** Where a ray from inside an outline leaves it. */
export function exit(p: V2[], x: number, y: number, dx: number, dy: number) {
  let far = 0
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length], ex = b[0] - a[0], ey = b[1] - a[1], k = dx * ey - dy * ex; if (Math.abs(k) < 1e-12) return
    const t = ((a[0] - x) * ey - (a[1] - y) * ex) / k, u = ((a[0] - x) * dy - (a[1] - y) * dx) / k
    if (t > 0 && u >= 0 && u <= 1) far = Math.max(far, t)
  })
  return far
}
/** Part of a solid of revolution about z, from a closed [z, radius] profile, with flat faces where it is cut. */
export function sector(p: V2[], from = 0, len = Math.PI * 2, seg = 40) {
  const area = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0), q = area > 0 ? [...p].reverse() : p
  const g = new THREE.LatheGeometry([...q, q[0]].map(([z, r]) => new THREE.Vector2(Math.max(r, 1e-5), z)), seg, from + Math.PI / 2, len); g.rotateX(Math.PI / 2)
  const out = [toCreasedNormals(g, 0.5)]
  if (len < TAU - 1e-6) for (const [a, dir] of [[from, 1], [from + len, -1]]) {
    const f = new THREE.ShapeGeometry(shapeOf(p.map(([z, r]): V2 => [r, z]))).toNonIndexed(), v = f.attributes.position, n = f.attributes.normal, c = Math.cos(a), s = Math.sin(a)
    for (let i = 0; i < v.count; i++) { const r = v.getX(i), z = v.getY(i); v.setXYZ(i, r * c, r * s, z); n.setXYZ(i, dir * s, -dir * c, 0) }
    // the flat shape faces -tangent once stood up; turn it over for the far end
    if (dir < 0) for (let i = 0; i < v.count; i += 3) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i); v.setXYZ(i, v.getX(i + 1), v.getY(i + 1), v.getZ(i + 1)); v.setXYZ(i + 1, x, y, z) }
    out.push(f)
  }
  return merge(out)
}
/** Dog teeth or a synchro ring's teeth: a spur ring whose teeth come to a point at the +z end. */
export function dogs(n: number, r: number, bore: number, w: number, cuts: V2[][] = []) {
  const s = shapeOf(gearOutline(n, r)); s.holes.push(ringPath(bore)); for (const c of cuts) s.holes.push(new THREE.Path(c.map(q => new THREE.Vector2(...q))))
  const g = new THREE.ExtrudeGeometry(s, { depth: w, steps: 1, bevelEnabled: false, curveSegments: 24 }), p = g.attributes.position, root = r - (2.4 * r) / n + 1e-5
  for (let i = 0; i < p.count; i++) {
    const z = p.getZ(i); if (z < w * 0.9) continue
    const x = p.getX(i), y = p.getY(i), q = Math.hypot(x, y); if (q < root) continue
    const a = Math.atan2(y, x), c = Math.round((a * n) / TAU) * (TAU / n), b = c + (a - c) * 0.12; p.setXY(i, q * Math.cos(b), q * Math.sin(b))
  }
  return toCreasedNormals(g, 0.4)
}
/** Round bar between two points. */
export function bar(a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, r: number, r2 = r, seg = 18) {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), g = new THREE.CylinderGeometry(r2, r, d.length(), seg)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize())); const m = A.addScaledVector(d, 0.5); return g.translate(m.x, m.y, m.z)
}
class Helix extends THREE.Curve<THREE.Vector3> {
  constructor(private r: number, private l: number, private n: number) { super() }
  getPoint(t: number, o = new THREE.Vector3()) { const a = t * this.n * TAU; return o.set(this.r * Math.cos(a), (t - 0.5) * this.l, this.r * Math.sin(a)) }
}
/** Coil spring along y, centred on the origin. */
export const coil = (r: number, wire: number, length: number, turns: number) => new THREE.TubeGeometry(new Helix(r, length, turns), Math.round(turns * 12), wire, 4)
/** Bent pipe through points. */
export const pipe = (p: THREE.Vector3Tuple[], r: number, seg = 32) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q))), seg, r, 10)

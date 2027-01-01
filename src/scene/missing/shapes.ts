/** Small tools for moulded casings and ducts. Metres. */
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ext, type V2, type V3 } from '../../geo/mech'
type G = THREE.BufferGeometry
export type { V2, V3 }

/** Outline with its corners rounded to radius r, or to the radius given as a third number. */
export function round(p: (V2 | V3)[], r: number, n = 5): V2[] {
  return p.flatMap((c, i): V2[] => {
    const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], u = [a[0] - c[0], a[1] - c[1]], v = [b[0] - c[0], b[1] - c[1]], lu = Math.hypot(u[0], u[1]), lv = Math.hypot(v[0], v[1])
    const d = Math.min(c[2] ?? r, lu * 0.48, lv * 0.48); if (d < 1e-5) return [[c[0], c[1]]]
    const s: V2 = [c[0] + (u[0] / lu) * d, c[1] + (u[1] / lu) * d], e: V2 = [c[0] + (v[0] / lv) * d, c[1] + (v[1] / lv) * d]
    return Array.from({ length: n + 1 }, (_, k): V2 => { const t = k / n, q = 1 - t; return [q * q * s[0] + 2 * q * t * c[0] + t * t * e[0], q * q * s[1] + 2 * q * t * c[1] + t * t * e[1]] })
  })
}
const shape = (p: V2[], holes: V2[][] = []) => { const s = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); s.holes.push(...holes.map(h => new THREE.Path(h.map(q => new THREE.Vector2(...q))))); return s }
/** Outline in side view (x forward, y up), z0 to z1 across the car, edges broken by `bevel`. */
export const side = (p: V2[], z0: number, z1: number, bevel = 0.004, holes: V2[][] = []): G => ext(shape(p, holes), z0, z1, bevel)
/** Outline in plan (x forward, z right), from y0 up to y1. */
export const plan = (p: V2[], y0: number, y1: number, bevel = 0.004, holes: V2[][] = []): G => ext(shape(p.map(([x, z]): V2 => [x, -z]), holes.map(h => h.map(([x, z]): V2 => [x, -z]))), y0, y1, bevel).rotateX(-Math.PI / 2)
/** Outline seen from behind (z right, y up), from x0 forward to x1. */
export const back = (p: V2[], x0: number, x1: number, bevel = 0.004, holes: V2[][] = []): G => ext(shape(p.map(([z, y]): V2 => [-z, y]), holes.map(h => h.map(([z, y]): V2 => [-z, y]))), x0, x1, bevel).rotateY(Math.PI / 2)
export const rect = (a0: number, b0: number, a1: number, b1: number): V2[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]
export const disc = (a: number, b: number, r: number, n = 28): V2[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * Math.PI; return [a + r * Math.cos(t), b + r * Math.sin(t)] })
/** Outline grown (d > 0) or shrunk about its own edges; for convex, anticlockwise or clockwise shapes. */
export function grow(p: V2[], d: number): V2[] {
  const A = p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1] }, 0), k = Math.sign(A)
  const N = p.map((q, i): V2 => { const n = p[(i + 1) % p.length], l = Math.hypot(n[0] - q[0], n[1] - q[1]) || 1; return [(k * (n[1] - q[1])) / l, (-k * (n[0] - q[0])) / l] })
  return p.map((q, i): V2 => { const a = N[(i + p.length - 1) % p.length], b = N[i], c = 1 + a[0] * b[0] + a[1] * b[1]; return [q[0] + (d * (a[0] + b[0])) / Math.max(0.6, c), q[1] + (d * (a[1] + b[1])) / Math.max(0.6, c)] })
}

/** One section of a duct: middle, half sizes along `u` and along the direction square to both `u` and the run. */
export interface Station { p: V3; u: V3; w: number; h: number; /** 2 round, 8 nearly square */ sq?: number }
/** Moulded duct through its sections, open at both ends unless capped. */
export function duct(st: Station[], per = 6, around = 24, cap: [boolean, boolean] = [false, false]): G {
  const P = new THREE.CatmullRomCurve3(st.map(s => new THREE.Vector3(...s.p)), false, 'centripetal'), n = (st.length - 1) * per, pos: number[] = [], ix: number[] = [], u = new THREE.Vector3(), v = new THREE.Vector3(), t = new THREE.Vector3(), c = new THREE.Vector3()
  for (let i = 0; i <= n; i++) {
    const f = i / per, k = Math.min(st.length - 2, Math.floor(f)), e = f - k, q = e * e * (3 - 2 * e), a = st[k], b = st[k + 1], mix = (x: number, y: number) => x + (y - x) * q, sq = mix(a.sq ?? 5, b.sq ?? 5)
    P.getPoint(f / (st.length - 1), c); P.getTangent(f / (st.length - 1), t)
    u.set(mix(a.u[0], b.u[0]), mix(a.u[1], b.u[1]), mix(a.u[2], b.u[2])).addScaledVector(t, -u.dot(t)).normalize(); v.crossVectors(t, u).normalize()
    const w = mix(a.w, b.w), h = mix(a.h, b.h)
    for (let j = 0; j < around; j++) { const g = (j / around) * 2 * Math.PI + Math.PI / around, C = Math.cos(g), S = Math.sin(g), x = Math.sign(C) * Math.abs(C) ** (2 / sq) * w, y = Math.sign(S) * Math.abs(S) ** (2 / sq) * h; pos.push(c.x + u.x * x + v.x * y, c.y + u.y * x + v.y * y, c.z + u.z * x + v.z * y) }
    if (i) for (let j = 0; j < around; j++) { const A = (i - 1) * around + j, B = (i - 1) * around + ((j + 1) % around); ix.push(A, B, A + around, B, B + around, A + around) }
  }
  ;[0, n].forEach((r, q) => { if (cap[q]) for (let j = 1; j < around - 1; j++) q ? ix.push(r * around, r * around + j, r * around + j + 1) : ix.push(0, j + 1, j) })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Drops what a plain casing does not need, welds, and leaves an indexed geometry. */
export function done(list: G[]): G {
  const parts = list.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); return n })
  const N = parts.reduce((a, g) => a + g.attributes.position.count, 0), p = new Float32Array(N * 3), q = new Float32Array(N * 3); let o = 0
  for (const g of parts) { p.set(g.attributes.position.array, o); q.set(g.attributes.normal.array, o); o += g.attributes.position.count * 3 }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(p, 3)); m.setAttribute('normal', new THREE.BufferAttribute(q, 3)); const w = mergeVertices(m, 1e-5); w.computeBoundingSphere(); w.computeBoundingBox(); return w
}
/** Hexagon-headed bolt standing on `at`, pointing out along `n`. */
export function bolt(at: V3, n: V3, r = 0.005, h = 0.005, flange = 1.6): G[] {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...n).normalize())
  return [new THREE.CylinderGeometry(r * flange, r * flange, 0.0014, 20).translate(0, 0.0007, 0), new THREE.CylinderGeometry(r, r, h, 6).translate(0, 0.0014 + h / 2, 0)].map(g => g.applyQuaternion(q).translate(...at))
}

/** Block with rounded edges, cheaper than the one in geo/mech: these parts are small and many. */
export function rbox(w: number, h: number, d: number, r: number, [x, y, z]: V3 = [0, 0, 0]): G {
  return ext(shape(round(rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2), r, 2)), z - d / 2, z + d / 2, Math.min(r * 0.35, d * 0.2))
}

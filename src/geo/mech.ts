/** Small helpers for building mechanical parts. Everything here is in millimetres until `fin` merges and scales it. */
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export type V2 = [number, number]
export type V3 = [number, number, number]
type G = THREE.BufferGeometry

export const move = (g: G, x = 0, y = 0, z = 0) => g.translate(x, y, z)
/** Cylinder along an axis, centred on `at`. */
export function cyl(r: number, h: number, axis: 'x' | 'y' | 'z' = 'z', at: V3 = [0, 0, 0], r2 = r, seg = 32): G {
  const g = new THREE.CylinderGeometry(r2, r, h, seg)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  return g.translate(...at)
}
/** Cylinder between two points. */
export function bar(a: V3, b: V3, r: number, r2 = r, seg = 20): G {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), h = d.length()
  const g = new THREE.CylinderGeometry(r2, r, h, seg); g.translate(0, h / 2, 0)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()))
  return g.translate(...a)
}
export const box = (w: number, h: number, d: number, at: V3 = [0, 0, 0]): G => new THREE.BoxGeometry(w, h, d).translate(...at)
export function rbox(w: number, h: number, d: number, r: number, at: V3 = [0, 0, 0]): G {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, q = r * 0.35
  const X = x + r - q, Y = y + r - q
  s.moveTo(-X + r, -Y); s.lineTo(X - r, -Y); s.quadraticCurveTo(X, -Y, X, -Y + r); s.lineTo(X, Y - r); s.quadraticCurveTo(X, Y, X - r, Y)
  s.lineTo(-X + r, Y); s.quadraticCurveTo(-X, Y, -X, Y - r); s.lineTo(-X, -Y + r); s.quadraticCurveTo(-X, -Y, -X + r, -Y)
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * q, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: 3, curveSegments: 8 }).translate(at[0], at[1], at[2] - d / 2 + q)
}
export const tube = (pts: V3[], r: number, seg = 48, rad = 18): G => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), seg, r, rad)
export const lathe = (pts: V2[], axis: 'y' | 'z' | 'x' = 'y', at: V3 = [0, 0, 0], seg = 48): G => {
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg)
  if (axis === 'z') g.rotateX(Math.PI / 2)
  if (axis === 'x') g.rotateZ(-Math.PI / 2)
  return g.translate(...at)
}
export const poly = (p: V2[], holes: THREE.Path[] = []) => { const s = new THREE.Shape(p.map(q => new THREE.Vector2(...q))); s.holes.push(...holes); return s }
export const circle = (x: number, y: number, r: number) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p }
export const hole = (p: V2[]) => new THREE.Path(p.map(q => new THREE.Vector2(...q)))
/** Extrude an (x, y) outline along z. */
export function ext(s: THREE.Shape, z0: number, z1: number, bevel = 0): G {
  // rounded edges get smooth normals, corners sharper than about 30 degrees stay crisp
  return toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * bevel, curveSegments: 40, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 2 }), 0.52).translate(0, 0, z0 + bevel)
}
/** Extrude a plan-view (x, z) outline along y. */
export function extY(s: THREE.Shape, y0: number, y1: number): G {
  return toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: y1 - y0, curveSegments: 40, bevelEnabled: false }), 0.52).rotateX(Math.PI / 2).translate(0, y1, 0)
}
/** Merge and convert to metres. */
export function fin(list: G[]): G {
  const parts = list.map(g => { const n = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.morphAttributes = {}; return n })
  const m = mergeGeometries(parts)!; m.scale(0.001, 0.001, 0.001); m.computeBoundingSphere(); return m
}

export interface Wheel { x: number; y: number; r: number; /** 1 = wraps clockwise, -1 = runs on the back */ s: 1 | -1 }
/** Closed belt or chain path running clockwise (seen from +z). `at(s)` returns [x, y, heading]. */
export function loop(w: Wheel[]) {
  const n = w.length, seg: { a: V2; b: V2; len: number; ang: number }[] = []
  for (let i = 0; i < n; i++) {
    const p = w[i], q = w[(i + 1) % n], dx = q.x - p.x, dy = q.y - p.y
    const na = Math.atan2(dy, dx) + Math.acos((p.s * p.r - q.s * q.r) / Math.hypot(dx, dy)), nx = Math.cos(na), ny = Math.sin(na)
    const a: V2 = [p.x + p.s * p.r * nx, p.y + p.s * p.r * ny], b: V2 = [q.x + q.s * q.r * nx, q.y + q.s * q.r * ny]
    seg.push({ a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) })
  }
  // arc on wheel i runs from the end of span i-1 to the start of span i
  const items: { len: number; f: (t: number) => V3 }[] = [], arcStart: number[] = []; let total = 0
  for (let i = 0; i < n; i++) {
    const p = w[i], s0 = seg[(i + n - 1) % n], s1 = seg[i]
    let turn = s0.ang - s1.ang; const T = Math.PI * 2
    turn = p.s > 0 ? ((turn % T) + T) % T : -(((-turn % T) + T) % T)
    const a0 = Math.atan2(s0.b[1] - p.y, s0.b[0] - p.x), al = Math.abs(turn) * p.r
    arcStart.push(total)
    items.push({ len: al, f: t => { const a = a0 - (turn * t) ; return [p.x + p.r * Math.cos(a), p.y + p.r * Math.sin(a), s0.ang - turn * t] } })
    items.push({ len: s1.len, f: t => [s1.a[0] + (s1.b[0] - s1.a[0]) * t, s1.a[1] + (s1.b[1] - s1.a[1]) * t, s1.ang] })
    total += al + s1.len
  }
  const at = (s: number): V3 => { s = ((s % total) + total) % total; for (const it of items) { if (s <= it.len) return it.f(it.len ? s / it.len : 0); s -= it.len } return items[0].f(0) }
  return { total, at, arcStart, arcAngle: (i: number) => { const p = w[i], e = seg[(i + n - 1) % n].b; return Math.atan2(e[1] - p.y, e[0] - p.x) } }
}
export function sprocket(teeth: number, r: number, w: number, bore: number, holes = 0): G {
  const p: V2[] = [], step = (Math.PI * 2) / teeth
  // gap centred on angle 0 so chain rollers seat there
  for (let i = 0; i < teeth; i++) for (const [f, rr] of [[-0.22, r - 2.1], [0, r - 2.6], [0.22, r - 2.1], [0.4, r + 1.6], [0.6, r + 1.6]]) p.push([rr * Math.cos((i + f) * step), rr * Math.sin((i + f) * step)])
  const h = [circle(0, 0, bore)]
  for (let i = 0; i < holes; i++) h.push(circle(r * 0.58 * Math.cos((i / holes) * 6.2832), r * 0.58 * Math.sin((i / holes) * 6.2832), r * 0.17))
  return ext(poly(p, h), -w / 2, w / 2)
}
type Dir = 'x' | '-x' | 'y' | '-y' | 'z' | '-z'
/** Turn a part modelled along +y so that it points along `d`. */
export function aim(g: G, d: Dir | V3): G {
  const v = typeof d === 'string' ? new THREE.Vector3(...(({ x: [1, 0, 0], '-x': [-1, 0, 0], y: [0, 1, 0], '-y': [0, -1, 0], z: [0, 0, 1], '-z': [0, 0, -1] } as Record<Dir, V3>)[d])) : new THREE.Vector3(...d).normalize()
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v))
}
/** Flanged hex bolt head sitting on a face at `at`. `m` is the thread size. */
export function bolt(at: V3, d: Dir | V3, m = 6): G[] {
  return [aim(lathe([[0.01, 0], [m * 1.12, 0], [m * 1.12, m * 0.16], [m * 0.8, m * 0.36], [0.01, m * 0.36]], 'y', [0, 0, 0], 18), d).translate(...at), aim(cyl(m * 0.78, m * 0.75, 'y', [0, m * 0.7, 0], m * 0.74, 6), d).translate(...at)]
}
/** Stud with a flanged nut. */
export const stud = (at: V3, d: Dir | V3, m = 6): G[] => [...bolt(at, d, m), aim(cyl(m * 0.48, m * 1.1, 'y', [0, m * 1.5, 0], m * 0.42, 12), d).translate(...at)]
const crv = (pts: V3[]) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal')
/** Split convoluted conduit, as used on the engine loom. */
export function conduit(pts: V3[], r: number, pitch = 3.2): G {
  const c = crv(pts), n = Math.ceil(c.getLength() / (pitch / 2)), g = new THREE.TubeGeometry(c, n, r, 10), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3()
  for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const k = i % 2 ? 0.8 : 1; for (let j = 0; j <= 10; j++) { const a = i * 11 + j; v.fromBufferAttribute(p, a).sub(q).multiplyScalar(k).add(q); p.setXYZ(a, v.x, v.y, v.z) } }
  g.computeVertexNormals(); return g
}
/** Tube whose radius changes along its length: `r(t)` for t from 0 to 1. */
export function vtube(pts: V3[], r: (t: number) => number, seg = 60, rad = 22): G {
  const c = crv(pts), g = new THREE.TubeGeometry(c, seg, 1, rad), p = g.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, q); const k = r(i / seg); for (let j = 0; j <= rad; j++) { const a = i * (rad + 1) + j; v.fromBufferAttribute(p, a).sub(q).multiplyScalar(k).add(q); p.setXYZ(a, v.x, v.y, v.z) } }
  g.computeVertexNormals(); return g
}
/** Strip that follows an (x, y) curve between two arc fractions, extruded along z. */
export function ribbon(pts: V3[], t0: number, t1: number, z0: number, z1: number, th = 4): G {
  const c = crv(pts.map(([x, y]): V3 => [x, y, 0])), a: V2[] = [], b: V2[] = []
  for (let i = 0; i <= 24; i++) { const t = t0 + ((t1 - t0) * i) / 24, p = c.getPointAt(t), d = c.getTangentAt(t); a.push([p.x - d.y * th / 2, p.y + d.x * th / 2]); b.unshift([p.x + d.y * th / 2, p.y - d.x * th / 2]) }
  return ext(poly([...a, ...b]), z0, z1)
}
/** Cast rib: a rectangular strip from a to b, `w` wide and `h` high along `out`, its base on the line a-b. */
export function strut(a: V3, b: V3, w: number, h: number, out: V3): G {
  const A = new THREE.Vector3(...a), y = new THREE.Vector3(...b).sub(A), l = y.length(); y.normalize()
  const x = new THREE.Vector3(...out); x.addScaledVector(y, -x.dot(y)).normalize(); const z = new THREE.Vector3().crossVectors(x, y)
  return new THREE.BoxGeometry(h, l, w).translate(h / 2, l / 2, 0).applyMatrix4(new THREE.Matrix4().makeBasis(x, y, z).setPosition(A))
}
/** Closed skin through a row of outlines with equal point counts, capped at both ends. */
export function loft(rows: { z: number; p: V2[] }[]): G {
  const n = rows[0].p.length, p: number[] = [], ix: number[] = []
  rows.forEach(({ z, p: q }) => q.forEach(([x, y]) => p.push(x, y, z)))
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); ix.push(a, a + n, b, b, a + n, b + n) }
  for (const [i, f] of [[0, false], [rows.length - 1, true]] as const) for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(rows[i].p.map(q => new THREE.Vector2(...q)), [])) ix.push(i * n + a, i * n + (f ? b : c), i * n + (f ? c : b))
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix)
  // the outline may run either way round; make the skin face outwards
  const v = new THREE.Vector3(), w = new THREE.Vector3(), u = new THREE.Vector3(), at = g.attributes.position as THREE.BufferAttribute; let vol = 0
  for (let i = 0; i < ix.length; i += 3) { v.fromBufferAttribute(at, ix[i]); w.fromBufferAttribute(at, ix[i + 1]); u.fromBufferAttribute(at, ix[i + 2]); vol += v.dot(w.cross(u)) }
  if (vol < 0) { for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]]; g.setIndex(ix) }
  return toCreasedNormals(g, 0.6)
}
/** Spring band clamp round a hose at arc fraction t. */
export function clamp(pts: V3[], t: number, r: number): G[] {
  const c = crv(pts), p = c.getPointAt(t), d = c.getTangentAt(t), dir: V3 = [d.x, d.y, d.z]
  return [aim(lathe([[r + 0.1, -5], [r + 1.4, -5], [r + 1.4, 5], [r + 0.1, 5], [r + 0.1, -5]], 'y', [0, 0, 0], 26), dir).translate(p.x, p.y, p.z), ...[-3.2, 3.2].map(o => aim(box(3, 5, 7, [o, 0, r + 4]), dir).translate(p.x, p.y, p.z))]
}

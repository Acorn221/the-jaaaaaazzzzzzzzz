import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { normalAt, type Mesh } from '../../geo/body'

export type V3 = [number, number, number]
export type P2 = [number, number]
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const merge = (g: THREE.BufferGeometry[]) => mergeGeometries(g.map(q => { const c = q.index ? q.toNonIndexed() : q; for (const k of Object.keys(c.attributes)) if (!['position', 'normal', 'uv'].includes(k)) c.deleteAttribute(k); return c }))!

export function shape(pts: P2[], holes: P2[][] = []) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))
  for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))))
  return s
}
/** Flat plate with softened edges, lying in xy with its back at z = 0. */
export const plate = (s: THREE.Shape, depth: number, bevel = 0.001, seg = 2) => new THREE.ExtrudeGeometry(s, { depth: Math.max(1e-5, depth - 2 * bevel), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: 10 }).translate(0, 0, bevel)
export function rrect(w: number, h: number, r: number) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2; r = Math.min(r, x, y)
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0, false); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2, false)
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI, false); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5, false)
  return s
}
/** Rounded box centred on the origin. */
export const rbox = (w: number, h: number, d: number, r: number) => plate(rrect(w, h, Math.min(r * 2, w / 2, h / 2)), d, r, 3).translate(0, 0, -d / 2)

/** Solid of revolution about +z described by (radius, z) pairs. */
export const turn = (pts: P2[], seg = 48) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg).rotateX(Math.PI / 2)

/** Join rings of points (all the same length) into a closed skin. */
export function loft(rings: V3[][], closed = true) {
  const n = rings[0].length, pos: number[] = [], idx: number[] = []
  for (const r of rings) for (const p of r) pos.push(...p)
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < (closed ? n : n - 1); j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; idx.push(a, b, d, a, d, c)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
export const meshOf = (g: THREE.BufferGeometry): Mesh => ({ p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: g.index ? [...g.index.array] : Array.from({ length: g.attributes.position.count }, (_, i) => i) })

/** Strip with a trapezium section that follows points on a surface. Heights are along the surface normals. */
export function strip(pts: V3[], normals: V3[], w: (t: number) => number, h0: (t: number) => number, h1: (t: number) => number, top = 0.6) {
  const a = new THREE.Vector3(), t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3(), N = pts.length
  const rings = pts.map((p, i) => {
    const u = i / (N - 1); t.set(...pts[Math.min(N - 1, i + 1)]).sub(a.set(...pts[Math.max(0, i - 1)])).normalize(); n.set(...normals[i]); b.crossVectors(t, n).normalize()
    const at = (s: number, h: number): V3 => [p[0] + b.x * s + n.x * h, p[1] + b.y * s + n.y * h, p[2] + b.z * s + n.z * h], W = w(u) / 2
    return [at(-W, h0(u)), at(W, h0(u)), at(W * top, h1(u)), at(-W * top, h1(u))]
  })
  const g = loft(rings).toNonIndexed(); g.computeVertexNormals(); return g
}
export const normals = (pts: V3[]) => pts.map(p => normalAt(...p))

/** The same mesh with the plain skin's normals, so edges folded from pressed areas stay straight. */
export const unpressed = (m: Mesh): Mesh => { const n: number[] = []; for (let k = 0; k < m.p.length; k += 3) n.push(...normalAt(m.p[k], m.p[k + 1], m.p[k + 2])); return { p: m.p, n, i: m.i } }

/** Turns +z of an object onto a direction, keeping its y axis as upright as it can be. */
export function facing(d: V3) {
  const m = new THREE.Matrix4().lookAt(new THREE.Vector3(...d), new THREE.Vector3(), new THREE.Vector3(0, 1, 0))
  return new THREE.Quaternion().setFromRotationMatrix(m)
}

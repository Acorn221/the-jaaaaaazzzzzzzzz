/** Extra shapes for the bolt-on parts. Millimetres, like geo/mech. */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { circle, cyl, ext, fin as merge, lathe, poly, type V2, type V3 } from '../../../geo/mech'
type G = THREE.BufferGeometry
/** Merge to metres like geo/mech, and note how many corners each piece has, so the cutaway can tell which pieces the cut crosses. */
export function fin(list: G[]): G { const runs = list.map(g => g.index?.count ?? g.attributes.position.count), g = merge(list); g.userData.runs = runs; return g }
/** Like `ext`, with circles drawn in fewer steps, for small brackets and lugs. */
export const lug = (s: THREE.Shape, z0: number, z1: number, bevel = 0): G => toCreasedNormals(new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * bevel, curveSegments: 14, bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: 1 }), 0.52).translate(0, 0, z0 + bevel)
/** Turned hollow part: outer and inner profiles, both as [radius, position] going up the axis. */
export const tub = (outer: V2[], inner: V2[], axis: 'x' | 'y' | 'z' = 'z', seg = 48): G => lathe([...outer, ...[...inner].reverse(), outer[0]], axis, [0, 0, 0], seg)
/** Solid turned part. */
export const turn = (p: V2[], axis: 'x' | 'y' | 'z' = 'z', seg = 40): G => lathe([[0.01, p[0][1]], ...p, [0.01, p[p.length - 1][1]]], axis, [0, 0, 0], seg)
/** Block bent round the z axis: radii r0..r1, centred on angle a, half width going from h0 (at z0) to h1 (at z1). */
export function wedge(r0: number, r1: number, a: number, h0: number, h1: number, z0: number, z1: number, n = 4): G {
  const g = new THREE.BoxGeometry(2, 1, 1, n, 1, 1), p = g.attributes.position, f = z1 < z0 ? -1 : 1
  for (let i = 0; i < p.count; i++) {
    const v = p.getY(i) + 0.5, r = r0 + (r1 - r0) * (p.getZ(i) + 0.5), t = a + f * p.getX(i) * (h0 + (h1 - h0) * v)
    p.setXYZ(i, r * Math.cos(t), r * Math.sin(t), z0 + (z1 - z0) * v)
  }
  g.computeVertexNormals(); return g
}
export const around = <T,>(n: number, f: (a: number, i: number) => T, a0 = 0): T[] => Array.from({ length: n }, (_, i) => f(a0 + (i / n) * Math.PI * 2, i))
/** Outline round two circles, for lugs and links. */
export function link(ax: number, ay: number, ar: number, bx: number, by: number, br: number, holes: [number, number, number][] = []): THREE.Shape {
  const d = Math.hypot(bx - ax, by - ay), t = Math.atan2(by - ay, bx - ax), k = Math.acos((ar - br) / d), p: V2[] = [], n = 14
  for (let i = 0; i <= n; i++) { const a = t + k + ((Math.PI * 2 - 2 * k) * i) / n; p.push([ax + ar * Math.cos(a), ay + ar * Math.sin(a)]) }
  for (let i = 0; i <= n; i++) { const a = t - k + (2 * k * i) / n; p.push([bx + br * Math.cos(a), by + br * Math.sin(a)]) }
  return poly(p, holes.map(h => circle(...h)))
}
class Coil extends THREE.Curve<THREE.Vector3> {
  constructor(public r: number, public h: number, public n: number) { super() }
  getPoint(t: number, o = new THREE.Vector3()) { const a = t * this.n * Math.PI * 2; return o.set(this.r * Math.cos(a), t * this.h, this.r * Math.sin(a)) }
}
/** Coil spring standing on the origin along y. */
export const spring = (r: number, h: number, turns: number, wire: number, step = 14, rad = 6): G => new THREE.TubeGeometry(new Coil(r, h, turns), Math.ceil(turns * step), wire, rad)
/** Threaded rod between y0 and y1, drawn as ridges. */
export function thread(r: number, y0: number, y1: number, pitch: number, seg = 20): G {
  const p: V2[] = [[0.01, y0]]; for (let y = y0; y + pitch <= y1 + 1e-6; y += pitch) p.push([r * 0.88, y], [r, y + pitch / 2]); p.push([r * 0.88, y1], [0.01, y1]); return lathe(p, 'y', [0, 0, 0], seg)
}
export const hex = (af: number, h: number, at: V3, axis: 'x' | 'y' | 'z' = 'z'): G => cyl(af / Math.sqrt(3), h, axis, at, af / Math.sqrt(3), 6)
/** Ball bearing: two rings and the balls. */
export const bearing = (ri: number, ro: number, z0: number, z1: number): G[] => {
  const t = (ro - ri) * 0.28, m = (ri + ro) / 2, b = (ro - ri) * 0.3, n = Math.floor((m * 6.283) / (b * 2.5))
  return [tub([[ro, z0], [ro, z1]], [[ro - t, z0], [ro - t, z1]]), tub([[ri + t, z0], [ri + t, z1]], [[ri, z0], [ri, z1]]), ...around(n, a => new THREE.SphereGeometry(b, 8, 6).translate(m * Math.cos(a), m * Math.sin(a), (z0 + z1) / 2))]
}
/** Scroll compressor wrap: the wall between two involutes of the same base circle. */
export function scroll(base: number, wall: number, from: number, to: number, z0: number, z1: number): G {
  const h = wall / (2 * base), n = 90, a: V2[] = [], b: V2[] = [], pt = (p: number, s: number): V2 => [base * (Math.cos(p) + (p + s * h) * Math.sin(p)), base * (Math.sin(p) - (p + s * h) * Math.cos(p))]
  for (let i = 0; i <= n; i++) { const p = from + ((to - from) * i) / n; a.push(pt(p, 1)); b.push(pt(p, -1)) }
  return ext(poly([...a, ...b.reverse()]), z0, z1)
}
/** A curve read at even steps of bending instead of even steps of length, so tight bends get the segments. */
class Even extends THREE.Curve<THREE.Vector3> {
  private at: number[] = []
  readonly steps: number
  constructor(private c: THREE.Curve<THREE.Vector3>, deg: number, long: number) {
    super(); const N = 600, L = c.getLength() * 1, cost = [0], a = c.getTangentAt(0), b = new THREE.Vector3()
    for (let i = 1; i <= N; i++) { c.getTangentAt(i / N, b); cost.push(cost[i - 1] + (a.angleTo(b) * 180) / Math.PI / deg + L / N / long); a.copy(b) }
    this.steps = Math.max(4, Math.ceil(cost[N]))
    for (let k = 0, i = 0; k <= this.steps; k++) { const w = (k / this.steps) * cost[N]; while (i < N - 1 && cost[i + 1] < w) i++; this.at.push(Math.min(1, (i + (w - cost[i]) / (cost[i + 1] - cost[i])) / N)) }
  }
  private map(t: number) { const f = Math.min(1, Math.max(0, t)) * this.steps, i = Math.min(this.steps - 1, Math.floor(f)); return this.at[i] + (this.at[i + 1] - this.at[i]) * (f - i) }
  getPoint(t: number, o = new THREE.Vector3()) { return this.c.getPointAt(this.map(t), o) }
  getPointAt(t: number, o = new THREE.Vector3()) { return this.getPoint(t, o) }
  getTangentAt(t: number, o = new THREE.Vector3()) { return this.c.getTangentAt(this.map(t), o) }
}
/** Hose or cable that turns no more than `deg` degrees per segment, and never goes further than `long` mm without one. */
export function hose(p: V3[], r: number, rad = 16, deg = 6, long = 30): G {
  const c = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'); c.arcLengthDivisions = 800
  const e = new Even(c, deg, long); return new THREE.TubeGeometry(e, e.steps, r, rad)
}

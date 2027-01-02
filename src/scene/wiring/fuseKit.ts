/** Shapes the two fuse boxes share: one blade fuse, one relay, one clear-topped fuse, one screw, and small printed numbers. Millimetres; outlines lie in x, z and stand along +y. */
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cyl, type V2, type V3 } from '../../geo/mech'
import { cellOf } from './fuseMarks'
import { FUSE, tint } from './kit'
type G = THREE.BufferGeometry
/** Body of a small fuse whose rating is not known: no colour of the standard set that is used in these boxes. */
export const NEUTRAL = '#c3c8cb'

/** Everything that ends up in one mesh each. `tray`: the box itself; `body`: what is plugged into it; `glass`: coloured see-through bodies; `clear`: windows; `fine`: seen from near by only. */
export interface Bins { tray: G[]; body: G[]; metal: G[]; glass: G[]; clear: G[]; fine: G[]; marks: G[] }
export const bins = (): Bins => ({ tray: [], body: [], metal: [], glass: [], clear: [], fine: [], marks: [] })

/** A convex outline moved inwards by `i`. */
export function inset(p: V2[], i: number): V2[] {
  const area = p.reduce((s, a, k) => { const b = p[(k + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0), q = area > 0 ? 1 : -1
  return p.map((b, k) => {
    const a = p[(k + p.length - 1) % p.length], c = p[(k + 1) % p.length], u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lv = Math.hypot(...v)
    const n = [-u[1] / lu * q, u[0] / lu * q], m = [-v[1] / lv * q, v[0] / lv * q], k2 = i / (1 + n[0] * m[0] + n[1] * m[1]); return [b[0] + (n[0] + m[0]) * k2, b[1] + (n[1] + m[1]) * k2]
  })
}
/** Rectangle with round corners. */
export function rr(w: number, d: number, r: number, seg = 2): V2[] {
  const a = w / 2 - r, b = d / 2 - r, out: V2[] = []
  for (const [x, z, t] of [[a, b, 0], [-a, b, 1], [-a, -b, 2], [a, -b, 3]]) for (let k = 0; k <= seg; k++) { const q = (t + k / seg) * Math.PI / 2; out.push([x + r * Math.cos(q), z + r * Math.sin(q)]) }
  return out
}
/** Skin over a stack of outlines with the same number of points, each with its height; closed below and above unless told otherwise. Edges sharper than `crease` stay sharp. */
export function loft(rows: [V2[], number][], lid = true, floor = false, crease = 0.62): G {
  const p: number[] = [], n = rows[0][0].length, o = rows[0][0], turn = o.reduce((s, a, k) => { const b = o[(k + 1) % n]; return s + a[0] * b[1] - b[0] * a[1] }, 0) > 0
  const tri = (a: V3, b: V3, c: V3) => p.push(...a, ...(turn ? b : c), ...(turn ? c : b)), at = (r: number, k: number): V3 => { const [q, y] = rows[r]; return [q[k % n][0], y, q[k % n][1]] }
  for (let r = 1; r < rows.length; r++) for (let k = 0; k < n; k++) { const a = at(r - 1, k), b = at(r - 1, k + 1), c = at(r, k + 1), d = at(r, k); tri(a, c, b); tri(a, d, c) }
  const cap = (r: number, up: boolean) => { for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(rows[r][0].map(q => new THREE.Vector2(...q)), [])) { const A = at(r, a), B = at(r, b), C = at(r, c), s = (B[0] - A[0]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[0] - A[0]); if (s > 0 === up) p.push(...A, ...C, ...B); else p.push(...A, ...B, ...C) } }
  if (lid) cap(rows.length - 1, true); if (floor) cap(0, false)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return toCreasedNormals(g, crease)
}
/** Rounded block: `b` is how far its top edge is taken off, in two steps. */
export const block = (w: number, d: number, y0: number, y1: number, x = 0, z = 0, r = 1, b = 0.5): G => {
  const q = (i: number) => rr(w - 2 * i, d - 2 * i, Math.max(0.05, r - i)); return loft([[q(0), y0], [q(0), y1 - b], [q(b * 0.3), y1 - b * 0.3], [q(b), y1]]).translate(x, 0, z)
}
/** Flat shape with holes, `soft` taken off its upper and lower edges. */
export function plate(outline: V2[], y0: number, y1: number, holes: V2[][] = [], soft = 0.25): G {
  const path = (p: V2[]) => p.map(q => new THREE.Vector2(q[0], -q[1])), s = new THREE.Shape(path(soft ? inset(outline, soft) : outline)); for (const h of holes) s.holes.push(new THREE.Path(path(soft ? inset(h, -soft) : h)))
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * soft, bevelEnabled: soft > 0, bevelSize: soft, bevelThickness: soft, bevelSegments: 1, curveSegments: 1 }).rotateX(-Math.PI / 2).translate(0, y0 + soft, 0)
}
/** Upright wall round a rectangle: `w`, `d` are the room inside it. */
export const wall = (w: number, d: number, t: number, y0: number, y1: number, x: number, z: number, r = 0.6): G => plate(rr(w + 2 * t, d + 2 * t, r + t * 0.5, 1), y0, y1, [rr(w, d, r, 1)], Math.min(0.22, t * 0.35)).translate(x, 0, z)
export const bar = (w: number, h: number, d: number, x: number, y: number, z: number): G => new THREE.BoxGeometry(w, h, d).translate(x, y, z)

/** A word of the small picture in fuseMarks.ts, lying flat on height `y`, `size` high; `turn` in quarter turns, seen from above and against the clock. */
export function word(l: Bins, text: string, x: number, y: number, z: number, size: number, hex = '#f2f2ec', turn = 0) {
  const [u0, v0, u1, v1] = cellOf(text), g = new THREE.PlaneGeometry(size * 2, size).toNonIndexed(), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) ? u1 : u0, uv.getY(i) ? v1 : v0)
  const c = new THREE.Color(hex), a = new Float32Array(18); for (let i = 0; i < 6; i++) c.toArray(a, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3))
  l.marks.push(g.rotateX(-Math.PI / 2).rotateY(turn * Math.PI / 2).translate(x, y + 0.12, z))
}
/** Small blade fuse, 10.9 mm wide (ISO 8820-3 mini), its top at `top`. Rating and test points on top. Without a known rating: NEUTRAL, and no number. */
export function mini(l: Bins, amps: number | null, x: number, z: number, top: number, along: 'x' | 'z') {
  const q = (i: number) => rr(10.9 - 2 * i, 3.9 - 2 * i, 1.75 - i * 0.6), put = (g: G) => (along === 'z' ? g.rotateY(Math.PI / 2) : g).translate(x, top, z)
  l.glass.push(tint(put(loft([[q(0.55), -7], [q(0.55), -3.4], [q(0), -3.1], [q(0), -0.75], [q(0.2), -0.25], [q(0.65), 0]])), amps == null ? NEUTRAL : FUSE[amps]))
  for (const s of [-1, 1]) { l.fine.push(tint(put(bar(1.5, 0.3, 0.75, s * 4.05, -0.02, 0)), '#c9cdd0')); l.metal.push(tint(put(bar(3, 7.5, 0.7, s * 3.1, -4.6, 0)), '#aeb3b6')) }
  if (amps != null) word(l, String(amps), x, top, z, 3.3, amps === 20 ? '#22211a' : '#f6f6f0', along === 'z' ? 1 : 0)
}
/** Two spring contacts at the bottom of an empty place for a blade fuse. */
export function fork(l: Bins, x: number, z: number, y: number, along: 'x' | 'z') { for (const s of [-1, 1]) for (const t of [-1, 1]) { const g = bar(2.6, 5, 0.7, s * 3.3, y, t * 0.85); l.metal.push(tint((along === 'z' ? g.rotateY(Math.PI / 2) : g).translate(x, 0, z), '#a9966c')) } }
/** Plug-in relay: a foot, a step below the top edge, soft edges, the mark of the mould and a few raised lines. */
export function relay(l: Bins, w: number, d: number, y0: number, y1: number, x: number, z: number, hex: string) {
  const q = (i: number) => rr(w - 2 * i, d - 2 * i, Math.max(0.3, 1.3 - i)), h = y1 - y0, long = d > w
  l.body.push(tint(loft([[q(-0.3), y0], [q(-0.3), y0 + h * 0.2], [q(0.1), y0 + h * 0.2 + 0.4], [q(0.25), y1 - 2.1], [q(0.55), y1 - 1.9], [q(0.65), y1 - 0.9], [q(0.95), y1 - 0.3], [q(1.6), y1]]).translate(x, 0, z), hex))
  const c = new THREE.Color(hex).lerp(new THREE.Color('#fff'), 0.1).getStyle(), put = (g: G) => l.fine.push(tint((long ? g : g.rotateY(Math.PI / 2)).translate(x, y1, z), c)), m = Math.max(w, d), k = Math.min(w, d)
  put(new THREE.TorusGeometry(1.15, 0.16, 4, 14).rotateX(Math.PI / 2).translate(0, 0, m * 0.12)); for (const [i, u] of [[0, 0.5], [1, 0.34], [2, 0.42]]) put(bar(0.45, 0.24, m * u, k * 0.5 - 3 - i * 0.95, 0, -m * 0.12 + (u - 0.5) * m * 0.3))
}
/** Walls of a hollow, facing inwards. */
const wallIn = (p: V2[], y0: number, y1: number): G => loft([[[...p].reverse(), y1], [[...p].reverse(), y0]], false).clone()
/** Slow fuse with a window: coloured body, the strip inside, and a clear top with two small lugs. `tall`: along z. */
export function window_(l: Bins, amps: number, w: number, d: number, y0: number, y1: number, x: number, z: number, cap: number) {
  const q = (i: number) => rr(w - 2 * i, d - 2 * i, Math.max(0.3, 1.2 - i)), m = y1 - cap, hex = FUSE[amps], tall = d >= w, put = (g: G) => (tall ? g : g.rotateY(Math.PI / 2)).translate(x, 0, z), long = Math.max(w, d), wide = Math.min(w, d)
  const deep = new THREE.Color(hex).multiplyScalar(0.42).getStyle()
  l.body.push(tint(loft([[q(0), y0], [q(0), m - 0.3], [q(0.3), m], [q(1), m]], false).translate(x, 0, z), hex), tint(wallIn(q(1), m - 3.4, m).translate(x, 0, z), deep), tint(plate(q(0.9), m - 3.6, m - 3.2, [], 0).translate(x, 0, z), deep))
  // the strip that melts: a bridge from end to end with a narrow waist
  for (const s of [-1, 1]) l.metal.push(tint(put(bar(wide * 0.3, 0.35, long * 0.24, 0, m - 1, s * long * 0.27)), '#8f8f88'), tint(put(bar(wide * 0.3, 2.4, 0.4, 0, m - 2.1, s * long * 0.385)), '#8f8f88'))
  l.metal.push(tint(put(bar(wide * 0.1, 0.35, long * 0.32, 0, m - 1, 0)), '#a5a59c'))
  l.clear.push(tint(loft([[q(0.15), m], [q(0.15), y1 - 0.8], [q(0.4), y1 - 0.25], [q(0.95), y1]]).translate(x, 0, z), new THREE.Color(hex).lerp(new THREE.Color('#dfe4da'), 0.45).multiplyScalar(0.8).getStyle()))
  for (const s of [-1, 1]) l.fine.push(tint(put(bar(1.9, 1.1, 0.5, s * wide * 0.27, m + 0.5, -long / 2 - 0.05)), '#dfe3dc'))
}
/** Screw with its washer and a cross in the head, standing on `y`. */
export function screw(l: Bins, x: number, y: number, z: number, turn = 0.4, r = 4.5) {
  const put = (g: G, hex: string, to = l.metal) => to.push(tint(g.rotateY(turn).translate(x, y, z), hex))
  put(cyl(r, 1.1, 'y', [0, 0.55, 0], r * 0.96, 20), '#b9bdbd'); put(cyl(r * 0.8, 2.6, 'y', [0, 2.3, 0], r * 0.74, 6), '#c4c8c8'); put(cyl(r * 0.6, 0.3, 'y', [0, 3.7, 0], r * 0.56, 18), '#aeb2b2')
  for (const q of [0, Math.PI / 2]) put(bar(r * 0.78, 0.1, 0.75, 0, 3.86, 0).rotateY(q), '#2b2d2f', l.fine)
}
/** One mesh of pieces that carry texture places. */
export function packMarks(l: G[]): G { const m = mergeGeometries(l)!; m.scale(0.001, 0.001, 0.001); m.computeBoundingSphere(); m.userData.fixed = true; return m }

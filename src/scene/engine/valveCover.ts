/**
 * Valve cover and the head's rear plug tubes. Millimetres, leaned engine axes; geometry only (built off the page's thread).
 * Section: Honda's L13A paper, Fig. 4. PHOTO (a 2007 1.4 L13A1 with the intake off, research/docs-ecu.md, "m5" and "m4"): flat top with a chamfer to the front, four open collars
 * in that chamfer round the front coils, each with the coil's bolt post at its inner end; the rear coils stand outside the cover, in tubes cast on the head.
 * Bolt places come from the same photos, good to about 5 mm. The depth of the wells and all wall thicknesses are EST.
 */
import * as THREE from 'three'
import { bar, bolt, box, cyl, ext, poly, type V2, type V3 } from '../../geo/mech'
import { CX, CZ, DK, HEAD, OX, PLUG } from './dims'
import { COIL_TURN } from './bolton/sockets'
import { BORE, CAP, neck } from './oilCapShape'

type G = THREE.BufferGeometry
const S = Math.sin(PLUG.tilt), C = Math.cos(PLUG.tilt), g0 = DK + HEAD + 0.6
/** Top of the collars, along the plug's axis from the plug's origin */
export const RING = 167
/** Coil bolt from the plug's axis: [towards the engine's middle, towards the gearbox, top of its post] */
const FAR = Math.hypot(23, 15) // the photo has the rear bolt 23 mm inboard and 15 towards the gearbox; it follows the coils' turn
export const POST: Record<1 | -1, V3> = { 1: [31, 0, 160], [-1]: [FAR * Math.cos(COIL_TURN), FAR * Math.sin(COIL_TURN), 181] }
/** Plug frame: `d` towards the middle, `w` towards the chain, `t` along the axis. s = 1 front, -1 rear */
const at = (z: number, s: 1 | -1, d: number, w: number, t: number): V3 => [OX + s * (PLUG.x + S * t - C * d), DK + PLUG.y + C * t + S * d, z + s * PLUG.z + w]
const local = (x: number, y: number, z: number, c: number, s: 1 | -1): V3 => { const X = (x - OX) * s - PLUG.x, Y = y - DK - PLUG.y; return [S * Y - C * X, z - c - s * PLUG.z, C * Y + S * X] }
/** Distance to the outline of a front collar: two circles and their tangents, 0 on the circle round the coil. */
const PEAR = { a: 14.6, b: 10.2, d: 33 }
const pear = (d: number, w: number) => { const { a, b, d: L } = PEAR, k = (a - b) / L, q = Math.sqrt(1 - k * k), W = Math.abs(w), u = d * q - W * k; return u < 0 ? Math.hypot(d, W) - a : u > L * q ? Math.hypot(d - L, W) - b : d * k + W * q - a }
const WALL = 2
/** The well round each plug is narrower below the coil's seal, to pass the valve springs: height where it widens, hole and wall there */
export const NARROW = { t: 144, hole: 11.6, out: 13.1 }
/** Keeps the part of a mesh where f <= 0. */
function clip(g: G, f: (x: number, y: number, z: number) => number): G {
  const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, q = n.attributes.normal, P: number[] = [], N: number[] = []
  for (let i = 0; i < p.count; i += 3) {
    const v = [0, 1, 2].map(k => { const a = [p.getX(i + k), p.getY(i + k), p.getZ(i + k), q.getX(i + k), q.getY(i + k), q.getZ(i + k)]; return { a, d: f(a[0], a[1], a[2]) } }), o: number[][] = []
    for (let k = 0; k < 3; k++) { const A = v[k], B = v[(k + 1) % 3]; if (A.d <= 0) o.push(A.a); if (A.d <= 0 !== B.d <= 0) { const t = A.d / (A.d - B.d); o.push(A.a.map((e, j) => e + (B.a[j] - e) * t)) } }
    for (let k = 1; k + 1 < o.length; k++) for (const e of [o[0], o[k], o[k + 1]]) { P.push(e[0], e[1], e[2]); N.push(e[3], e[4], e[5]) }
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return r
}
const fine = (p: V2[], step: number): V2[] => p.flatMap((a, i) => { if (i === p.length - 1) return [a]; const b = p[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); return Array.from({ length: n }, (_, k): V2 => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) })
/** Sheet along z through an open section, fine enough to be cut cleanly. Normals point to the left of the section's direction, or to the right with `flip`. */
function sheet(p: V2[], z0: number, z1: number, flip = false): G {
  const n = Math.ceil((z1 - z0) / 2.5), w = p.length, P: number[] = [], N: number[] = [], I: number[] = [], s = flip ? -1 : 1
  for (let i = 0; i <= n; i++) p.forEach(([x, y], k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(w - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; P.push(x, y, z0 + ((z1 - z0) * i) / n); N.push((s * -(b[1] - a[1])) / l, (s * (b[0] - a[0])) / l, 0) })
  for (let i = 0; i < n; i++) for (let k = 0; k < w - 1; k++) { const q = i * w + k; I.push(...(flip ? [q, q + 1, q + w, q + 1, q + w + 1, q + w] : [q, q + w, q + 1, q + 1, q + w, q + w + 1])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
/** Wall swept along a plug's axis on a closed outline in (d, w). */
function wall(z: number, s: 1 | -1, o: V2[], t0: number, t1: number, inward = false): G {
  const n = o.length, m = Math.ceil((t1 - t0) / 2.5), P: number[] = [], N: number[] = [], I: number[] = [], O = at(z, s, 0, 0, 0), k = inward ? -1 : 1
  let area = 0; o.forEach((a, i) => { const b = o[(i + 1) % n]; area += a[0] * b[1] - b[0] * a[1] }); const e = Math.sign(area) * k
  for (let j = 0; j <= m; j++) o.forEach((a, i) => { const p = o[(i + n - 1) % n], q = o[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]), v = at(z, s, a[0], a[1], t0 + ((t1 - t0) * j) / m), u = at(z, s, (e * (q[1] - p[1])) / l, (e * -(q[0] - p[0])) / l, 0); P.push(...v); N.push(u[0] - O[0], u[1] - O[1], u[2] - O[2]) })
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + ((i + 1) % n); I.push(...(e * s < 0 ? [a, a + n, b, b, a + n, b + n] : [a, b, a + n, b, b + n, a + n])) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}
/** Flat rim between two outlines with the same number of points. */
function rim(z: number, s: 1 | -1, a: V2[], b: V2[], t: number): G {
  const n = a.length, P: number[] = [], N: number[] = [], O = at(z, s, 0, 0, 0), T = at(z, s, 0, 0, 1), u = T.map((v, i) => v - O[i])
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = [a[i], b[i], b[j], a[i], b[j], a[j]]; if (s < 0) q.reverse(); for (const [d, w] of q) { P.push(...at(z, s, d, w, t)); N.push(...u) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g
}
const ring = (r: number): V2[] => Array.from({ length: 48 }, (_, i) => [r * Math.cos((i / 48) * Math.PI * 2), r * Math.sin((i / 48) * Math.PI * 2)])
/** Floor of a front collar, from the round hole out to the pear's edge. */
const floor = (z: number, s: 1 | -1, t: number, below = false): G => { const n = 72, o = outline(below ? WALL : 0), r = below ? NARROW.out : NARROW.hole, g = rim(z, s, o.map(([d, w]): V2 => { const l = Math.hypot(d, w); return [(d / l) * r, (w / l) * r] }), o, t); if (below) { const p = g.attributes.position, N = g.attributes.normal; for (let i = 0; i < n * 6; i += 3) for (const a of [p, N]) { const b = [a.getX(i), a.getY(i), a.getZ(i)]; a.setXYZ(i, a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)); a.setXYZ(i + 1, b[0], b[1], b[2]) } for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)) } return g }
/** The collar's outline, moved outwards by `o`. */
const outline = (o: number): V2[] => Array.from({ length: 72 }, (_, i) => { const a = (i / 72) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); let lo = 0, hi = 70; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (pear(m * c, m * s) < o) lo = m; else hi = m } return [lo * c, lo * s] })

const vo: V2[] = [[72, 0], [72, 40], [54, 57], [28, 61.5], [0, 63], [-28, 61.5], [-54, 57], [-72, 40], [-72, 0]], vi: V2[] = [[67, 0], [67, 38], [52, 52.5], [28, 57], [0, 58.5], [-28, 57], [-52, 52.5], [-67, 38], [-67, 0]]
const put = (p: V2[]): V2[] => p.map(([x, y]) => [CX + x, g0 + y])
/** Height of the cover's outside above a place across the engine. */
const roof = (x: number) => { const e = x - CX; for (let i = 1; i < vo.length; i++) if (e >= vo[i][0] && e <= vo[i - 1][0] && vo[i - 1][0] !== vo[i][0]) return g0 + vo[i][1] + ((vo[i - 1][1] - vo[i][1]) * (e - vo[i][0])) / (vo[i - 1][0] - vo[i][0]); return -1 }
const TUBE = 16.2, POST_R = 7
/** > 0 inside a front well or beside a rear tube, where the cover's sheet is left out */
const wells = (x: number, y: number, z: number) => {
  let f = BORE + 3 - Math.hypot(x - CAP[0], z - CAP[2]) // open under the filler neck
  for (const c of CZ) {
    const [d, w, t] = local(x, y, z, c, 1); f = Math.max(f, Math.min(-pear(d, w), t - NARROW.t), NARROW.hole - Math.hypot(d, w))
    const [D, W, T] = local(x, y, z, c, -1); f = Math.max(f, (T > NARROW.t ? TUBE + 2 : NARROW.out + 1.2) - Math.hypot(D, W)); if (T > NARROW.t) f = Math.max(f, POST_R + 2.5 - Math.hypot(D - POST[-1][0], W + POST[-1][1]))
  }
  return f
}
/** HONDA in raised strokes near the chain end [photo] */
const LETTERS: [number, V2[]][] = [[0, [[0, 0], [0, 1]]], [0, [[0.7, 0], [0.7, 1]]], [0, [[0, 0.5], [0.7, 0.5]]], [1, [[0, 0], [0.7, 0], [0.7, 1], [0, 1], [0, 0]]], [2, [[0, 0], [0, 1], [0.7, 0], [0.7, 1]]], [3, [[0, 0], [0, 1], [0.5, 1], [0.7, 0.7], [0.7, 0.3], [0.5, 0], [0, 0]]], [4, [[0, 0], [0.35, 1], [0.7, 0]]], [4, [[0.12, 0.35], [0.58, 0.35]]]]
/** Seven cover bolts [UK list]: [across the engine from the camshaft, along it]. Front row: beside collars 1, 3 and 4, on the gearbox side [photo], and a lug at the chain end [photo]. The three at the rear are EST */
export const COVER_BOLTS: V2[] = [[74, 104], [74, -54], [74, -141], [-74, 92], [-74, -28], [-74, -150], [-40, 219]]

export function valveCover(): { cover: G[]; bolts: G[] } {
  const o = fine(put(vo), 2.5), i = fine(put(vi), 2.5), out = outline(WALL), inn = outline(0), tr = ring(TUBE + 2)
  const inside = (x: number, y: number) => Math.max(y - roof(x), g0 - y) // <= 0 under the cover's outside
  const cover = [
    clip(sheet(o, -166, 208, true), wells), clip(sheet(i, -166, 208), wells),
    ext(poly(put(vo)), -170, -165), ext(poly(put(vo)), 207, 212),
    // front collars: outer wall, wall of the well, rim, bolt post with its thread
    ...CZ.flatMap(z => [
      wall(z, 1, out, NARROW.t - 2, RING), wall(z, 1, inn, NARROW.t, RING, true), rim(z, 1, inn, out, RING), floor(z, 1, NARROW.t), floor(z, 1, NARROW.t - 2, true),
      clip(wall(z, 1, ring(NARROW.out), 108, NARROW.t - 1), (_x, y) => g0 - y), clip(wall(z, 1, ring(NARROW.hole), 108, NARROW.t, true), (_x, y) => g0 - y),
      bar(at(z, 1, POST[1][0], 0, NARROW.t - 1), at(z, 1, POST[1][0], 0, POST[1][2]), 6.8, 6.8, 6), bar(at(z, 1, POST[1][0], 0, POST[1][2] - 0.2), at(z, 1, POST[1][0], 0, POST[1][2] + 0.15), 3.1, 3.1, 16),
    ]),
    // rear: the wall draws in round each tube of the head
    ...CZ.flatMap(z => [clip(wall(z, -1, tr, NARROW.t, 186, true), (x, y) => inside(x, y)), clip(wall(z, -1, ring(NARROW.out + 1.2), 110, NARROW.t, true), (x, y) => inside(x, y)), clip(rim(z, -1, ring(NARROW.out + 1.2), tr, NARROW.t), (x, y) => inside(x, y)), clip(wall(z, -1, ring(POST_R + 2.5).map(([d, w]): V2 => [d + POST[-1][0], w - POST[-1][1]]), NARROW.t, 192, true), (x, y, w) => { const [D, W] = local(x, y, w, z, -1); return Math.max(inside(x, y), TUBE + 2 - Math.hypot(D, W)) })]),
    // sealing flange
    ...[clip(sheet(fine([[CX + 66, g0 + 7], [CX + 77, g0 + 7], [CX + 77, g0]], 2.5), -170, 212), wells), clip(sheet(fine([[CX - 77, g0], [CX - 77, g0 + 7], [CX - 66, g0 + 7]], 2.5), -170, 212), wells)],
    ...COVER_BOLTS.map(([x, z]) => cyl(9, 7, 'y', [CX + x, g0 + 3.5, z])),
    // flat top: small round marks and the maker's name [photo]
    ...([[-30, 118], [-8, 86], [30, 14], [-34, 40], [-36, -34], [22, -58], [-24, -112], [12, -118]] as V2[]).map(([x, z]) => cyl(3.2, 0.9, 'y', [CX + x, roof(CX + x) + 0.3, z], 2.8, 20)),
    ...LETTERS.flatMap(([k, p]) => p.slice(1).map((b, i) => { const a = p[i], f = ([u, v]: V2): V3 => { const x = CX + 14 - 9 * v, z = 112 - k * 8.4 - u * 8.4; return [x, roof(x) + 0.1, z] }; return bar(f(a), f(b), 0.75, 0.75, 6) })),
    ...neck((x, z) => (z > 211 ? g0 + 3 : roof(x)), CAP[1] - roof(CAP[0]) + 6), // oil filler neck, chain end [M, photo]
    bar([CX + 30, g0 + 50, -168], [CX + 30, g0 + 50, -186], 8, 8, 24), bar([CX + 30, g0 + 50, -168], [CX + 30, g0 + 50, -172], 11, 10, 24), // breather outlet, gearbox end [photo]
  ]
  // broad washers under the heads [photo]
  return { cover, bolts: COVER_BOLTS.flatMap(([x, z]) => [cyl(8.4, 1.8, 'y', [CX + x, g0 + 7.9, z], 8.4, 28), ...bolt([CX + x, g0 + 8.8, z], 'y', 6)]) }
}
/** Part of the head, from its top face up (headCore.ts has the rest): tubes round the rear plugs with the coil's bolt post on the gearbox side [photo]. */
export const plugTubes = (): G[] => CZ.flatMap(z => {
  const [d, w, t] = POST[-1]
  return [wall(z, -1, ring(TUBE), NARROW.t + 1, RING), wall(z, -1, ring(14.6), NARROW.t + 3, RING, true), rim(z, -1, ring(NARROW.out), ring(TUBE), NARROW.t + 1), rim(z, -1, ring(NARROW.hole), ring(14.6), NARROW.t + 3), wall(z, -1, ring(NARROW.out), 116, NARROW.t + 1), wall(z, -1, ring(NARROW.hole), 116, NARROW.t + 3, true), rim(z, -1, ring(14.6), ring(TUBE), RING), bar(at(z, -1, d, -w, 144), at(z, -1, d, -w, t), POST_R - 1, POST_R, 24), bar(at(z, -1, d, -w, t - 0.2), at(z, -1, d, -w, t + 0.15), 3.1, 3.1, 16),
    ...[146, 154, 162].map(k => bar(at(z, -1, d * 0.62, -w * 0.62, k), at(z, -1, d, -w, k + 2), 4.5, 4.5, 12))]
})

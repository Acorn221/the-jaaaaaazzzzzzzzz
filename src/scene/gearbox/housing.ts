/**
 * Clutch housing and transmission housing, built in the photo frame (face.ts): millimetres from the mainshaft, x forward, y DOWN, z = depth
 * behind the engine face. PHOTO = nine solved photographs of a 21210-PWL-A00 gearbox. The joint between the halves is traced from the
 * manual (trace.ts). Wall thickness, floor shape and everything inside the walls that the photos do not show is EST.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { COUNTER, DIFF } from '../../data/layout'
import { bar, circle, exit, grow, hull, merge, pipe, plate, ring, sector, turned, type V2 } from '../../geo/gears'
import { buildBell, POCKET } from './bell'
import { move, shiftCover, snapRing } from './details'
import { COVER_HOLES, DETENT_DIR, FACE_HOLES, FACE_IN, FACE_OUT, FACE_Z, fromPhoto, place, SENSOR_PHOTO, STUDS_PHOTO, SWITCH_PHOTO, toPhoto, TURN } from './face'
import { BREATHER_BOSS, breatherParts, harnessStay, STAY_T } from './extras'
import { BRACKET_FEET, FOOT_DEPTH } from './small'
import { BEARING, DIFF_BRG, DIFF_SEAL, END, IDLER, ROD_XY, DETENT_Z, SHIFT_Z } from './layout'
import { BOLTS, DOWELS, DRAIN, FILLER, FLANGE, SCREW, SHIFT_AT, SHIFT_N, WALL_IN } from './trace'

type C3 = [number, number, number]
type Geo = THREE.BufferGeometry
const TAU = Math.PI * 2, WALL = 5.5, N = 180
const deep = (z: number) => (FACE_Z - z) * 1000
const C = toPhoto(COUNTER), D = toPhoto(DIFF), at = (p: V2, r: number): C3 => [p[0], p[1], r]
/** PHOTO: depth of the joint between the halves (124 to 130 mm in photos 6, 9 and 10) */
export const JOINT = 127
const LIP = 113, LIP2 = 140, SHOULDER = 156, FLOOR = 72, SEAT = LIP2 + 7, EW = deep(END) - 8 // flanges, end of the differential's bay, floor of the bell, bolt seats (20 mm thick: DRAWING SAHEM0200 and one photo), end wall
// End wall: two Honda drawings of the bare casing (SAHEM0200 and SAA2E01E34150100000LCAD02), solved from the joint's bolt holes, put the end cap's flat face 349 and 356 mm behind the engine face; here 356,
// the least that leaves room for bearing, shim and oil guide. The same drawings give the top studs and the switch 4 to 8 mm short of the photos, so read it as +/- 8 mm.
const WALLP = WALL_IN.map(toPhoto), A = grow(WALLP, WALL), AIN = WALLP, FL = FLANGE.map(toPhoto), FO = FACE_OUT.map(toPhoto), FI = FACE_IN.map(toPhoto)
/** PHOTO: outside of the gear bay, by the shift cover, by the mount studs and at the end */
/** Rounds the corners of a traced outline. */
const round = (p: V2[], n = 3): V2[] => n ? round(p.flatMap((a, i) => { const b = p[(i + 1) % p.length]; return [[a[0] * 0.82 + b[0] * 0.18, a[1] * 0.82 + b[1] * 0.18], [a[0] * 0.18 + b[0] * 0.82, a[1] * 0.18 + b[1] * 0.82]] as V2[] }), n - 1) : p
const BAY1 = round([[81, 32], [81, -20], [64, -74], [36, -103], [-20, -112], [-70, -101], [-128, -95], [-141, -80], [-140, -20], [-128, 48], [-97, 76], [-30, 91], [30, 93], [62, 72]])
const BAY2 = round([[73, 50], [73, -28], [60, -68], [32, -92], [-30, -92], [-60, -68], [-97, -52], [-112, -32], [-110, 22], [-96, 52], [-60, 71], [0, 68], [50, 64]])
const BAY3 = round([[66, 42], [66, -18], [52, -56], [14, -74], [-28, -80], [-58, -64], [-94, -46], [-102, -20], [-99, 22], [-86, 48], [-50, 66], [0, 64], [46, 57]])
/** Outline the detent screws stand on, powertrain axes. */
export const BAY = BAY2.map(fromPhoto)
export const detentOut = (k: 'A' | 'B' | 'C') => exit(BAY, ...ROD_XY[k], Math.cos(DETENT_DIR), Math.sin(DETENT_DIR)) + 0.004

type Row = { z: number; r: number[] }
const CF: V2 = [-40, -10], CR: V2 = [-60, 0] // middles the two shells are measured from
const radii = (p: V2[], c: V2) => Array.from({ length: N }, (_, i) => exit(p, ...c, Math.cos((i / N) * TAU), Math.sin((i / N) * TAU)))
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => v + (b[i] - v) * t)
/** Clutch housing. Beside the differential the bell's wall stays put until the ring gear, then steps out over it. */
function bellRows(face: number[], joint: number[], inside: boolean): Row[] {
  const dome = radii(circle(inside ? 101 : 101 + WALL, D[0], D[1], 90), CF), T0 = 24, T1 = LIP, row = (z: number): Row => {
    const m = mix(face, joint, Math.max(0, (z - T0) / (T1 - T0)))
    return { z, r: z <= FLOOR ? m.map((v, i) => Math.min(v, Math.max(face[i], v - 1e3) + 6, v)) : m.map((v, i) => Math.max(v, Math.min(dome[i], joint[i] + 4))) }
  }
  return [24, 45, 66, FLOOR - 0.5, FLOOR + 1.5, 84, 96, LIP].map(row)
}
const lug = radii(FO, CF), lip = radii(grow(FI, WALL), CF), fin = radii(FI, CF)
const JIN = radii(AIN, CF), spoke = (r: number[], x: number, y: number) => { const q = (Math.atan2(y - CF[1], x - CF[0]) / TAU + 1) * N, i = Math.floor(q); return r[i % N] + (r[(i + 1) % N] - r[i % N]) * (q - i) }
const FRONT_OUT: Row[] = [{ z: 0, r: lug }, { z: 13, r: lug }, { z: 17, r: lip }, ...bellRows(lip, radii(A, CF), false)]
const FRONT_IN: Row[] = [{ z: 0, r: fin }, { z: 13, r: fin }, { z: 17, r: fin }, ...bellRows(fin, radii(AIN, CF), true)]
const rowsOf = (list: [number, V2[]][], d = 0): Row[] => list.map(([z, p]) => ({ z, r: radii(d ? grow(p, d) : p, CR) }))
/** The step between the first two is 8 mm further out than the photos put it, so that 3rd gear on the countershaft has room; that far back the photos are good to about 3 %. */
const REAR: [number, V2[]][] = [[SHOULDER, BAY1], [215, BAY1], [230, BAY2], [240, BAY2], [300, BAY2], [EW, BAY3]]
const SWELL: [number, number, number, number][] = [[-0.95, 5, 236, 0.13], [0.0, 5, 236, 0.13], [0.35, 5, 214, 0.13], [-1.75, 3, 290, 0.2], [2.7, 3, 200, 0.25]] // direction from the middle, height, start, width
const REAR_OUT = rowsOf(REAR).map(q => ({ z: q.z, r: q.r.map((v, i) => v + SWELL.reduce((s, [a, h, z0, w]) => { const e = Math.atan2(Math.sin((i / N) * TAU - a), Math.cos((i / N) * TAU - a)) / w; return s + (q.z >= z0 ? h * Math.exp(-e * e) : 0) }, 0)) })), REAR_IN = rowsOf(REAR, -WALL)
const WALL0 = REAR_OUT.map(q => ({ z: q.z, r: [...q.r] })) // before the steps for the bosses
/** Cast rib from an end boss back along the wall: rises out of it with soft flanks and fades out at z0. */
function rib(x: number, y: number, z: number, z0: number): Geo {
  const wall = (a: number, d: number) => { let k = 0; while (k < WALL0.length - 2 && WALL0[k + 1].z < d) k++; const A = WALL0[k], B = WALL0[k + 1], u = Math.min(1, Math.max(0, (d - A.z) / (B.z - A.z))), q = ((a / TAU + 2) % 1) * N, i = Math.floor(q), f = q - i, at = (r: number[]) => r[i % N] * (1 - f) + r[(i + 1) % N] * f; return at(A.r) * (1 - u) + at(B.r) * u }
  const c = [x - CR[0], y - CR[1]], a0 = Math.atan2(c[1], c[0]), R = Math.hypot(...c), soft01 = (u: number) => { const v = Math.min(1, Math.max(0, u)); return v * v * (3 - 2 * v) }, HALF = 21, M = 22, K = Math.ceil((z - z0) / 7), v: number[] = [], ix: number[] = []
  for (let k = 0; k <= K; k++) { const d = z0 + ((z - 1.5 - z0) * k) / K, tall = soft01((d - z0) / 32) * Math.max(4.5, R + 10 - wall(a0, d))
    for (let m = 0; m <= M; m++) { const s = (m / M) * 2 - 1, a = a0 + (s * HALF) / R, r = wall(a, d) + (tall + 1) * soft01((1 - Math.abs(s)) / 0.68) - 1; v.push(CR[0] + r * Math.cos(a), CR[1] + r * Math.sin(a), d) } }
  for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) { const p = k * (M + 1) + m; ix.push(p, p + 1, p + M + 1, p + 1, p + M + 2, p + M + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals()
  const e: number[] = [], E = (m: number, d: number) => { const i = (K * (M + 1) + m) * 3, dx = v[i] - CR[0], dy = v[i + 1] - CR[1], l = Math.hypot(dx, dy); return [v[i] - (dx / l) * d, v[i + 1] - (dy / l) * d, v[i + 2]] } // closed at the bolt's end
  for (let m = 0; m < M; m++) e.push(...E(m, 14), ...E(m, 0), ...E(m + 1, 0), ...E(m, 14), ...E(m + 1, 0), ...E(m + 1, 14))
  const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(e, 3)); f.computeVertexNormals(); return merge([g.toNonIndexed(), f])
}
/** PHOTO: the three front bosses (faces 304, 331 and 343 mm deep) stand clear of the wall, which steps in at the lower two faces and just below the upper one, so that a bracket can be bolted there. Clear radius round its axis: EST. */
const STEPS = [{ at: [69, 44] as V2, z: 304, r: 13 }, { at: [71, -2] as V2, z: 331, r: 13 }, { at: [42, -55] as V2, z: 337, r: 13 }]
for (const STEP of STEPS) {
  const [dx, dy] = [STEP.at[0] - CR[0], STEP.at[1] - CR[1]], first = (i: number, r: number) => { const a = (i / N) * TAU, t = dx * Math.cos(a) + dy * Math.sin(a), d2 = dx * dx + dy * dy - t * t; return d2 < r * r && t > 0 ? t - Math.sqrt(r * r - d2) : Infinity }
  for (const [rows, r] of [[REAR_OUT, STEP.r], [REAR_IN, STEP.r + WALL]] as const) {
    const end = rows[rows.length - 1], from = rows[rows.length - 2], mid = (z: number) => mix(from.r, end.r, (z - from.z) / (end.z - from.z)), cut = (v: number[]) => v.map((x, i) => Math.min(x, first(i, r))), k = r === STEP.r ? 0 : -WALL
    rows.splice(rows.length - 1, 1, { z: STEP.z - 1 + k, r: mid(STEP.z - 1 + k) }, { z: STEP.z + 0.5 + k, r: cut(mid(STEP.z + 0.5 + k)) }, { z: end.z, r: cut(end.r) })
  }
}
const radiusAt = (rows: Row[], c: V2, x: number, y: number, z: number) => {
  let k = 0; while (k < rows.length - 2 && rows[k + 1].z < z) k++
  const a = rows[k], b = rows[k + 1], i = Math.round((Math.atan2(y - c[1], x - c[0]) / TAU + 1) * N) % N, t = Math.min(1, Math.max(0, (z - a.z) / (b.z - a.z))); return a.r[i] + (b.r[i] - a.r[i]) * t
}
/** Room between a point inside the gearbox (powertrain axes, metres) and the nearest inside wall, measured outwards from the middle. For the tests. */
export function room(px: number, py: number, pz: number) {
  const [x, y] = toPhoto([px, py]), z = deep(pz), front = z < LIP, mid = !front && z < SHOULDER, c = front ? CF : CR
  const wall = mid ? exit(AIN, ...c, ...unit(x - c[0], y - c[1])) : radiusAt(front ? FRONT_IN : REAR_IN, c, x, y, z); return (wall - Math.hypot(x - c[0], y - c[1])) / 1000
}
const unit = (x: number, y: number): V2 => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }
/** Walls between two stacks of rings round c, closed at both ends, with an optional opening. */
function shell(out: Row[], inn: Row[], c: V2, open?: (i: number, k: number) => boolean) {
  const pos: number[] = [], P = (rows: Row[], k: number, i: number): C3 => { const a = (i / N) * TAU, r = rows[k].r[i % N]; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), rows[k].z] }
  const quad = (a: C3, b: C3, d: C3, e: C3) => pos.push(...a, ...b, ...d, ...a, ...d, ...e), K = out.length - 1, gone = (i: number, k: number) => !!open?.((i + N) % N, k)
  for (let i = 0; i < N; i++) {
    for (let k = 0; k < K; k++) {
      if (gone(i, k)) continue
      quad(P(out, k, i), P(out, k, i + 1), P(out, k + 1, i + 1), P(out, k + 1, i)); quad(P(inn, k, i + 1), P(inn, k, i), P(inn, k + 1, i), P(inn, k + 1, i + 1))
      if (k === 0 || gone(i, k - 1)) quad(P(inn, k, i), P(inn, k, i + 1), P(out, k, i + 1), P(out, k, i))
      if (k === K - 1 || gone(i, k + 1)) quad(P(out, k + 1, i), P(out, k + 1, i + 1), P(inn, k + 1, i + 1), P(inn, k + 1, i))
      if (gone(i - 1, k)) quad(P(out, k, i), P(out, k + 1, i), P(inn, k + 1, i), P(inn, k, i))
      if (gone(i + 1, k)) quad(P(out, k + 1, i + 1), P(out, k, i + 1), P(inn, k, i + 1), P(inn, k + 1, i + 1))
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return toCreasedNormals(g, 0.55)
}
const outline = (rows: Row[], c: V2, z: number, d = 0): V2[] => Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, r = radiusAt(rows, c, c[0] + Math.cos(a), c[1] + Math.sin(a), z) + d; return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)] })
/** Cast boss from a to b with a machined face and, if wanted, a hole in it. */
function boss(a: C3, b: C3, r: number, hole = 0, foot = r * 1.12) {
  const A3 = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A3), l = d.length(), dp = Math.min(l - 1, 20)
  const g = turned(hole ? [[0, 0], [0, foot], [l - 1, r], [l, r - 1], [l, hole], [l - dp, hole], [l - dp, 0]] : [[0, 0], [0, foot], [l - 1.5, r], [l, r - 1.5], [l, 0]], 18)
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.normalize())); return g.translate(...a)
}
const hexBolt = (p: C3, dir: C3, r = 5.5, shank = 0, sr = 3.9) => { const q = (k: number): C3 => [p[0] + dir[0] * k, p[1] + dir[1] * k, p[2] + dir[2] * k]; return [bar(p, q(1.6), r * 1.55, r * 1.55, 22), bar(q(1.6), q(7), r, r, 6), ...(shank ? [bar(p, q(-shank), sr, sr, 12)] : [])] }
/** Cast plate: like plate(), with rounded edges. */
function soft(o: V2[], z0: number, z1: number, b = 2, holes: C3[] = [], cut?: V2[]) {
  const s = new THREE.Shape(o.map(p => new THREE.Vector2(...p))); for (const [x, y, r] of holes) s.holes.push(new THREE.Path().absarc(x, y, r + b, 0, TAU, true)); if (cut) s.holes.push(new THREE.Path([...cut].reverse().map(p => new THREE.Vector2(...p))))
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0 - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 10 }); g.translate(0, 0, z0 + b); return toCreasedNormals(g, 0.9)
}
/**
 * Corner darkening and stains, baked into vertex colours: each vertex looks outwards through a coarse grid of where there is metal.
 * White leaves the material as it is.
 */
export function shade(list: Geo[]) {
  const V = 0.005, lo = [-0.31, -0.19, -0.56], n = [104, 88, 84], full = new Uint8Array(n[0] * n[1] * n[2]), cell = (x: number, y: number, z: number) => { const i = Math.floor((x - lo[0]) / V), j = Math.floor((y - lo[1]) / V), k = Math.floor((z - lo[2]) / V); return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? -1 : i + n[0] * (j + n[1] * k) }
  for (const g of list) { const a = g.attributes.position.array; for (let i = 0; i < a.length; i += 9) {
    const m = Math.min(24, Math.ceil(Math.max(Math.hypot(a[i + 3] - a[i], a[i + 4] - a[i + 1], a[i + 5] - a[i + 2]), Math.hypot(a[i + 6] - a[i], a[i + 7] - a[i + 1], a[i + 8] - a[i + 2])) / V))
    for (let u = 0; u <= m; u++) for (let v = 0; v <= m - u; v++) { const p = m ? u / m : 0, q = m ? v / m : 0, w = 1 - p - q, c = cell(a[i] * w + a[i + 3] * p + a[i + 6] * q, a[i + 1] * w + a[i + 4] * p + a[i + 7] * q, a[i + 2] * w + a[i + 5] * p + a[i + 8] * q); if (c >= 0) full[c] = 1 }
  } }
  { // blurred, so that shadows fade instead of following the grid
    const s = [1, n[0], n[0] * n[1]]; for (let i = 0; i < full.length; i++) full[i] *= 81
    for (const k of s) { const was = full.slice(); for (let i = k; i < full.length - k; i++) full[i] = (was[i - k] + was[i] + was[i + k]) / 3 }
  }
  const at8 = (x: number, y: number, z: number) => { // smooth reading between the cells, 0 to 1
    const u = (x - lo[0]) / V - 0.5, v = (y - lo[1]) / V - 0.5, w = (z - lo[2]) / V - 0.5, i = Math.floor(u), j = Math.floor(v), k = Math.floor(w); if (i < 0 || j < 0 || k < 0 || i > n[0] - 2 || j > n[1] - 2 || k > n[2] - 2) return 0
    const c = i + n[0] * (j + n[1] * k), X = u - i, Y = v - j, Z = w - k, r = (q: number) => full[q] + (full[q + 1] - full[q]) * X, p = (q: number) => { const a = r(q); return a + (r(q + n[0]) - a) * Y }, a = p(c); return Math.min(1, (a + (p(c + n[0] * n[1]) - a) * Z) / 27)
  }
  const d = new THREE.Vector3(), N3 = new THREE.Vector3(), T1 = new THREE.Vector3(), T2 = new THREE.Vector3(), rays: C3[] = [[0, 0, 1], ...Array.from({ length: 6 }, (_, i): C3 => [0.8 * Math.cos((i * TAU) / 6), 0.8 * Math.sin((i * TAU) / 6), 0.6])]
  for (const g of list) {
    const p = g.attributes.position, q = g.attributes.normal, col = new Float32Array(p.count * 3), memo = new Map<string, number>()
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i); N3.fromBufferAttribute(q, i)
      const key = `${Math.round(x * 2e3)},${Math.round(y * 2e3)},${Math.round(z * 2e3)},${Math.round(N3.x * 2)},${Math.round(N3.y * 2)},${Math.round(N3.z * 2)}`; let s = memo.get(key)
      if (s === undefined) {
        T1.set(Math.abs(N3.x) < 0.8 ? 1 : 0, Math.abs(N3.x) < 0.8 ? 0 : 1, 0).cross(N3).normalize(); T2.crossVectors(N3, T1); let hit = 0
        for (const [a, b, c] of rays) { d.set(0, 0, 0).addScaledVector(T1, a).addScaledVector(T2, b).addScaledVector(N3, c); let most = 0; for (const [t, w] of [[0.012, 1], [0.021, 0.75], [0.034, 0.5]]) most = Math.max(most, w * at8(x + d.x * t, y + d.y * t, z + d.z * t)); hit += most }
        const stain = Math.sin(x * 61 + Math.sin(z * 47) * 1.7) * Math.sin(y * 53 + Math.sin(x * 39) * 1.9) * Math.sin(z * 43 + 1.3)
        s = Math.min(1, 1.05 - 0.68 * Math.pow(hit / rays.length, 0.85) + stain * 0.035 - (N3.y < -0.6 ? 0.06 : 0)); memo.set(key, s)
      }
      col[i * 3] = s; col[i * 3 + 1] = s * (0.985 + 0.01 * s); col[i * 3 + 2] = s * (0.94 + 0.03 * s) // dirt is slightly warm
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  }
}

export function buildHousing() {
  const front: Geo[] = [], rear: Geo[] = [], carrier: Geo[] = [] /* bracket of the shift cables, a part of its own */, bolts: Geo[] = [], joint: Geo[] = [], dowels: Geo[] = [], washers: Geo[] = [], plugs: Geo[] = [], studs: Geo[] = [], S2 = Math.SQRT1_2
  // ---- clutch housing ---------------------------------------------------------------------------------------------------
  const holes = FACE_HOLES.map((h): C3 => at(toPhoto(h.at), h.r * 1000)), window = (i: number, k: number) => { const z = (FRONT_OUT[k].z + FRONT_OUT[k + 1].z) / 2, a = (i + 0.5) / N * TAU, x = CF[0] + 150 * Math.cos(a), y = CF[1] + 150 * Math.sin(a); return z > 66 && z < 96 && Math.abs((x + y) * S2) < 21 && x > 0 }
  /** The bell's wall is left out where the differential's round housing takes its place. */
  const inDome = (i: number, k: number) => { const z = (FRONT_OUT[k].z + FRONT_OUT[k + 1].z) / 2, a = (i + 0.5) / N * TAU, r = (FRONT_OUT[k].r[i] + FRONT_IN[k + 1].r[i]) / 2; return Math.abs(z - 72.5) < 0.1 ? FRONT_IN[k + 1].r[i] - FRONT_IN[k].r[i] > 12 : z > 30 && z < FLOOR && Math.hypot(CF[0] + r * Math.cos(a) - D[0], CF[1] + r * Math.sin(a) - D[1]) < 49 + (z - 30) * 0.2 }
  front.push(shell(FRONT_OUT.slice(1), FRONT_IN.slice(1), CF, (i, k) => window(i, k + 1) || inDome(i, k + 1)), plate(FO, 0, 13, holes, FI)) // the face carries the eight holes
  for (const [x, y] of COVER_HOLES.map(toPhoto)) front.push(boss([x, y, 16], [x, y, 0], 7, 2.6))
  // floor of the bell with its ribs, bosses and the fork's pocket
  const bell = buildBell({ c: C, d: D, centre: CF, idler: toPhoto(IDLER), rods: (['A', 'B', 'C'] as const).map(k => toPhoto(ROD_XY[k])), face: (x, y) => spoke(fin, x, y), joint: (x, y) => spoke(JIN, x, y) }); front.push(...bell.parts)
  // nose for the release bearing, seat of the front mainshaft bearing and its seal
  front.push(turned([[34, 11.6], [34, 13.9], [78.8, 13.9], [79, 21], [79, 36], [85, 31.5], [100, 31.5], [100, 26.2], [85.6, 26.2], [85.6, 20.2], [79, 20.2], [79, 11.6], [34, 11.6]], 48))
  // blind boss over the countershaft with its webs
  const cb = deep(BEARING.counterFront.z)
  front.push(move(turned([[63.5, 0], [63.5, 33], [66, 35.5], [78, 36], [78, 29.7], [cb - 11.4, 29.7], [cb - 11.4, 22], [69, 22], [69, 0]], 48), C[0], C[1], 0), move(ring(36, 29.7, 77, cb + 10), C[0], C[1], 0))
  // feet of the reverse fork's and lock cam's brackets (EST)
  BRACKET_FEET.map(toPhoto).forEach(([x, y], i) => front.push(boss([x, y, 74], [x, y, FOOT_DEPTH[i >> 1]], 8.5, 0, 10)))
  front.push(boss(BREATHER_BOSS[0], BREATHER_BOSS[1], 7, 0, 9)) // foot of the breather tube's bracket. PHOTO
  // joint flange
  front.push(soft(FL, LIP, JOINT, 1.8, [], WALLP), plate(A, LIP - 1, LIP + 1, [], WALLP))
  for (const [x, y] of BOLTS.map(toPhoto)) { // PHOTO: every bolt's boss runs on into the wall as a tapering buttress
    const o = x < -200 ? D : CF, [ux, uy] = unit(o[0] - x, o[1] - y), off = [15, 11, 7, 3, 0].find(k => Math.hypot(x + ux * k - D[0], y + uy * k - D[1]) > 119) ?? 0, g = boss([x + ux * off, y + uy * off, 70], [x, y, LIP + 4], 10.5, 0, 6); front.push(g)
  }
  front.push(move(ring(14, 7.6, deep(-0.2495) - 2, deep(-0.2495) + 14), ...toPhoto(IDLER), 0))
  // the differential's side: stepped round bell with the seal and bearing seats
  const ds = deep(DIFF_SEAL.R), db = deep(DIFF_BRG.R)
  front.push(move(turned([[ds - 4.5, 29], [ds - 4.5, 36.5], [20, 39], [24, 49], [24, 43], [db + 8.6, 43], [db + 8.6, 36.5], [db - 8.6, 36.5], [db - 8.6, 29], [ds + 4, 29], [ds - 4.5, 29]], 64), D[0], D[1], 0),
    move(sector([[24, 46.5], [24, 49], [40, 55], [62, 60], [71.5, 63], [71.5, 57], [56, 49.5]], Math.PI + 0.95, TAU - 1.37, 60), D[0], D[1], 0), // open where the speed sensor's gear reaches in
    plate(circle(106.5, D[0], D[1], 90).map((p): V2 => { let q = p; while (Math.hypot(q[0] - C[0], q[1] - C[1]) < 31) q = [q[0] + (D[0] - q[0]) * 0.01, q[1] + (D[1] - q[1]) * 0.01]; return q }), 71.2, 76.2, [at(D, 57)]), plate([[-274, -23], [-206, -23], ...Array.from({ length: 13 }, (_, i): V2 => { const a = -2.0 - (i / 12) * 2.28; return [D[0] + 46 * Math.cos(a), D[1] + 46 * Math.sin(a)] }), [-206, 90], [-250, 84], [-274, 78]], 20, 23))
  { // PHOTO: ribbed box with the flat top for the speed sensor and the rear mount's face
    const X = -283, strip: V2[] = [[X, -29], [X, 90], [-258, 94], [-205, 104], [-150, 112], [-150, 104], [-203, 95], [-250, 84], [-262, 78], [-262, -16], [-222, -20], [-166, -20], [-166, -29]]
    front.push(soft(strip, 0, 8, 2.4), soft(strip, 60, 72, 2.4))
    const lid = (o: V2[], y0: number, y1: number, b: number) => { const g = soft(o, -y1, -y0, b, [[SENSOR_PHOTO[0], SENSOR_PHOTO[2], 11.6]]); g.rotateX(Math.PI / 2); return g } // plate lying flat: x and depth
    front.push(lid([[X, 0], [-150, 0], [-150, 74], [X, 74]].reverse() as V2[], -29.5, -22, 2.6))
    // the mount's face: two posts joined top and bottom, with a deep hollow between them
    const post = (z0: number, z1: number, o: V2[], x1 = X + 13) => { const g = soft(o.map(([z, y]): V2 => [-z, y]).reverse(), X, x1, 3, ([[61, -11.5], [58, 76.6], [20, -12.5], [18, 76]] as V2[]).filter(p => p[0] > z0 && p[0] < z1).map(([z, y]) => at([-z, y], 3))); g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 0, 1)); return g }
    const cap = (y0: number, y1: number, x1: number): Geo => post(-9, -8, [[2, y0], [70, y0], [70, y1], [2, y1]], x1)
    front.push(post(0, 34, [[1, -28], [30, -28], [32, -10], [27, 4], [26, 60], [31, 72], [28, 90], [1, 90]]), post(44, 80, [[46, -28], [72, -28], [72, 86], [66, 91], [47, 91], [45, 70], [50, 58], [50, 6], [44, -10]]), cap(-28, -17, X + 24), cap(76, 88, X + 22), cap(24, 32, X + 40))
    for (const [y, z] of [[-11.5, 61], [-12.5, 20], [76.6, 56], [76, 18]]) front.push(boss([X + 27, y, z], [X - 2, y, z], 9.6, 5.1, 14))
    for (const [z, y0, y1] of [[8, -20, 84], [62, -20, 84]]) front.push(soft([[X + 6, y0], [-226, y0], [-236, 10], [-236, 58], [-222, y1], [-250, y1], [X + 6, y1 - 6]], z, z + 7, 2)) // cheeks that carry the posts back to the round housing
    for (const y of [-20.7, 60.6]) front.push(boss([-265.5, y, 9], [-265.5, y, -0.4], 8.5, 3.4))
    // PHOTO: arch below the differential: a rib from the block to the bell with two studs' bosses on it, and webs up to the round housing
    front.push(soft([[-262, 78], [-205, 96], [-150, 108], [-120, 122], [-122, 130], [-152, 118], [-207, 106], [-260, 90]], 6, 15, 2.4))
    for (const [x, y] of [[-209, 95], [-170, 106]]) front.push(boss([x, y, 40], [x, y, 2], 8.5, 0, 12))
    for (let i = 0; i < 6; i++) { const a = 0.95 + i * 0.36, g = soft([[52, 14], [66, 18], [98, 60], [112, 74], [119, 90], [119, 114], [111, 114], [111, 84], [96, 71], [52, 40]], -2.6, 2.6, 1.4); g.rotateX(Math.PI / 2); { const P = g.attributes.position; for (let n = 0; n < P.count; n++) P.setZ(n, P.getZ(n)) } g.rotateZ(a); front.push(g.translate(D[0], D[1], 0)) }
    const [sx, sy, sz] = SENSOR_PHOTO; front.push(turned([[0, 11.5], [0, 16.2], [9, 14.5], [10, 13.5], [10, 11.5], [0, 11.5]], 32).rotateX(Math.PI / 2).translate(sx, -24, sz), boss([sx - 27, -14, sz - 12], [sx - 27, sy - 5, sz - 12], 8, 0))
  }
  // cast bracket for the shift cables, on three bosses. PHOTO, slots +/- 10 mm
  const feet: C3[] = [[-121, -149, 50], [-159, -150, 118], [-249, -103, 114]]
  for (const [x, y, z] of feet) {
    const inX = x < -200 ? -225 : z < 60 ? x - 11 : x + 14, base = x < -200 ? -52 : z < 60 ? -114 : -108
    front.push(boss([inX, base, z], [x, y + 7, z], 9.5, 0, x < -200 ? 22 : z < 60 ? 13 : 18)); carrier.push(boss([x, y + 7, z], [x, y - 0.5, z], 10.5, 0, 10.5)); bolts.push(...hexBolt([x, y - 0.5 - (x < -200 ? STAY_T : 0), z], [0, -1, 0], 6, 45)) // 8 x 45: Honda's 2008 UK catalogue
  }
  const U = (x: number, y: number, half: number, up: number, down: number, r: number, z: number) => { // upright plate with a U-shaped slot open at the top
    const o: V2[] = [[x - half, y - up + 4], [x - half + 4, y - up], [x - r, y - up]]; for (let i = 0; i <= 14; i++) o.push([x - r * Math.cos((i / 14) * Math.PI), y + r * Math.sin((i / 14) * Math.PI)])
    o.push([x + r, y - up], [x + half - 4, y - up], [x + half, y - up + 4], [x + half * 0.9, y + down], [x - half * 0.9, y + down]); return soft(o, z - 5, z + 5, 1.8)
  }
  const beam = (a: C3, b: C3, w2: number, h: number) => { const l = Math.hypot(b[0] - a[0], b[2] - a[2]), g = new THREE.BoxGeometry(l, h, w2); g.rotateY(-Math.atan2(b[2] - a[2], b[0] - a[0])); g.rotateZ(0); return g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) }
  carrier.push(U(-150, -156, 31, 17, 25, 13.5, 84), U(-209, -103, 24, 21, 24, 13, 126))
  carrier.push(beam([-121, -139, 50], [-134, -136, 86], 15, 9), beam([-140, -137, 82], [-159, -142, 118], 15, 9), bar([-159, -139, 118], [-194, -90, 125], 7, 6), bar([-222, -88, 125], [-249, -96, 114], 7, 7))
  // ---- transmission housing ---------------------------------------------------------------------------------------------
  const L0 = JOINT + 0.4, I1 = grow(BAY1, -WALL), dl = deep(DIFF_SEAL.L), bl = deep(DIFF_BRG.L)
  rear.push(soft(FL, L0, LIP2, 1.8, DOWELS.map(d => at(toPhoto(d), 5.2)), WALLP), plate(A, LIP2 - 1, SHOULDER, [], WALLP), soft(A, SHOULDER - 2, SHOULDER + WALL, 3, [at(D, 36.8)], I1))
  { // opening under the shift cover
    const S0 = [SHIFT_AT[0], SHIFT_AT[1]] as V2, open = (i: number, k: number) => { if (k >= REAR_OUT.length - 1) return false; const a = ((i + 0.5) / N) * TAU, r = (REAR_OUT[k].r[i] + REAR_OUT[k + 1].r[(i + 1) % N]) / 2, [x, y] = fromPhoto([CR[0] + r * Math.cos(a), CR[1] + r * Math.sin(a)]), z = -0.172 - (REAR_OUT[k].z + REAR_OUT[k + 1].z) / 2000; return (x - S0[0]) * SHIFT_N[0] + (y - S0[1]) * SHIFT_N[1] > -0.0175 && Math.hypot(x - S0[0], z - SHIFT_Z) < 0.031 }
    rear.push(shell(REAR_OUT, REAR_IN, CR, open))
  }
  rear.push(soft(outline(REAR_OUT, CR, EW, 0).filter((_, i) => i % 2 === 0), EW, EW + 5, 2.6, [at(toPhoto(SCREW), 11.4), at([0, 0], 40)]))
  // seat of the left-hand differential bearing and seal: a raised collar with short webs
  rear.push(move(turned([[bl - 8.6, 36.5], [bl - 8.6, 42.5], [dl - 4, 42.5], [dl + 4.5, 37], [dl + 4.5, 28.1], [dl - 4, 28.1], [dl - 4, 36.5], [bl - 8.6, 36.5]], 56), D[0], D[1], 0))
  for (let i = 0; i < 9; i++) { // webs on the shoulder round the differential
    const a = 1.35 + i * 0.44, u = unit(Math.cos(a), Math.sin(a)), r = exit(A, D[0], D[1], ...u) - 2, g = plate([[36, 0], [36, 9], [r * 0.6, 5], [r, 0.5], [r, 0]], -2, 2); if (r < 60) continue
    g.rotateX(Math.PI / 2); g.rotateZ(a); rear.push(g.translate(D[0], D[1], SHOULDER + WALL - 0.5))
  }
  for (const [y, p] of [[-46, [[-137, 158], [-162, 158], [-162, 166], [-110, 284], [-101, 290], [-101, 224], [-137, 209]]], [52, [[-122, 158], [-141, 158], [-141, 166], [-102, 262], [-94, 268], [-94, 224], [-122, 209]]]] as [number, V2[]][]) { // PHOTO: two long fins with a hollow between them, from the end down to the differential
    const g = soft(p.map(([x, z]): V2 => [x, -z]), -4.5, 4.5, 2.2); g.rotateX(-Math.PI / 2); rear.push(g.translate(0, y, 0))
  }
  // PHOTO: tapped bosses in steps round the end, one solid one over the mainshaft
  for (const [x, y, z, h] of [[42, -55, 343, 4.6], [71, -2, 331, 4.6], [69, 44, 304, 4.6], [4, -72, EW + 8.7, 4.6], [-22, -78, EW + 4.7, 4.6], [1, -47, EW + 14.7, 0], [-58, -52, EW + 9.7, 0]]) rear.push(boss([x * (y > -50 && h ? 0.84 : 0.97), y * 0.97, z - (h ? (y < -70 ? 24 : 78) : y > -50 ? 10 : 26)], [x, y, z], h ? 10.5 : 11.5, h, h ? 14 : 13))
  // DRAWING SAHEM0200 and SAA2E01E34150100000LCAD02: each tapped boss is the end of a long rib. The upper three run back to the step beside the shift cover, the front two almost to
  // the joint. [boss x, y, face; where the rib starts]: ends PHOTO, height above the wall EST
  for (const [x, y, z, z0] of [[-22, -78, EW + 4.7, 205], [4, -72, EW + 8.7, 205], [42, -55, 343, 205], [71, -2, 331, 158], [69, 44, 304, 158]]) rear.push(rib(x, y, z, z0))
  for (const [x, y, z] of [[57, 18, EW + 5.7], [44, 40, EW + 5.7], [-84, 44, EW + 3.7]]) rear.push(boss([x, y, z - 14], [x, y, z], 4.4))
  rear.push(turned([[EW + 4, 0], [EW + 4, 51], [EW + 8, 50], [EW + 9, 45], [EW + 6.5, 42.5], [EW + 6.5, 40.5], [EW + 9.5, 38], [EW + 10, 0]], 64)) // PHOTO: round cap over the mainshaft bearing with its step
  rear.push(move(turned([[EW + 4, 0], [EW + 4, 38], [EW + 7, 35], [EW + 8, 0]], 48), C[0] - 3, C[1] - 6, 0))
  const mr = BEARING.mainRear, cr = BEARING.counterRear, lipC = deep(cr.z) + 24.4, sc = toPhoto(SCREW)
  rear.push(ring(41, mr.ro * 1000 + 0.6, deep(mr.z) - 9, EW + 4.5), move(ring(31, cr.ro * 1000 + 0.5, lipC, EW + 1), C[0], C[1], 0),
    move(sector([[deep(cr.z) + 1, 26.5], [deep(cr.z) + 1, 30], [lipC, 31], [lipC, 26.5]], Math.atan2(-C[1], -C[0]) + 1.15, TAU - 2.3, 40), C[0], C[1], 0)) // PHOTO: the collar is cut away on the side of the mainshaft's sleeves
  rear.push(move(ring(21, 14, EW - 2, EW + 9), ...sc, 0))
  // bolts of the joint
  BOLTS.map(toPhoto).forEach(([x, y], i) => { rear.push(boss([x, y, LIP2 - 2], [x, y, SEAT], 10.5, 0, 11.5)); { const o = x < -130 ? D : CR, [ux, uy] = unit(o[0] - x, o[1] - y), l = 15, g = plate([[0, LIP2 - 1], [2, SEAT - 1.5], [l, SHOULDER + 3], [l + 6, SHOULDER + 5], [l + 6, LIP2 - 1]], -3.4, 3.4); g.rotateX(Math.PI / 2); g.scale(1, -1, 1); { const P = g.attributes.position.array; for (let n = 0; n < P.length; n += 9) for (let m = 0; m < 3; m++) { const s = P[n + 3 + m]; P[n + 3 + m] = P[n + 6 + m]; P[n + 6 + m] = s } } g.computeVertexNormals(); g.rotateZ(Math.atan2(uy, ux)); rear.push(g.translate(x + ux * 4, y + uy * 4, 0)) } joint.push(...hexBolt([x, y, SEAT + (i === 4 || i === 8 ? 3.4 : 0)], [0, 0, 1], 5.5, 40)) })
  for (const d of DOWELS.map(toPhoto)) dowels.push(move(ring(7, 5.2, JOINT - 9, JOINT + 11, 24), ...d, 0))
  // PHOTO: seats and studs of the top mount
  for (const [x, y, z] of STUDS_PHOTO) {
    const ux = 0.098, uy = -0.995, q = (k: number): C3 => [x + ux * k, y + uy * k, z]
    rear.push(boss(q(-30), q(0), 13, 0, 17)); studs.push(bar(q(0), q(2), 8.5, 8.5, 24), bar(q(2), q(40), 5), bar(q(40), q(62), 4.2, 2)); for (let k = 6; k < 38; k += 3) studs.push(bar(q(k), q(k + 1.3), 5.35, 5.35, 14))
  }
  rear.push(boss([49, -44, 267], [69, -64.5, 267], 13, 5, 17)) // tapped pad beside the upper front rib. Between one photo (66, -58) and the two casing drawings (about 55, -78)
  { const [x, y, z] = SWITCH_PHOTO; rear.push(boss([x, y + 28, z], [x, y + 1, z], 15, 0, 18)) }
  for (const k of ['A', 'B'] as const) { const [x, y] = toPhoto(ROD_XY[k]), o = detentOut(k) * 1000; rear.push(boss([x, y - o + 20, deep(DETENT_Z[k])], [x, y - o, deep(DETENT_Z[k])], 12, 0, 15)) }
  // drain and filler plugs, with their washers
  for (const [p, r, hex] of [[DRAIN, 7, 4], [FILLER, 10.5, 6]] as [V2, number, number][]) {
    const z = SHOULDER + WALL + 3, q = toPhoto(p), put = (g: Geo) => move(g, ...q, 0)
    rear.push(put(turned([[SHOULDER, 0], [SHOULDER, r + 7], [z, r + 5], [z, 0]], 32)))
    washers.push(put(ring(r + 3, r, z, z + 1.5, 28))); plugs.push(merge([put(ring(r + 1.8, 0, z + 1.5, z + 3.5, 28)), put(ring(r, 0, z - 9, z + 1.5, 24)), put(hex === 4 ? ring(r, 3.5, z + 3.5, z + 9.5, 28) : ring(r * 0.86, 0, z + 3.5, z + 11, 6))]))
  }
  const screw = merge([move(plate(circle(16.5, 0, 0, 36), EW + 5, EW + 8, [], [[-6.4, -6.4], [6.4, -6.4], [6.4, 6.4], [-6.4, 6.4]]), ...sc, 0), move(ring(12, 0, EW + 4, EW + 5, 24), ...sc, 0)]) // PHOTO: 32 mm sealing plug with a square socket
  // PHOTO: flat plate on two joint bolts with an oval and a triangular window, traced point by point on to the joint's plane (its scale came out 4 % off the known distance between the bolts);
  // DRAWING SAHEM0200 and SAA2E01E34150100000LCAD02 show the same. At one end an arm with two eyes is bent outwards and towards the engine, at the other sits a strap for the clutch pipe's clip.
  const [p, q] = [BOLTS[4], BOLTS[8]].map(toPhoto), hz = SEAT, HT = 3.2
  const soften = (l: V2[]) => round(l, 2), WAIST: V2[] = [[48, -125], [31, -127], [16, -133], [4, -149], [-5, -164], [-15, -168.5], [-24.5, -164.5], [-28.5, -154], [-31, -145], [-35, -142], [-37, -146], [-50, -146], [-52, -124], [-44, -113], [-30, -109.5], [-20, -115], [-6, -116], [5, -114.5], [13, -108], [19.5, -98], [24, -87], [33, -82.5], [42, -88], [43, -100], [47, -110]]
  const arm = (() => { // in its own plane: x along the bend, y away from it; then tilted about the bend. PHOTO: the far eye lies 37 mm nearer the engine and 39 mm further out
    const g = plate(soften([[-6.8, -1], [6.8, -1], [7.5, 14], [11, 22], [8, 32], [9, 48], [5, 61], [-5, 61], [-9, 48], [-7.5, 32], [-10, 20], [-7.5, 14]]), -HT, 0, [[1, 21, 4], [0, 51.5, 4.5]]); g.rotateX(Math.PI + 0.76); return move(g, -43.5, -144, hz + 0.6)
  })()
  const strap = merge([plate(soften([[32, 0], [49, 0], [49, -31], [46, -34], [35, -34], [32, -31]]), 0, 2.8, [[40.5, -13, 3.6]]).rotateX(Math.PI / 2), move(new THREE.BoxGeometry(17, 11, 2.8), 40.5, 4.1, -32.6)])
  const hanger = merge([plate(soften(WAIST), hz, hz + HT, [at(p, 4.5), at(q, 4.5)], soften([[-9, -159], [-15, -162.5], [-21.5, -158], [-21.5, -146], [-15, -141.5], [-9, -146.5]]), soften([[-1.5, -139], [-21, -137], [-22.5, -131], [-15, -124.5], [1.5, -127]])), arm, move(strap, 0, -124.5, hz + 0.2)])
  // DRAWING SAHEM0200 (dashed box): moulded clip for the clutch pipe: a block with a channel, held by a peg in the strap's hole. Size EST
  const pipeClip = merge([bar([40.5, -122, hz - 12.8], [40.5, -128, hz - 12.8], 3.3, 3.3, 14), move(new THREE.BoxGeometry(12, 4, 15), 40.5, -129.4, hz - 12.8), move(new THREE.BoxGeometry(3, 10, 15), 36, -136, hz - 12.8), move(new THREE.BoxGeometry(3, 10, 15), 45, -136, hz - 12.8), move(new THREE.BoxGeometry(1.6, 2, 15), 37.9, -140, hz - 12.8), move(new THREE.BoxGeometry(1.6, 2, 15), 43.1, -140, hz - 12.8)])
  // ---- shift mechanism's cover on its seat, in its own axes -------------------------------------------------------------
  const tilt = -Math.atan2(SHIFT_N[0], SHIFT_N[1]), up = (g: Geo) => { g.rotateZ(tilt); return move(g, SHIFT_AT[0], SHIFT_AT[1], SHIFT_Z) }, stand = (g: Geo) => g.rotateX(-Math.PI / 2)
  const cov = shiftCover(), seat = up(stand(turned([[-0.022, 0.0345], [-0.022, 0.046], [-0.003, 0.0435], [0, 0.043], [0, 0.0345], [-0.022, 0.0345]], 56)))
  const [bx, by] = [SHIFT_AT[0] + 0.012, SHIFT_AT[1] + 0.022]
  const F1 = place(merge(front)), R1 = merge([place(merge(rear)), seat]), C1 = up(cov.cover); const B1 = place(merge(carrier)); shade([F1, R1, C1, B1])
  const [nx, ny] = toPhoto([bx, by]), air = breatherParts([nx, ny, -(SHIFT_Z + 0.02) * 1000 - 172]), foot = feet[2]
  { // deep in the fork's pocket hardly any light arrives
    const p = F1.attributes.position, k = F1.attributes.color; for (let i = 0; i < p.count; i++) { const z = -p.getZ(i) * 1000 - 172; if (z < 77) continue; const [x, y] = toPhoto([p.getX(i), p.getY(i)]), a = (x - y) * S2, s = (x + y) * S2; if (a > 8 && a < POCKET.end + 2 && s > POCKET.a - 1 && s < POCKET.b + 3) k.setXYZ(i, k.getX(i) * 0.35, k.getY(i) * 0.35, k.getZ(i) * 0.35) }
  }
  return {
    front: F1, rear: R1, shiftCover: C1,
    /** Separate parts, by their name in items.ts */
    kit: {
      gbJointBolt: place(merge(joint)), gbDowel14: place(merge(dowels)), gbHanger: place(hanger), gbPipeClip: place(pipeClip), gbSealingScrew: place(screw),
      gbDrain: place(plugs[0]), gbWasher14: place(washers[0]), gbFiller: place(plugs[1]), gbWasher20: place(washers[1]),
      gbWasher18: place(bar([SWITCH_PHOTO[0], SWITCH_PHOTO[1] + 1, SWITCH_PHOTO[2]], [SWITCH_PHOTO[0], SWITCH_PHOTO[1] - 0.5, SWITCH_PHOTO[2]], 13, 13, 28)),
      gbShiftCoverBolt: up(cov.bolts), gbDustCover: up(cov.boot), gbBreather: air.tube, gbBreatherPlug: air.plug, gbBreatherClip: air.clip, gbBreatherBracket: air.bracket, gbBreatherBracketBolt: air.bolt,
      gbBreatherClamp: air.clamp,
      gbCableBracket: B1, gbCableBracketBolt: place(merge(bolts)), gbHarnessStay: harnessStay([foot[0], foot[1] - 0.5, foot[2]]), gbMountStud: place(merge(studs)),
    },
  }
}

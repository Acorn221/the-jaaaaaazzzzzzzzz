/**
 * Airbag cushions. Each morphs from the packed bundle, through a tongue pushing out of the open cover and a crumpled half-filled shape, to a taut cushion, then softens as it vents.
 * The mesh is a cube pushed out to a ball, so no point has a fan of thin triangles; z is the direction the bag fires in.
 * Bag sizes are EST: neither the manual nor the brochure gives volumes.
 */
import * as THREE from 'three'
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { topY } from '../../../geo/body'
import { LID } from './latch'
type V = [number, number, number]
export interface Bag { n: number; /** d is a direction on the unit ball */ full: (d: V) => V; packed: (d: V) => V; /** first shape out of the cover, narrow enough to pass between the open flaps */ tongue: (d: V) => V; /** closest the half-filled bag's back may come to the dash, z */ clear: number; crumple: number; /** vent holes on the back panel: angle, distance from the middle 0..1 */ vents: [number, number][]; tether: number }
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** 0 at the middle of a panel, 1 at the rim seam */
const rho = (d: V) => 1 - Math.asin(Math.min(1, Math.abs(d[2]))) / (Math.PI / 2)
/** Rounded billows with creases between them, as a function of place, so neighbouring points always agree. */
const crease = (d: V, f: number) => { const [x, y, z] = d; return (2 * Math.sqrt(Math.sin(f * (x * 1.3 + y * 0.8 + z * 0.6)) ** 2 + 0.01) - 1) * 0.5 + (2 * Math.sqrt(Math.sin(f * (y * 1.5 - x * 0.5 + z) + 1.1) ** 2 + 0.01) - 1) * 0.35 }
/** Shallow gathers that run in from the seam and die away. */
const gather = (d: V, k: number) => { const r = rho(d), a = Math.atan2(d[1], d[0]); return (Math.cos(a * k + 1.4 * Math.sin(a * 3)) * 0.7 + Math.cos(a * (k + 7) + 2) * 0.3) * ss(0.66, 0.93, r) * (1 - 0.6 * ss(0.95, 1, r)) }
export function bagGeometry(b: Bag) {
  const box = new THREE.BoxGeometry(2, 2, 2, b.n, b.n, b.n); box.deleteAttribute('normal'); box.deleteAttribute('uv')
  const ball = mergeVertices(box, 1e-5), p = ball.attributes.position, n = p.count, ix = ball.index!.array, dir: V[] = []
  // even spacing on the ball
  for (let i = 0; i < n; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.tan((v * Math.PI) / 4)), l = Math.hypot(x, y, z); dir.push([x / l, y / l, Math.abs(z) < 1e-6 ? 0 : z / l]) }
  const P = [0, 1, 2, 3, 4].map(() => new Float32Array(n * 3))
  dir.forEach((d, i) => {
    const f = b.full(d), q = b.packed(d), o = b.tongue(d), w = crease(d, 3.2) * b.crumple * (0.35 + 0.65 * ss(-0.35, 0.35, d[2])), s = crease(d, 2.6) * b.crumple * 0.32
    P[0].set(q, i * 3); P[3].set(f, i * 3); P[4].set(o, i * 3)
    P[1].set([f[0] * 0.6 + o[0] * 0.4 + w * d[0], f[1] * 0.6 + o[1] * 0.4 + w * d[1], f[2] < b.clear ? f[2] : b.clear + (f[2] - b.clear) * 0.76 + w * Math.max(0, d[2])], i * 3)
    // venting: slacker and a little lower, with a few broad folds
    P[2].set([f[0] * 0.98 + s * d[0], f[1] * 0.95 - 0.012 + s * d[1], f[2] < b.clear ? f[2] : b.clear + (f[2] - b.clear) * 0.84 + s * Math.max(0, d[2])], i * 3)
  })
  const N = P.map(a => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setIndex(ball.index); g.computeVertexNormals(); return g.attributes.normal.array as Float32Array })
  // front and back panels use separate halves of the texture, so the rim points are doubled there; normals stay shared
  const twin = new Map<number, number>(), src = dir.map((_, i) => i), index: number[] = []
  for (let t = 0; t < ix.length; t += 3) { const tri = [ix[t], ix[t + 1], ix[t + 2]], back = tri[0] !== undefined && dir[tri[0]][2] + dir[tri[1]][2] + dir[tri[2]][2] < 0
    for (const i of tri) { if (!back || dir[i][2] !== 0) { index.push(i); continue } let k = twin.get(i); if (k === undefined) { k = src.length; src.push(i); twin.set(i, k) } index.push(k) } }
  const pick = (a: Float32Array) => { const o = new Float32Array(src.length * 3); src.forEach((i, k) => o.set([a[i * 3], a[i * 3 + 1], a[i * 3 + 2]], k * 3)); return new THREE.BufferAttribute(o, 3) }
  const uv = new Float32Array(src.length * 2)
  src.forEach((i, k) => { const d = dir[i], r = rho(d) * 0.235, a = Math.atan2(d[1], d[0]); uv.set([(d[2] < 0 || k >= n ? 0.75 : 0.25) + r * Math.cos(a), 0.5 + 2 * r * Math.sin(a)], k * 2) })
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', pick(P[0])); g.setAttribute('normal', pick(N[0])); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.morphAttributes.position = [P[1], P[2], P[3], P[4]].map(pick); g.morphAttributes.normal = [N[1], N[2], N[3], N[4]].map(pick); return g
}
/** Fraction of the filling time before each front bag starts to leave its cover, which opens first. EST */
export const DRIVER_FROM = 0.055, PASSENGER_FROM = 0.085
/** Weights of the shapes [crumpled, venting, full, tongue] for a filled fraction e and how far the bag has sunk back. */
export function stage(e: number, sag: number): [number, number, number, number] {
  if (e < 0.2) return [0, 0, 0, e / 0.2]
  if (e < 0.6) { const k = (e - 0.2) / 0.4; return [k, 0, 0, 1 - k] }
  const k = Math.min(1, (e - 0.6) / 0.4); return [1 - k, k * sag, k * (1 - sag), 0]
}
/** Stitching, tether ring and vent holes. Front panel on the left half, back panel on the right. */
export function bagTexture(b: Bag) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d')!, R = 0.235 * 2048
  g.fillStyle = '#fff'; g.fillRect(0, 0, 2048, 1024)
  const ring = (x: number, r: number, w: number, dash: number[], col: string) => { g.beginPath(); g.setLineDash(dash); g.lineWidth = w; g.strokeStyle = col; g.arc(x, 512, r, 0, Math.PI * 2); g.stroke() }
  for (const x of [512, 1536]) { ring(x, R * 0.995, 5, [], '#b9b8b2'); ring(x, R * 0.965, 2.5, [9, 5], '#a3a29c'); ring(x, R * 0.945, 2.5, [9, 5], '#a3a29c') }
  if (b.tether) for (const k of [0, 0.022]) ring(512, R * (b.tether + k), 1.8, [7, 5], '#b7b5ae')
  for (const [a, r] of b.vents) { const x = 1536 + Math.cos(a) * r * R, y = 512 - Math.sin(a) * r * R; g.setLineDash([]); g.beginPath(); g.arc(x, y, 38, 0, 7); g.fillStyle = '#e6e5e0'; g.fill(); g.lineWidth = 2.5; g.setLineDash([9, 5]); g.strokeStyle = '#a19f98'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 18, 0, 7); g.fillStyle = '#1b1b1a'; g.fill() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
/** Rounded pillow: half width, half height, middle y, back and front z. Shallow pleats show it is folded cloth. */
const pillow = (w: number, h: number, y: number, z0: number, z1: number, pleat = 0) => (d: V): V => { const l = (Math.abs(d[0]) ** 4 + Math.abs(d[1]) ** 4 + Math.abs(d[2]) ** 4) ** 0.25, r = (1 - pleat * (0.5 + 0.5 * Math.cos(d[2] * 16))) / l; return [w * d[0] * r, y + h * d[1] * r, z0 + (z1 - z0) * (0.5 + (0.5 * d[2]) / l)] }
/** Two flat round panels sewn at the rim and blown up: fullest in the middle, held back a little by the tethers. */
const lens = (R: number, front: number, back: number, gathers: number, amp: number) => (d: V): V => {
  const r = Math.hypot(d[0], d[1]), e = gather(d, gathers) * amp, h = Math.abs(d[2]) ** 0.92
  return [d[0] * (R + e * 0.5), d[1] * (R + e * 0.5), (d[2] >= 0 ? front * h - 0.014 * Math.exp(-((r / 0.3) ** 2)) : -back * h) + (d[2] >= 0 ? e : -e) * (1 - ss(0.985, 1, r))]
}

/** Driver's bag, wheel axes, z towards the driver. About 620 mm across. The back panel stands clear of the open cover flaps, joined to the wheel by a short neck. */
const dl = lens(0.31, 0.165, 0.042, 23, 0.0055)
export const driverBag: Bag = {
  n: 44, crumple: 0.032, clear: 0.092, packed: pillow(0.05, 0.036, -0.03, -0.02, 0.012, 0.12), tongue: pillow(0.066, 0.05, -0.036, -0.012, 0.13),
  full: d => { const p = dl(d), z = p[2] + 0.134; return [p[0], p[1], d[2] < 0 ? z - 0.09 * Math.exp(-((Math.hypot(p[0], p[1] + 0.02) / 0.05) ** 4)) : z] }, vents: [[0.9, 0.62], [Math.PI - 0.9, 0.62]], tether: 0.24,
}

/** Passenger's bag about its mouth, z rearwards. Rounded cushion wedged between windscreen and dash. */
export const PASS = { at: [LID.hinge[0] + 0.004, LID.hinge[1] - 0.03, (LID.z[0] + LID.z[1]) / 2] as V }
/** min and max with a soft corner, so the cloth bends where it touches glass or dash */
const smin = (a: number, b: number, k: number) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25 }
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k)
export const passengerBag: Bag = {
  n: 40, crumple: 0.036, clear: 0.02, packed: pillow(0.13, 0.024, -0.014, -0.05, -0.008, 0.12), tongue: pillow(0.14, 0.024, 0.012, -0.03, 0.12), vents: [[0, 0.72], [Math.PI, 0.72]], tether: 0,
  full: d => {
    const P = 3.1, l = (Math.abs(d[0]) ** P + Math.abs(d[1]) ** P + Math.abs(d[2]) ** P) ** (1 / P), e = 1 + gather(d, 19) * 0.016, q = d[2] / l
    const z = 0.235 + 0.235 * q, neck = 0.5 + 0.5 * ss(-1, -0.35, q), x = (d[0] / l) * 0.235 * e * (0.75 + 0.25 * ss(-1, -0.35, q)), y0 = 0.1 - 0.1 * ss(-0.4, 1, q) + (d[1] / l) * 0.265 * e * neck
    const roof = topY(Math.max(0.3, PASS.at[0] - z), Math.min(0.62, Math.abs(PASS.at[2] + x))) - 0.045 - PASS.at[1]
    // stand off the leaning face of the dashboard
    const y = smax(smin(y0, roof, 0.09), 0.006 - Math.max(0, z - 0.02) * 0.24 - Math.max(0, z - 0.17) * 1.6, 0.05)
    // and behind the door, which ends up standing along the pad's front edge
    return [x, y, y > 0 ? smax(z, 0.022 * ss(0, 0.03, y), 0.02) : z]
  },
}
/** Side bag, car's right: flat lobe between the seat bolster and the door. Local x forward, y up, z outboard. */
const sl = lens(1, 0.045, 0.035, 17, 0.0035)
export const sideBag: Bag = {
  n: 24, crumple: 0.014, clear: -1, packed: pillow(0.018, 0.1, 0, -0.006, 0.006), tongue: pillow(0.05, 0.13, 0.01, -0.014, 0.018), vents: [], tether: 0,
  // tall at the shoulder, narrower at the hip
  full: d => { const [x, y, z] = sl(d); return [0.13 + 0.165 * x, 0.02 + 0.225 * y * (1 - 0.18 * x), z] },
}

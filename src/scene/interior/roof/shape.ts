import { Matrix4, Vector3 } from 'three'
import { normalAt, topY, warp } from '../../../geo/body'

/**
 * The headlining's inner face, as a surface everything on the roof is seated on. `v` runs along the car (its x on the centre line),
 * `s` from the middle (0) to the edge above the doors (1); `side` is 1 on the car's right.
 * DRAWING (Honda parts view, roof lining; workshop manual, Headliner Removal): one moulding from the windscreen to the tailgate, hollows for both visors
 *   with a tongue between them for the lamp and the mirror's base, hollows for four grab handles, two clips at the rear.
 * PHOTO (owner's pictures of a right-hand-drive GD1; tailgate photo of a 2008 UK 1.4 SE, solved camera): fat rounded nose at the windscreen, edge a few mm off the
 *   glass, cloth running out at the tailgate seal; nose, visors and belt reel cover placed to about 15 mm.
 * EST: depth under the roof skin (about 24 mm, kept 4 mm or more below the estimated roof bows) and the depth of the hollows.
 */
export type V3 = [number, number, number]
export const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (t: number) => Math.min(1, Math.max(0, t))
export const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Smooth curve through points sorted by their first number, without overshoot. */
const curve = (pts: number[][], k = 1) => {
  const d = pts.slice(1).map((q, i) => (q[k] - pts[i][k]) / (q[0] - pts[i][0])), m = pts.map((_, i) => (!i ? d[0] : i === pts.length - 1 ? d[i - 1] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])))
  return (x: number) => {
    let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i++
    const [a, b] = [pts[i - 1], pts[i]], h = b[0] - a[0], t = clamp((x - a[0]) / h), u = 1 - t
    return a[k] * (1 + 2 * t) * u * u + m[i - 1] * h * t * u * u + b[k] * t * t * (3 - 2 * t) - m[i] * h * t * t * u
  }
}
export const NOSE = 0.362, TAIL = -1.505
/** Where things sit. x, z in metres. */
export const AT = {
  map: { x: 0.232, w: 0.18, h: 0.048 }, dome: { x: -0.47, w: 0.134, h: 0.087 }, cap: { rear: 0.283, w: 0.057 },
  visor: { inner: 0.13, w: 0.372, deep: 0.147, thick: 0.015, hinge: 0.318 }, clip: 0.19, handles: [-0.02, -0.7], reel: { x: -1.24, z: -0.38, low: 1.363 }, studs: [-1.452, 0.13],
} as const
/** Depth under the skin on the flat part. */
const deep = curve([[-1.505, 0.087], [-1.485, 0.077], [-1.47, 0.069], [-1.42, 0.0495], [-1.35, 0.034], [-1.2, 0.026], [-1.0, 0.0245], [-0.3, 0.024], [-0.05, 0.026], [0.07, 0.033], [0.15, 0.0425], [0.32, 0.046]])
/** Edge above the doors: v, y, z. In front (v above 0.2) it comes out to the windscreen pillar's trim instead, given as z and depth under the skin. The rear part laps the quarter trim. */
const EDGE = [[-1.505, 1.3655, 0.297], [-1.49, 1.369, 0.311], [-1.455, 1.376, 0.362], [-1.437, 1.379, 0.398], [-1.4, 1.384, 0.466], [-1.375, 1.387, 0.489], [-1.32, 1.39, 0.4955], [-1.2, 1.393, 0.4955], [-1.0, 1.392, 0.495], [-0.8, 1.396, 0.495], [-0.6, 1.402, 0.497], [-0.52, 1.404, 0.4985], [-0.44, 1.39, 0.504], [-0.3, 1.379, 0.511], [-0.12, 1.373, 0.517], [0.06, 1.38, 0.5165], [0.14, 1.381, 0.5175]]
const edgeY = curve(EDGE, 1), edgeZ = curve(EDGE, 2)
const FRONT = [[0.12, 0.519, 0.045], [0.2, 0.541, 0.036], [0.27, 0.553, 0.029], [0.31, 0.546, 0.027], [0.335, 0.52, 0.024], [0.35, 0.495, 0.018], [0.362, 0.46, 0.012]], frontZ = curve(FRONT, 1), frontD = curve(FRONT, 2)
/** The windscreen's edge curves back towards the sides, and the nose with it. */
const bowed = (v: number, z: number) => { const w = ss(0.1, 0.34, v); return w ? v - w * (warp(v, 1.44, z)[0] - v) : v }
const skin = (x: number, z: number, d: number): V3 => { const y = topY(x, z), n = normalAt(x, y, z, 0.012); return [x - n[0] * d, y - n[1] * d, z - n[2] * d] }
const edges = new Map<number, V3>()
export function edgeAt(v: number): V3 {
  let e = edges.get(v); if (e) return e
  const back: V3 = [v, edgeY(v), edgeZ(v)], w = ss(0.12, 0.25, v)
  if (w) { const z = frontZ(v), f = skin(bowed(v, z), z, frontD(v)); e = [mix(back[0], f[0], w), mix(back[1], f[1], w), mix(back[2], f[2], w)] } else e = back
  edges.set(v, e); return e
}
/** Width of the curved part down to the edge. */
const cove = (v: number) => mix(0.155, 0.09, Math.max(ss(0.2, 0.36, v), ss(-1.3, -1.5, v)))
const FLAT = 0.68
/** The nose: a quarter of an ellipse from full depth up to the glass. */
const nose = (v: number, d: number) => { const t = clamp((v - 0.316) / (NOSE - 0.316)); return 0.007 + (d - 0.007) * Math.sqrt(1 - t * t) }
/** Smooth box: 1 inside, 0 outside, with walls `w` wide. */
const box = (x: number, a: number, b: number, w: number) => ss(a, a + w, x) * ss(b, b - w, x)
/** How far the moulding is pushed up (positive) into the roof at a place on the car. */
function press(v: number, z: number, s: number) {
  const a = Math.abs(z), V = AT.visor; let p = 0
  p += mix(0.007, 0.001, ss(0.3, 0.46, a)) * box(v, V.hinge - V.deep - 0.016, 0.352, 0.014) * box(a, V.inner - 0.012, V.inner + V.w + 0.02, 0.014)
  p += 0.004 * ss(0.02, 0.0135, Math.hypot(v - AT.visor.hinge + 0.008, a - AT.clip)) // round seat of the visor clip
  if (s > 0.7) for (const h of AT.handles) p += 0.0035 * ss(1, 0.7, Math.hypot((v - h) / 0.15, (s - 0.865) / 0.105))
  return p
}
export function at(v: number, s: number, side: 1 | -1 = 1): V3 {
  const e = edgeAt(v), c = cove(v), z1 = Math.max(0.02, e[2] - c), d = v > 0.316 ? nose(v, deep(0.316)) : deep(v)
  const flat = (z: number): V3 => { const x = bowed(v, z), y = topY(x, z); return [x, y - d, z] }
  let q: V3
  if (s <= FLAT) q = flat((z1 * s) / FLAT)
  else {
    const t = (s - FLAT) / (1 - FLAT), u = 1 - t, a = flat(z1), b = flat(z1 - 0.01), m = (a[1] - b[1]) / 0.01, l = c * 0.55, k = c * 0.33
    const B: V3[] = [a, [a[0], a[1] + m * l, z1 + l], [e[0], e[1] + k * 0.8, e[2] - k * 0.6], e], w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]
    q = [0, 1, 2].map(i => B.reduce((r, p, j) => r + p[i] * w[j], 0)) as V3
  }
  const p = press(v, q[2] * side, s)
  if (p) { const f = ss(FLAT - 0.1, 0.95, s), l = Math.hypot(1, f * 1.1); q = [q[0], q[1] + p / l, q[2] + (p * f * 1.1) / l] }
  if (side < 0 && v < -1.04) { const b = swell(q[0], -q[2]); if (b) q[1] -= b * Math.max(0, q[1] - AT.reel.low) }
  // the front corners follow the glass, never closer than the nose itself
  return [q[0], v > 0.25 ? Math.min(q[1], topY(q[0], q[2]) - 0.007 - 0.005 * ss(0.28, 0.42, q[2])) : q[1], q[2] * side]
}
/** The flat part at a place x, z. */
export function under(x: number, z: number): V3 {
  const a = Math.abs(z), side = z < 0 ? -1 : 1; let v = x, s = 0
  for (let k = 0; k < 8; k++) { const e = edgeAt(v), z1 = Math.max(0.02, e[2] - cove(v)); if (a <= z1) s = (a / z1) * FLAT; else { let lo = FLAT, hi = 1; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (at(v, m)[2] < a) lo = m; else hi = m } s = lo } const q = at(v, s); v += x - q[0]; if (Math.abs(x - q[0]) < 1e-5) break }
  return at(v, s, side)
}
/** PHOTO (A10): on the car's left the cloth swells down over the middle belt's reel, steep at the back and running out softly inboard. EST: its length along the car. */
const swell = (x: number, z: number) => { const u = (x + 1.225) / (x < -1.225 ? 0.17 : 0.2), w = (z + 0.36) / (z > -0.36 ? 0.2 : 0.135); return ss(1, 0.52, Math.pow(Math.pow(Math.abs(u), 2.5) + Math.pow(Math.abs(w), 2.5), 0.4)) }
/** Direction out of the cabin (up, into the roof) at v, s. */
export function up(v: number, s: number, side: 1 | -1 = 1): V3 {
  const h = 0.006, a = at(v + h, s, side), b = at(v - h, s, side), c = at(v, Math.min(1, s + h * 2), side), d = at(v, Math.max(0, s - h * 2), side)
  const p = a.map((q, i) => q - b[i]), q = c.map((r, i) => (r - d[i]) * side)
  const n: V3 = [q[1] * p[2] - q[2] * p[1], q[2] * p[0] - q[0] * p[2], q[0] * p[1] - q[1] * p[0]], l = Math.hypot(...n) * Math.sign(n[1] || 1)
  return [n[0] / l, n[1] / l, n[2] / l]
}
/** Matrix that seats something on the lining: x forward along it, y up into the roof, z to the car's right. */
export function seat(v: number, s: number, side: 1 | -1 = 1, h = 0.02): Matrix4 {
  const o = at(v, s, side), y = new Vector3(...up(v, s, side)), f = at(v + h, s, side), b = at(v - h, s, side)
  const x = new Vector3(f[0] - b[0], f[1] - b[1], f[2] - b[2]); x.addScaledVector(y, -x.dot(y)).normalize()
  return new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)).setPosition(...o)
}
/** The same at a place x, z of the flat part, where the slope across the car is small. */
export function seatAt(x: number, z: number): Matrix4 {
  const h = 0.03, o = under(x, z), f = under(x + h, z), b = under(x - h, z), r = under(x, z + h), l = under(x, z - h)
  const X = new Vector3(f[0] - b[0], f[1] - b[1], f[2] - b[2]).normalize(), Z = new Vector3(r[0] - l[0], r[1] - l[1], r[2] - l[2]), Y = new Vector3().crossVectors(Z, X).normalize()
  return new Matrix4().makeBasis(X, Y, new Vector3().crossVectors(X, Y)).setPosition(...o)
}
/** Below zero where the lining covers the body's old inner skin, 8 mm inside its own edge. For scene/Body.tsx. */
export const covers = (x: number, y: number, z: number) => Math.max(TAIL + 0.008 - x, x - NOSE + 0.02, Math.abs(z) - edgeZ(Math.min(0.14, x)) + 0.008, edgeY(Math.min(0.14, x)) + 0.008 - y)

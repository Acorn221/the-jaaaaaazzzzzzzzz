import * as THREE from 'three'
import { housingZ } from './arch'
import { CHART_BASE } from './ride'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { vehicle } from '../../sim/vehicle'

export type V3 = [number, number, number]
const PI = Math.PI
export const tube = (pts: V3[], r: number, seg = 48, sides = 10, tension = 0.5) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', tension), seg, r, sides)
/** Lathe around the z axis; profile points are [radius, z]. */
export const latheZ = (pts: [number, number][], seg = 64) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateX(PI / 2)
export const merge = (gs: THREE.BufferGeometry[]) => {
  const a = gs.map(g => { const n = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k); return n })
  // Pieces without texture coordinates get blank ones, so they can join pieces that have them.
  if (a.some(g => g.attributes.uv)) for (const g of a) if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2))
  const m = mergeGeometries(a)
  if (!m) throw new Error('merge: pieces do not have matching attributes')
  return m
}
export const at = (g: THREE.BufferGeometry, x: number, y: number, z: number) => g.translate(x, y, z)
export const cyl = (r: number, h: number, seg = 24, r2 = r) => new THREE.CylinderGeometry(r2, r, h, seg)
export function bevelled(pts: [number, number][], depth: number, bevel = 0.004) {
  const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))
  return new THREE.ExtrudeGeometry(s, { depth: depth - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 16 }).translate(0, 0, bevel)
}
/** Rounded box as geometry, so many can be merged. */
export function rbox(w: number, h: number, d: number, r = 0.01, seg = 3) {
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r
  s.absarc(x, y, 1e-5, 0, PI / 2); s.absarc(-x, y, 1e-5, PI / 2, PI); s.absarc(-x, -y, 1e-5, PI, 1.5 * PI); s.absarc(x, -y, 1e-5, 1.5 * PI, 2 * PI)
  return new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: seg, curveSegments: 1 }).translate(0, 0, -d / 2 + r)
}
/** Coil spring standing on y = 0, `h` tall. */
export function coil(r: number, wire: number, turns: number, h: number, r2 = r) {
  const pts: THREE.Vector3[] = [], n = Math.round(turns * 16)
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * 2 * PI, q = r + (r2 - r) * Math.sin(PI * t); pts.push(new THREE.Vector3(Math.cos(a) * q, wire + t * (h - 2 * wire), Math.sin(a) * q)) }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, wire, 8)
}


// ---------- moving things ----------
const a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3()
/** Stand an object on one point with its y axis towards another; returns the distance. */
export function span(o: THREE.Object3D, ax: number, ay: number, az: number, bx: number, by: number, bz: number) {
  a.set(ax, ay, az); b.set(bx, by, bz); d.subVectors(b, a); const l = d.length()
  o.position.copy(a); o.quaternion.setFromUnitVectors(up, d.divideScalar(l)); return l
}
/** How far the sprung body has moved vertically at a point. */
export const lift = (x: number, z: number) => vehicle.heave + vehicle.pitch * x - vehicle.roll * z

/** Inner face of the 3 mm splash sheet ahead of the front wheel (EST): between the gearbox mount (z 0.454) and the undertray's edge (z 0.465), clear of the tyre at full lock in full rebound (z 0.467). */
export const SPLASH_Z = 0.461
/** Boot floor: the chart's hole at its rear edge is printed as 189 mm above the base line. RIDC's 0.476 is the top of the boot board, not the sheet. */
const BOOT = CHART_BASE + 0.189
/** Rear footwell height. Honda's brochure gives 1280 mm from floor to roof; the roof lining is at about 1.505. */
export const FLOOR_LOW = CHART_BASE - 0.027
/**
 * Floor pan side profile, front to back: [x, y, half width].
 * Rear part: Honda's 2005 brochure side view puts the folded rear seat's front edge at x -0.19 and its top at y 0.465, and RIDC measured
 * a 2007 Jazz boot floor at about 0.476. The boot board (0.451) sits between those two and the seat's own depth; about 15 mm in y, 30 mm in x.
 * Front floor and tank step: CHART side view (LEAD91, 2.5 mm per pixel) and the underside photos of a 2007 US car, which agree: flat to x 0.40, up over the tank by x 0.30,
 * gently down to x -0.05 and back down by x -0.20. The rear footwell's pressing ends at x -0.752 in the photos (+-10 mm) and at -0.74 to -0.78 on the chart. This profile is the part beside the rails; `HUMP` and `SPINE` below carry the rest of the width.
 * Toe board: 55 degrees from level. Honda's pedal drawings show 53 (clutch) and 59 (brake), and the chart's side rail under it 40 to 43. Its upper end is estimated, set by the pedals and shaft.
 */
export const FLOOR: V3[] = [
  [1.116, 0.489, 0.455], [1.0635, 0.4793, 0.455], [0.903, CHART_BASE + 0.01, 0.455], [0.83, CHART_BASE, 0.455], [0.83, CHART_BASE, 0.715], [0.41, CHART_BASE + 0.003, 0.715], [0.34, CHART_BASE + 0.03, 0.715], [-0.08, CHART_BASE + 0.03, 0.715], [-0.235, FLOOR_LOW, 0.715],
  [-0.735, FLOOR_LOW, 0.715], [-0.772, 0.395, 0.715], [-0.8, 0.41, 0.715], [-0.86, 0.42, 0.715], [-0.86, 0.42, 0.53], [-0.935, 0.42, 0.53], [-0.985, BOOT, 0.53], [-1.72, BOOT, 0.53],
]
/** Height of the floor pan at x. */
export const floorAt = (x: number) => { for (let i = 1; i < FLOOR.length; i++) { const [a, ya] = FLOOR[i - 1], [b, yb] = FLOOR[i]; if (a !== b && x <= a && x >= b) return ya + ((yb - ya) * (x - a)) / (b - a) } return FLOOR_LOW }
/** Pressed radii at the floor's bends (EST): how far each reaches fore and aft, tighter where the step is steeper, and how much the slope changes there. */
const BENDS = FLOOR.flatMap(([x, y], i) => {
  const a = FLOOR.slice(0, i).reverse().find(q => q[0] > x), b = FLOOR.slice(i).find(q => q[0] < x); if (!a || !b || x > 0.95 || FLOOR[i - 1][0] === x) return []
  const d = (a[1] - y) / (a[0] - x) - (y - b[1]) / (x - b[0]); return Math.abs(d) < 0.5 ? [] : [{ x, d, w: Math.min(0.014, 0.03 / Math.abs(d)) }]
})
/** The same profile with its bends rounded. */
const roundAt = (x: number) => { let y = floorAt(x); for (const { x: c, d, w } of BENDS) if (Math.abs(x - c) < w) y += (d * (w - Math.abs(x - c)) ** 2) / (4 * w); return y }
/** Opening in the toe board for the steering shaft: half its size, and where the shaft crosses. From BOARD in rack/layout.ts; the grommet there covers it. */
const SHAFT_HOLE = { z: 0.2465, half: 0.026, t: 0.1836 }
/** Linear table, x falling. */
const table = (t: [number, number][]) => (x: number) => { if (x >= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) { const [a, u] = t[i - 1], [b, v] = t[i]; if (x >= b) return v + ((u - v) * (x - b)) / (a - b) } return t[t.length - 1][1] }
/** Floor over the tank, metres above the base line. CHART: HUMP is the drawing's middle contour, SPINE its top one, read to about 5 mm. EST: which part of the width each belongs to. */
export const HUMP = table([[0.412, 0], [0.385, 0.014], [0.312, 0.084], [0.25, 0.088], [0.1, 0.084], [-0.05, 0.066], [-0.13, 0.036], [-0.2, 0], [-0.235, -0.027]])
export const SPINE = table([[0.96, 0], [0.92, 0.05], [0.7, 0.05], [0.68, 0.075], [0.635, 0.098], [0.6, 0.1], [0.56, 0.12], [0.455, 0.122], [0.435, 0.145], [0.385, 0.145], [0.38, 0.13], [0.325, 0.126], [0.29, 0.12], [0.1, 0.104], [-0.05, 0.08], [-0.15, 0.045], [-0.235, 0.018], [-0.765, 0.018]])
/** The hump ends at the side rails: half width at its top and foot, by x (CHART, plan: the rails' inner faces). */
export const HUMP_Z = table([[0.42, 0.36], [0.385, 0.385], [0.34, 0.41], [0.3, 0.428], [-0.24, 0.43]])
/**
 * Channel along the right side for the exhaust, behind the tank member. PHOTO (US car, camera fit, about 10 mm): the right footwell ends 0.1 m further in than the left one. EST: its height.
 */
export const CHANNEL = { x: [-0.2, -0.29], inner: table([[-0.24, 0.496], [-0.37, 0.49], [-0.48, 0.456], [-0.7, 0.453]]), roof: CHART_BASE + 0.03, w: 0.03 }
/**
 * Shapes pressed into the floor pan. CHART = Honda's frame repair chart, both views (x = 1.225 - mm / 1000, heights from CHART_BASE).
 * tunnel: CHART for its sides (z -0.10 to 0.06) and its height, see SPINE. It covers the catalyst in front and the filler pipe behind the tank.
 * well: spare wheel well, CHART for the front edge, the two rings (radii 0.31 and 0.205) and the 55 mm offset to the left; depth CHART (73 mm above the base line, scaled).
 * ribs, discs: positions CHART, heights EST. The seat step itself follows FLOOR, see there.
 */
export const PRESS = {
  tunnel: { top: 0.085, foot: 0.125, rear: -0.765, front: 0.96 },
  well: { x: -1.335, z: -0.055, r: 0.31, inner: 0.262, floor: CHART_BASE + 0.073, rear: -1.65, ring: 0.205 },
  /** flat-topped fore and aft ribs in the steel of the rear footwells, five left and four right, rounded at the rear: [z of its middle, front end, rear end].
   *  PHOTO (two underside photos of a 2006 US car, about 10 mm). EST: which way they are pressed, and h. `w` half width, `edge` width of its sloping side */
  ribs: { at: [[-0.532, -0.236, -0.61], [-0.462, -0.236, -0.64], [-0.386, -0.4, -0.53], [-0.3165, -0.236, -0.645], [-0.25, -0.236, -0.645], [0.183, -0.236, -0.62], [0.2505, -0.236, -0.645], [0.318, -0.236, -0.565], [0.3845, -0.4, -0.56]] as V3[], w: 0.0165, edge: 0.007, h: 0.006 },
  /** short ribs across the tunnel's foot in the rear footwells, standing down from the steel. PHOTO, height EST: x of each, z from and to */
  swages: { x: [-0.515, -0.575], z: [0.09, 0.15], h: 0.004 },
  /** low step along the front floor beside each sill. PHOTO: its line; height EST */
  step: { x: [0.44, 0.56], z: 0.578, h: 0.003 },
  /** ribs across the boot floor either side of the well: [x, z from, z to] */
  cross: [[-1.291, 0.29, 0.44], [-1.585, 0.27, 0.44], [-1.306, -0.4, -0.47], [-1.497, -0.4, -0.47], [-1.587, -0.4, -0.47]] as V3[],
  /** pressings only the steel has; the carpet bridges them. Dishes round Honda's locating holes n and t: x, z, radius of the flat, height of the flat (CHART) */
  dishes: [[-0.37, 0.38, 0.022, CHART_BASE - 0.054], [-0.37, -0.38, 0.022, CHART_BASE - 0.054], [-1.115, 0.336, 0.022, CHART_BASE + 0.164]],
  /** two raised pads in the well under the wheel's bracket (PHOTO, a 2008 car, and CHART): z */
  pads: [0.0, -0.122],
  /** raised ribs that run out over the rolled edge of the wheel well: [degrees from straight ahead, + to the right; half width; outer end from the well's middle].
   *  PHOTO (a 2008 UK 1.4 SE, read against the spare wheel's outline, about 4 degrees): only these five are in view, so there may be more. EST: h, and that they are raised */
  wellRibs: { at: [[-64, 0.016, 0.375], [-42, 0.016, 0.375], [38, 0.011, 0.335], [51, 0.011, 0.335], [63, 0.011, 0.335]] as V3[], h: 0.005 },
  /** wall beside the rear footwell, drawn in at the rear corner over the front end of the rear side rail. Inner edge by x: PHOTO (left side of a 2007 US car from below, about 15 mm); height CHART */
  side: { x: [-0.3, -0.6, -0.76], z: [0.647, 0.645, 0.594], y: CHART_BASE + 0.114 },
  discs: [[0.242, 0.302, 0.085], [0.242, -0.338, 0.085]] as V3[], // the third circle in the chart is the opening over the fuel pump: pumpCover.ts
  /** the carpet lies over that cover and the lead on it: x, z, radius where the rise starts to fall and where it ends, height (EST) */
  overPump: [0.192, 0, 0.076, 0.086, 0.003],
}
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const SIDE_W = 0.024
/** The tunnel carried on up the toe board over the front exhaust pipe. PHOTO (workshop manual for the 1.4, left-hand drive) shows it; its depth, about 35 mm square to the board, and its width are EST. */
export const TOE_RELIEF = { x: 1.085, z: [0.05, 0.085], lift: 0.061 }
/** Top edge of the step beside the rear footwell. */
const sideEdge = (x: number) => { const S = PRESS.side, i = x > S.x[1] ? 1 : 2, t = Math.min(1, Math.max(0, (S.x[i - 1] - x) / (S.x[i - 1] - S.x[i]))); return S.z[i - 1] + (S.z[i] - S.z[i - 1]) * t }
/** Moves the mesh's columns so that four of them follow that step instead of cutting across it. `w` half width of the row, `d` spacing of the columns. */
function column(x: number, z: number, w: number, d: number) {
  if (x >= PRESS.side.x[0] || x < -0.79) return z
  const a = Math.abs(z), c = Math.round(PRESS.side.z[2] / d) * d, e = Math.min(sideEdge(x), w - 0.004), k = [0, 0.44, c - 3 * d, c, w], v = [0, 0.44, e - SIDE_W, e, w]
  for (let i = 1; i < 5; i++) if (a <= k[i] + 1e-9) return Math.sign(z) * (v[i - 1] + ((v[i] - v[i - 1]) * (a - k[i - 1])) / (k[i] - k[i - 1]))
  return z
}
/** Height of the pressed floor at a point. */
export function floorTop(x: number, z: number, steel = true) {
  const { tunnel: T, well: W, ribs: R } = PRESS; let y = roundAt(x)
  if (x < 0.42 && x > -0.24) { const e = HUMP_Z(x); y = Math.max(y, y + (CHART_BASE + HUMP(x) - y) * (1 - ease(e - 0.03, e, Math.abs(z)))) }
  if (x < T.front && x > T.rear) y = Math.max(y, y + (CHART_BASE + SPINE(x) - y) * (1 - ease(T.top, T.foot, Math.abs(z)))) // below the roof only
  if (x > 0.86) y += TOE_RELIEF.lift * (1 - ease(TOE_RELIEF.z[0], TOE_RELIEF.z[1], Math.abs(z))) * ease(0.86, 0.905, x) * ease(TOE_RELIEF.x, TOE_RELIEF.x - 0.03, x)
  if (x < -0.98) {
    // round at the front, straight sided to the rear
    const dx = Math.max(0, x - W.x), d = Math.hypot(dx, z - W.z)
    let rib = 0
    if (steel && x > W.x - 0.02 && d > W.inner && d < 0.4) for (const [deg, w, end] of PRESS.wellRibs.at) { const a = (deg * Math.PI) / 180, u = dx * Math.cos(a) + (z - W.z) * Math.sin(a), v = Math.abs((z - W.z) * Math.cos(a) - dx * Math.sin(a)); if (u > 0) rib = Math.max(rib, (1 - ease(w * 0.35, w, v)) * ease(W.inner, W.inner + 0.012, d) * (1 - ease(end - 0.015, end, d))) }
    const wall = 1 - ease(W.inner, W.r, d + rib * PRESS.wellRibs.h); y += rib * PRESS.wellRibs.h * (1 - wall); y -= (y - W.floor) * wall * ease(W.rear - 0.03, W.rear + 0.03, x)
    if (d < W.inner && x > W.rear + 0.04) y += 0.006 * Math.exp(-(((d - W.ring) / 0.008) ** 2))
  }
  if (z > 0.4 && x < CHANNEL.x[0] && x > -0.79) { const e = CHANNEL.inner(x); y = Math.max(y, y + (CHANNEL.roof - y) * ease(e - CHANNEL.w, e, z) * ease(CHANNEL.x[0], CHANNEL.x[1], x)) }
  if (x < PRESS.side.x[0] && x > -0.79) { const e = sideEdge(x); y = Math.max(y, y + (PRESS.side.y - y) * ease(e - SIDE_W, e, Math.abs(z)) * ease(PRESS.side.x[0], PRESS.side.x[1], x)) }
  if (!steel) { const [cx, cz, a, b, h] = PRESS.overPump, d = Math.hypot(x - cx, z - cz); if (d < b) y += h * (1 - ease(a, b, d)) }
  if (!steel && x < -0.634 && x > -0.81) y = Math.max(y, y + (0.395 - ((-0.68 - Math.min(x, -0.68)) * -0.05) - y) * ease(-0.634, -0.68, x)) // the carpet stands clear of the steel at the heel step (PHOTO, Honda's side view with the cushions up: top edge at x -0.68, 0.02 either way)
  if (steel) {
    for (const [cx, cz, r, h] of PRESS.dishes) { const d = Math.hypot(x - cx, z - cz); if (d < r + 0.02) y += (h - y) * (1 - ease(r, r + 0.02, d)) }
    if (x < -0.225 && x > -0.66) {
      for (const [c, a, b] of R.at) if (Math.abs(z - c) < R.w) { const over = Math.max(0, x - (a - R.w), b + R.w - x), d = Math.hypot(over, z - c); y += R.h * (1 - ease(R.w - R.edge, R.w, d)) }
      const S = PRESS.swages, a = Math.abs(z); for (const c of S.x) y -= S.h * (1 - ease(0.002, 0.008, Math.abs(x - c))) * ease(S.z[0] - 0.015, S.z[0], a) * (1 - ease(S.z[1] - 0.015, S.z[1], a))
    }
    { const S = PRESS.step; if (x > S.x[0] - 0.03 && x < S.x[1]) y += S.h * ease(S.z - 0.005, S.z + 0.005, Math.abs(z)) * (1 - ease(S.z + 0.045, S.z + 0.06, Math.abs(z))) * ease(S.x[0] - 0.03, S.x[0], x) * (1 - ease(S.x[1] - 0.012, S.x[1], x)) }
    if (x < -1.41 && x > -1.62) for (const c of PRESS.pads) y += 0.004 * (1 - ease(0.03, 0.038, Math.abs(z - c))) * ease(-1.41, -1.42, x) * ease(-1.62, -1.61, x)
  }
  for (const [cx, a, b] of PRESS.cross) y += 0.003 * (1 - ease(0.006, 0.015, Math.abs(x - cx))) * (1 - ease(Math.abs(b - a) / 2 - 0.012, Math.abs(b - a) / 2, Math.abs(z - (a + b) / 2)))
  for (const [cx, cz, r] of PRESS.discs) { const d = Math.hypot(x - cx, z - cz); y += 0.004 * (1 - ease(r - 0.008, r, d)) - 0.003 * (1 - ease(r * 0.62, r * 0.72, d)) }
  return y
}
/** Height at which a round pipe or lead of radius d just touches the pressed floor from above (up 1) or below (-1), on slopes and in corners too. */
export function rest(x: number, z: number, d: number, up: 1 | -1) {
  let y = floorTop(x, z) + up * d
  for (let i = 0; i < 8; i++) for (const t of [0.5, 0.87]) { const q = floorTop(x + d * t * Math.cos((i * PI) / 4), z + d * t * Math.sin((i * PI) / 4)) + up * d * Math.sqrt(1 - t * t); y = up > 0 ? Math.max(y, q) : Math.min(y, q) }
  return y
}
/** Top of the flange along the sill */
export const EDGE = 0.256
/** The carpet stops at the bulkhead's box over the exhaust manifold: BAY.recess in bay/layout.ts, plus a few millimetres. */
const MANIFOLD_BOX = { x: 1.0635, z: [-0.055, 0.305] }
/** Ahead of this the front wheel housings narrow the floor (arch.ts). */
const ARCH_X = 0.853
/** Floor pan as pressed. `rear` cuts it off behind that x, for the carpet. */
export function floorGeo(dy = 0, skirt = true, rear = -1.72, coarse = 1) {
  const HALF = skirt ? 0.6538 : 0.652 // the steel ends at the sill's inner wall (frame/layout); the carpet ends under the sill trims (interior/Shell.tsx)
  const p: number[] = [], uv: number[] = [], idx: number[] = [], xs = new Set<number>(), step = 0.0105 * coarse
  for (const [x] of FLOOR) if (x >= rear) xs.add(x)
  const bends = BENDS.flatMap(({ x, w }) => [-1, -0.5, 0.5, 1].map(k => x + k * w)).filter(x => x > rear); bends.forEach(x => xs.add(x))
  for (let x = rear; x < FLOOR[0][0]; x += step) if (!FLOOR.some(([q]) => Math.abs(q - x) < step * 0.35) && !bends.some(q => Math.abs(q - x) < step * 0.3)) xs.add(x)
  // rows along the upper and lower edges of the shaft's opening
  const H = SHAFT_HOLE, [[ax, ay], [bx, by]] = [FLOOR[1], FLOOR[2]], hole = [1, -1].map(q => ax + (bx - ax) * (H.t + (q * H.half) / Math.hypot(bx - ax, by - ay)))
  if (rear < hole[0]) hole.forEach(x => xs.add(x))
  const X = [...xs].sort((a, b) => b - a), wide = (x: number) => (x > ARCH_X ? Math.min(HALF, housingZ(x) + (skirt ? 0.0015 : -0.003)) : x > -0.86 ? HALF : 0.53), n = 124 / coarse
  const rows: number[] = [] // [x, half width] pairs: the width jumps where the wheel arches start
  X.forEach((x, i) => { rows.push(x, wide(x)); if (i < X.length - 1 && Math.abs(wide(X[i + 1]) - wide(x)) > 0.03) rows.push(x > 0 ? x : X[i + 1], x > 0 ? wide(X[i + 1]) : wide(x)) })
  for (let i = 0; i < rows.length; i += 2) for (let j = 0; j <= n; j++) {
    const x = rows[i], z = column(x, ((j / n) * 2 - 1) * rows[i + 1], rows[i + 1], (2 * rows[i + 1]) / n), k = (i / 2) * (n + 1) + j; p.push(x, floorTop(x, z, skirt) + dy, z); uv.push(x, z)
    const open = i > 0 && Math.abs(z - rows[i + 1] / n - H.z) < H.half && (x + rows[i - 2]) / 2 > hole[0] && (x + rows[i - 2]) / 2 < hole[1]
    const boxed = !skirt && i > 0 && rows[i - 2] > MANIFOLD_BOX.x && z > MANIFOLD_BOX.z[0] && z - (2 * rows[i + 1]) / n < MANIFOLD_BOX.z[1]
    if (i && j && !open && !boxed && rows[i] !== rows[i - 2]) idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
  }
  const quad = (q: V3[]) => { const s = p.length / 3; q.forEach(v => { p.push(...v); uv.push(v[0], v[1]) }); idx.push(s, s + 1, s + 2, s, s + 2, s + 3) }
  if (skirt) for (let i = 1; i < FLOOR.length; i++) {
    const [x0, y0, v0] = FLOOR[i - 1], [x1, y1, v1] = FLOOR[i], w0 = Math.min(v0, HALF), w1 = Math.min(v1, HALF), lo = i === 1 ? 0.41 : x1 < -0.7 ? 0.37 : 0.236 // short under the top of the toe board, none beside its slope: the track rods and anti-roll bar pass there
    if (x0 !== x1 && x0 > -0.8 && i !== 2) for (const s of [-1, 1]) quad([[x0, y0, s * w0], [x1, y1, s * w1], [x1, Math.min(y1, lo), s * w1], [x0, Math.min(y0, lo), s * w0]])
  }
  // edge turned up against the sill's inner wall where the floor lies lower than the sill (PICTURE: a flange runs along each side; its height is EST)
  if (skirt) for (let i = 1; i < X.length; i++) { const [a, b] = [X[i - 1], X[i]], ya = floorTop(a, HALF), yb = floorTop(b, HALF); if (a <= ARCH_X && b >= -0.79 && Math.min(ya, yb) < EDGE) for (const s of [-1, 1]) quad([[a, ya, s * HALF], [b, yb, s * HALF], [b, Math.max(yb, EDGE), s * HALF], [a, Math.max(ya, EDGE), s * HALF]]) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Wheel arch liner on the right side: its outer edge stops just inside the body skin all the way round. Angles from straight down at the front. */
export function linerGeo(ax: number, ay: number, r: number, from: number, to: number, skinZ: (x: number, y: number) => number, inner = 0.455) {
  const p: number[] = [], idx: number[] = [], n = 72
  for (let i = 0; i <= n; i++) {
    const t = from + ((to - from) * i) / n, x = ax + Math.sin(t) * r, y = ay - Math.cos(t) * r
    p.push(x, y, inner, x, y, skinZ(x, Math.max(y, 0.24)) - 0.02)
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k, k - 1, k + 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

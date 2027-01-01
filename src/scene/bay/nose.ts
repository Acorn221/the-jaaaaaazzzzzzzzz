/**
 * Steel of the front end: the panel over the radiator with its corners and the straps beside the lamps, the lamp support panels, the upper rails under the wings,
 * the sides of the radiator frame, its lower tray and centre stay, and the bumper beam. The frame view and the engine bay draw these same shapes.
 * SOLVED   = cameras of four photos worked out together: a 2006 1.4 (left-hand drive), an Australian i-DSI and two of a Japanese GD1 with a lamp and the bumper off.
 *            Good to about 5 mm across the car and 10 to 15 mm fore and aft and in height. None of them is a UK 2008 car.
 * DRAWING  = Honda's parts drawing "front bulkhead" and its body-in-white picture, for which pieces there are and their form.
 * CHART    = Honda's frame repair chart: rails 913 apart, their heights and where they end.
 * EST      = every sheet's section that no photo shows, flange widths, folds, small holes.
 */
import * as THREE from 'three'
import { cut, join, mirror, refine, topY, type Mesh } from '../../geo/body'
import { finish } from '../frame/mesh'
import { RAIL } from '../frame/rail'
import { merge } from '../chassis/geo'
import type { V3 } from './layout'
import { edgeZ } from './panels'
import { soften } from './sheet'

const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const line = (p: [number, number][]) => (v: number) => { for (let i = 1; i < p.length; i++) if (v <= p[i][0]) { const t = Math.max(0, (v - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t } return p[p.length - 1][1] }
/** Sheet through rows of points. Its front follows the winding: rows along a, points along b, face a x b, or the other side with `flip`. */
function strip(rows: V3[][], flip = false): Mesh {
  const w = rows[0].length, m: Mesh = { p: rows.flat(2), n: rows.flat().flatMap(() => [0, 1, 0]), i: [] }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; flip ? m.i.push(a, a + 1, b, b, a + 1, b + 1) : m.i.push(a, b, a + 1, b, b + 1, a + 1) }
  return m
}
const pair = (m: Mesh) => join(m, mirror(m))
const round = (m: Mesh, near: (x: number, y: number, z: number) => boolean, f: (x: number, y: number, z: number) => number, n = 2) => cut(refine(m, near, n), f).outside

/** Height of the panel's flat top and of the strap beside the lamp. SOLVED: bump stop, large hole, lamp arm's bolt, rear hole. The lamp's arm sits on it at x 1.615, where it lies about 5 mm below the photos' value. */
export const TOP = line([[1.385, 0.8552], [1.405, 0.8545], [1.415, 0.8415], [1.436, 0.832], [1.532, 0.8], [1.585, 0.782], [1.618, 0.7665], [1.63, 0.766], [1.65, 0.7655], [1.664, 0.753], [1.68, 0.742], [1.715, 0.722], [1.8, 0.719]])
/** The ledge along the front, where the bumper's top lies: height at the middle. It falls 15 mm to the corners, EST, to stay under the shut bonnet. */
export const LEDGE = 0.69
/** Half width of the opening for the lock, at the panel's rear edge. */
const NOTCH = 0.046
/**
 * Plan of the panel, from the middle round the corner and back along the lamp: inner edge, top of the step, front or outer edge, height of the ledge. SOLVED.
 * MEASURED: inner edge from x 1.70 to 1.52 in six views of four cars, both sides alike within 4 mm; the plate under the lamp's arm reaches z 0.517 at x 1.596.
 * EST: the outer edge elsewhere beside the lamp stops 2 mm short of the lamp's own flange; behind the arm the photos' hole says it runs about 10 mm further out.
 */
type Row = [ix: number, iz: number, sx: number, sz: number, fx: number, fz: number, y: number]
const PLAN: Row[] = [
  [1.712, 0, 1.757, 0, 1.792, 0, LEDGE], [1.712, 0.1, 1.757, 0.1, 1.791, 0.1, LEDGE], [1.712, 0.2, 1.758, 0.2, 1.789, 0.2, LEDGE], [1.709, 0.3, 1.757, 0.3, 1.784, 0.3, 0.686], [1.701, 0.36, 1.752, 0.363, 1.78, 0.37, 0.682],
  [1.694, 0.4, 1.741, 0.402, 1.778, 0.41, 0.678], [1.6848, 0.434, 1.7245, 0.4305, 1.776, 0.437, 0.6745], [1.673, 0.454, 1.711, 0.4455, 1.752, 0.4425, 0.686], [1.6573, 0.4679, 1.696, 0.4595, 1.702, 0.463, 0.716],
  [1.6408, 0.4729, 1.678, 0.4735, 1.681, 0.4765, 0.734], [1.6253, 0.4737, 1.653, 0.486, 1.655, 0.4885, 0.75], [1.6118, 0.4717, 1.628, 0.5005, 1.6295, 0.5035, 0.757], [1.5989, 0.4755, 1.602, 0.5135, 1.603, 0.5165, 0.767], [1.5754, 0.4952, 1.584, 0.514, 1.585, 0.517, 0.773],
  [1.5491, 0.514, 1.56, 0.5345, 1.5615, 0.5375, 0.78], [1.5296, 0.5273, 1.537, 0.544, 1.538, 0.547, 0.787], [1.493, 0.546, 1.493, 0.566, 1.4945, 0.569, 0.803], [1.436, 0.568, 1.437, 0.5925, 1.4385, 0.5955, 0.822], [1.4, 0.59, 1.4, 0.623, 1.4015, 0.626, 0.845], [1.386, 0.598, 1.386, 0.63, 1.387, 0.633, 0.85],
]
const track = (() => {
  // even steps along the middle of the panel
  const at = [0]; for (let i = 1; i < PLAN.length; i++) at.push(at[i - 1] + Math.hypot(PLAN[i][2] - PLAN[i - 1][2], PLAN[i][3] - PLAN[i - 1][3], (PLAN[i][0] - PLAN[i - 1][0]) / 2, (PLAN[i][1] - PLAN[i - 1][1]) / 2))
  const long = at[at.length - 1]
  return { long, row: (d: number): Row => {
    let i = 1; while (i < PLAN.length - 1 && at[i] < d) i++
    const t = (d - at[i - 1]) / (at[i] - at[i - 1]), P = (k: number) => PLAN[Math.max(0, Math.min(PLAN.length - 1, k))], h = at[i] - at[i - 1], ha = i > 1 ? at[i - 1] - at[i - 2] : h, hb = i < PLAN.length - 1 ? at[i + 1] - at[i] : h
    return P(i).map((b, k) => { // slopes limited, so that the curve never swings past its points
      const a = P(i - 1)[k], s = (b - a) / h, s0 = i > 1 ? (a - P(i - 2)[k]) / ha : i === 1 && k % 2 === 0 ? 0 : s, s1 = i < PLAN.length - 1 ? (P(i + 1)[k] - b) / hb : s, lim = (u: number, v: number) => (u * v <= 0 ? 0 : (2 * u * v) / (u + v)), m0 = lim(s0, s) * h, m1 = lim(s, s1) * h
      return a + (b - a) * t * t * (3 - 2 * t) + m0 * t * (1 - t) ** 2 - m1 * t * t * (1 - t)
    }) as Row
  } }
})()
/** Front edge of the panel at z, and the height its ledge is measured from (7 mm above it). */
const ledge = PLAN.slice(0, 7)
export const frontX = (z: number) => line(ledge.map(r => [r[5], r[4]]))(Math.abs(z))
export const ledgeY = (z: number) => line(ledge.map(r => [r[5], r[6]]))(Math.abs(z))
export const panelY = (z: number) => ledgeY(z) + 0.007
/** Foot of the step at z: the ledge is flat from here to `frontX`. */
export const stepX = (z: number) => line(ledge.map(r => [r[3], r[2]]))(Math.abs(z)) + 0.0105
/** Point on the panel, `u` from its front edge (0) to its rear edge (1), out to z 0.43 either side. */
export const onPanel = (u: number, z: number, up = 0): V3 => {
  const a = Math.abs(z), f = frontX(z), i = line(ledge.map(r => [r[1], r[0]]))(a), s = line(ledge.map(r => [r[3], r[2]]))(a), x = f + (i - f) * u
  return [x, (x > s ? ledgeY(z) : TOP(x)) + up, z]
}
/** Point on the strap beside the lamp at x, v from its inner to its outer edge. */
export const onStrap = (x: number, v: number, s: number, up = 0): V3 => {
  const q = PLAN.slice(8).reverse(), a = line(q.map(r => [r[0], r[1]]))(x), b = line(q.map(r => [r[2], r[3]]))(x)
  return [x, TOP(x) + up, s * (a + (b - a) * v)]
}

/** The panel over the radiator in one piece with both straps, from the wing's end on one side to the other. */
export function upperPanel(): THREE.BufferGeometry {
  const side = [0, 0.022, 0.0445, NOTCH + 0.0005, ...range(0.0475, track.long, 58)], ds = [...side.slice(1).reverse().map(d => -d), ...side]
  const rows = ds.map(d => {
    const s = d < 0 ? -1 : 1, D = Math.abs(d), [ix0, iz, sx, sz, fx, fz, y] = track.row(D), notch = D < NOTCH, ix = notch ? 1.7495 : ix0
    const yt = TOP(sx) - 0.004 * Math.exp(-(((sx - 1.615) / 0.02) ** 2)) * (sz > 0.48 ? 1 : 0) /* the edge dips under the lamp's arm, EST */, yi = TOP(ix0), lx = sx - ix0, lz = sz - iz, l = Math.hypot(lx, lz), ux = lx / l, uz = lz / l, o = Math.hypot(fx - sx, fz - sz), ox = (fx - sx) / o, oz = (fz - sz) / o
    const k = ss(0.012, 0.024, o), foot = 0.0045 * k // the step stands on the ledge; it fades out round the corner
    const lip = 0.012 + 0.008 * k, deep = notch ? 0.014 : 0.012 + 0.03 * ss(1.695, 1.68, ix0) * ss(1.598, 1.612, ix0) // PHOTO: a deeper wall round the corner, with a flange at its foot
    const flange = notch || (d > 0 && ix0 > 1.59 && ix0 < 1.683) /* room for the washer bottle's neck */ ? 0.002 : 0.002 + 0.011 * ss(1.695, 1.68, ix0) * ss(1.598, 1.612, ix0)
    const pts: V3[] = [[fx, y - lip, fz], [fx, y - 0.0015, fz], [fx - ox * 0.003 * k, y, fz - oz * 0.003 * k], [sx + ox * foot * 1.6, y + (yt - y) * 0.02 * k, sz + oz * foot * 1.6], [sx + ox * foot * 0.6, y + (yt - y) * 0.55, sz + oz * foot * 0.6], [sx, yt - 0.002, sz], [sx - ux * 0.004, yt, sz - uz * 0.004],
      ...[0.28, 0.5, 0.72].map((t): V3 => [sx + (ix - sx) * t, yt + (yi - yt) * t, sz + (iz - sz) * t]), [ix + ux * 0.004, yi, iz + uz * 0.004], [ix, yi - 0.003, iz], [ix - ux * 0.001, yi - deep, iz - uz * 0.001], [ix - ux * flange, yi - deep - 0.0015, iz - uz * flange]]
    return soften(pts, 1).map(([a, b, c]): V3 => [a, b, c * s])
  })
  return withUv(finish(strip(rows, true), 0.7))
}
/** Plain texture coordinates, so that these can be merged with other bay shapes. */
function withUv(g: THREE.BufferGeometry) {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2); for (let k = 0; k < p.count; k++) { uv[k * 2] = p.getX(k); uv[k * 2 + 1] = p.getY(k) + p.getZ(k) }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g
}

/** Panel under the strap, behind and below the lamp, with one large opening. PHOTO (lamp off) for its presence and the three-cornered opening; its depth and lower edge EST.
    Keep about 4 mm from the ABS unit beside the right lamp: control unit x 1.507-1.607, y 0.610-0.701, z 0.44-0.505; its plug x 1.57-1.60, y 0.635-0.69, z 0.40-0.45. */
const FOOT_Z = line([[1.392, 0.7], [1.41, 0.672], [1.435, 0.636], [1.5, 0.585], [1.55, 0.54], [1.6, 0.5], [1.655, 0.47]]), MID_Z = line([[1.392, 0.655], [1.41, 0.64], [1.435, 0.62], [1.47, 0.598], [1.49, 0.565], [1.51, 0.546], [1.55, 0.518], [1.585, 0.496], [1.605, 0.464], [1.655, 0.459]]) /* clear of the lamp's housing */, arch = (x: number) => 0.312 + Math.sqrt(Math.max(0, 0.386 ** 2 - (x - 1.226) ** 2))
export function lampPanel(): THREE.BufferGeometry {
  const q = PLAN.slice(8).reverse(), oz = line(q.map(r => [r[4], r[5]])), foot = (x: number) => Math.max(0.6 + 0.045 * ss(1.592, 1.606, x) /* way through for the loom, EST */, arch(x) + 0.006), head = (x: number) => TOP(x) - 0.018
  const rows = range(1.638, 1.392, 26).map(x => { const zt = oz(x) - 0.0015, zb = FOOT_Z(x), yt = head(x), yb = foot(x); return [...range(0, 1, 18).map((v): V3 => [x, yt + (yb - yt) * v, zt + (MID_Z(x) - zt) * ss(0, 0.32, v) + (zb - MID_Z(x)) * ss(0.7, 1, v)]), [x, yb - 0.003, zb + 0.012] as V3] })
  const V = (x: number, y: number) => (head(x) - y) / (head(x) - foot(x)), inside = (x: number, y: number) => { const v = V(x, y), a = (1.625 - x) / 0.2; return Math.max((0.2 - v) * 0.2, (v - 0.84) * 0.2, (0.02 - a) * 0.2, (a - 0.93) * 0.2, (v - 0.32 - 1.6 * a) * 0.1) }
  const m = cut(refine(strip(rows), (x, y) => Math.abs(inside(x, y)) < 0.012, 1), (x, y) => inside(x, y)).outside
  // turned edge round the opening is left to the sheet's own thickness: a second skin 1.2 mm behind it
  return withUv(finish(pair(m), 0.7))
}
/** Seat for the lamp's rear bolt: a raised round boss on the end of the strap. PHOTO for its form; place from the lamp. */
const boss = (s: number) => new THREE.LatheGeometry([[0.0172, -0.012], [0.0158, -0.003], [0.0142, -0.0004], [0.013, 0], [0.0036, 0], [0.0034, -0.003]].map(([r, y]) => new THREE.Vector2(r, y)), 28).translate(1.402, 0.8555, s * 0.61)
export const bosses = () => [-1, 1].map(boss)

/**
 * Upper rail ("member, wheelhouse" in Honda's list) under the wing: a wide sloping panel from the windscreen pillar to the lamp. PHOTO (wing off) for its form, the large dished
 * hole near the pillar and its width, about 0.2 m there and 0.1 m by the tower. EST: section, slope, small holes.
 */
export function upperRail(): THREE.BufferGeometry {
  const X0 = 0.91, X1 = 1.395, out = line([[0.91, 0.764], [1.0, 0.769], [1.1, 0.765], [1.25, 0.744], [1.395, 0.7]]), D: V3 = [0.985, 0, 0.062]
  const rows = range(X1, X0, 32).map(x => {
    const e = edgeZ(Math.max(x, 1.12)) + 0.032 * ss(1.21, 1.1, x) /* past the end of the cowl */, y0 = topY(x, Math.min(e, 0.69)) - 0.0355 - 0.043 * ss(1.09, 0.94, x) /* under the skin at the pillar */, w = out(x) - e + 0.006, skin = (z: number) => { try { return topY(x, z) } catch { return 9 } }
    const pts = range(0, 1, 13).map((v): V3 => { const z = e - 0.006 + w * v, r = Math.hypot(x - D[0], w * v - D[2]); return [x, Math.min(y0 - 0.0015 - 0.05 * v ** 1.4, skin(z) - 0.03) - 0.006 * ss(0.036, 0.024, r), z] })
    // the outer edge turns down; towards the lamp it grows into the wall that carries the lamp support panel
    const [, y, z] = pts[pts.length - 1], low = Math.max(arch(x) + 0.006, y - 0.03 - 0.2 * ss(1.2, 1.395, x)); return [...pts, [x, y - 0.006, z + 0.003], ...[0.35, 0.7, 1].map((t): V3 => [x, y - 0.006 + (low - y + 0.006) * t, z + 0.004 - 0.004 * t * ss(1.3, 1.395, x)])] as V3[]
  })
  // closing plate behind the lamp, from the end of this rail to the support panel's rear edge
  const n = 16, end = rows[0].slice(0, n - 2), zt = PLAN[PLAN.length - 2][5] + 0.004, plate = strip(range(0, 1, 8).map(t => end.map(([, y, z], j): V3 => { const v = j / (end.length - 1), q: V3 = [1.3925, (TOP(1.392) - 0.018) * (1 - v) + (arch(1.392) + 0.006) * v, zt + (0.7 - zt) * v]; return [1.394, y + (q[1] - y) * t, z + (q[2] - z) * t] })), true)
  // PHOTO: the lamp's loom comes through here. Size and place of the opening set by the loom, EST
  const wire = (_x: number, y: number, z: number) => Math.hypot(y - 0.77, z - 0.65) - 0.021, way = cut(refine(plate, (x, y, z) => Math.abs(wire(x, y, z)) < 0.012, 2), wire).outside
  let m = strip(rows)
  const at = (hx: number, d: number, r: number) => { const z0 = edgeZ(Math.max(hx, 1.12)) + 0.032 * ss(1.21, 1.1, hx) - 0.006 + d; m = round(m, (x, _y, z) => Math.abs(Math.hypot(x - hx, z - z0) - r) < 0.007, (x, _y, z) => Math.hypot(x - hx, z - z0) - r) }
  at(D[0], D[2], 0.011); at(1.06, 0.03, 0.0045); at(1.075, 0.075, 0.0045); at(1.2, 0.045, 0.006); at(1.335, 0.04, 0.0055); m = join(m, way)
  return withUv(finish(pair(m), 0.7))
}

/**
 * Radiator frame. SOLVED: where the sides stand under the panel's corners. DRAWING and PHOTO: deep pressed sides open towards the radiator, a wide shallow tray below that bows forward,
 * and a centre stay that spreads into a V at its top. DERIVED: lower edge about 0.25 m above the ground (Honda's picture). EST: depths, folds, holes.
 */
export function radiatorFrame() {
  const fx = line([[0.24, 1.786], [0.3, 1.791], [0.615, 1.791], [0.655, 1.784], [0.671, 1.772]]), bx = line([[0.24, 1.712], [0.3, 1.702], [0.63, 1.702], [0.671, 1.714]]), zo = line([[0.24, 0.436], [0.3, 0.4245], [0.62, 0.4245], [0.671, 0.4335]]), zi = line([[0.24, 0.372], [0.6, 0.372], [0.671, 0.388]])
  let side = strip([0.244, 0.262, 0.285, 0.31, 0.34, 0.38, 0.42, 0.46, 0.5, 0.54, 0.58, 0.605, 0.63, 0.65, 0.662, 0.671].map(y => {
    const f = fx(y), b = bx(y), o = zo(y), i = zi(y), bead = 0.005 * ss(0.29, 0.31, y) * ss(0.6, 0.57, y)
    return [[f - 0.016, y, i], [f - 0.002, y, i], [f, y, i + 0.003], [f, y, i + 0.016], [f - bead, y, i + 0.022], [f - bead, y, o - 0.018], [f, y, o - 0.012], [f, y, o - 0.003], [f - 0.003, y, o], [f - 0.03, y, o], [f - 0.034, y, o - bead], [b + 0.02, y, o - bead], [b + 0.016, y, o], [b, y, o], [b - 0.001, y, o - 0.013]] as V3[]
  }))
  const web = (hx: number, hy: number, r: number) => { side = round(side, (x, y, z) => z > 0.41 && Math.abs(Math.hypot(x - hx, y - hy) - r) < 0.008, (x, y, z) => Math.max(Math.hypot(x - hx, y - hy) - r, 0.41 - z)) }
  const face = (hz: number, hy: number, r: number) => { side = round(side, (x, y, z) => x > 1.775 && Math.abs(Math.hypot(z - hz, y - hy) - r) < 0.006, (x, y, z) => Math.max(Math.hypot(z - hz, y - hy) - r, 1.775 - x)) }
  web(1.742, 0.32, 0.011); web(1.742, 0.372, 0.007); web(1.742, 0.575, 0.007); web(1.722, 0.628, 0.0155); for (const y of [0.33, 0.4, 0.47, 0.54]) face(0.398, y, 0.0038)
  // Lower crossmember (04603-SAA-G42ZZ, name JUDGED). MEASURED on two photos, 10 mm: front corner, rear corner at its ends, front edge. EST: the floor under the radiator, the wall between, the lip, and that both are one piece
  const cross = (z: number) => { const q = Math.abs(z), f = 1.88 - 0.038 * (q / 0.3985) ** 2, e = ss(0.2, 0.398, q), r = 0.3055 + 0.0225 * e, y = 0.3055 + 0.0035 * e; return ([[1.708, 0.252], [1.708, 0.238], [1.712, 0.234], [1.788, 0.234], [1.795, 0.237], [1.799, 0.244], [1.8, r - 0.006], [1.803, r - 0.001], [1.809, r], [f - 0.006, y + (r - y) * 0.12], [f - 0.0015, y - 0.0015], [f, y - 0.006], [f, y - 0.02]] as const) }
  const ends = [...range(-0.436, -0.3985, 3), ...range(-0.39, 0.39, 38), ...range(0.3985, 0.436, 3)]
  let tray = strip(ends.map(z => { const q = Math.abs(z), up = 0.02 * ss(0.4, 0.436, q), w = cross(Math.min(q, 0.3985)); return w.map(([x, y], k): V3 => k < 5 ? [q > 0.3985 ? Math.min(x, 1.788) : x, y + (k < 5 ? up : 0), z] : [q > 0.3985 ? w[4][0] : x, q > 0.3985 ? w[4][1] + up : y, z]) }))
  // PHOTO: a round pressed mark each side
  for (let k = 0; k < tray.p.length; k += 3) { const d = Math.hypot(tray.p[k] - 1.8345, Math.abs(tray.p[k + 2]) - 0.151); if (tray.p[k + 1] > 0.3) tray.p[k + 1] -= 0.003 * ss(0.014, 0.007, d) }
  const half = line([[0.23, 0.013], [0.56, 0.013], [0.6, 0.02], [0.655, 0.048], [0.684, 0.052]])
  const stay = strip([0.237, 0.3, 0.38, 0.46, 0.54, 0.565, 0.59, 0.61, 0.63, 0.65, 0.67, 0.6855].map(y => { const w = half(y); return ([[-0.006, -w - 0.008], [-0.006, -w], [0, -w + 0.003], [0, -0.4 * w], [-0.003, -0.25 * w], [-0.003, 0.25 * w], [0, 0.4 * w], [0, w - 0.003], [-0.006, w], [-0.006, w + 0.008]] as const).map(([dx, z]): V3 => [1.7905 + dx, y, z]) }))
  // the stay is dark: in photos of 2008 cars nothing painted shows through the grille's middle. JUDGED
  return { sides: withUv(finish(pair(side), 0.6)), cross: withUv(finish(tray, 0.6)), stay: withUv(finish(stay, 0.6)) }
}

/** Bolts of the beam on each rail's end, z and height. SOLVED: z within 5 mm of the chart's rail, 55 mm apart; their height, about 13 mm either way, is set to the rail. */
const BOLTS = [0.443, 0.498], Z = 0.4565
/** Middle of each bolt's head, on the car's right. The marks in data/fixings.ts are checked against these. */
export const BEAM_BOLTS = BOLTS.map(y => [RAIL.front + 0.0107, y, Z] as [number, number, number])
/**
 * Front bumper beam, 71130-SAA-J00. MEASURED on two photos (bumper off, Japanese GD1), 10 to 15 mm: a narrow bar right across, whose top lies back over the rails' ends, and in front of its middle a wide
 * curved plate, about 0.70 m wide, that slopes down to its front edge. That bar and plate are one part is JUDGED. At each end a flat plate on the rail with two bolts one above the other.
 * Lab figures of the US car: about 125 mm tall. EST: the plate's lower edge, the section behind it, the beads.
 */
export function bumperBeam() {
  const end = RAIL.front, zs = [...range(-0.468, -0.39, 5), ...range(-0.382, -0.346, 6), ...range(-0.32, 0.32, 20), ...range(0.346, 0.382, 6), ...range(0.39, 0.468, 5)]
  const bar = strip(zs.map(z => {
    const a = Math.abs(z), w = ss(0.372, 0.349, a), b = end + 0.0004 - 0.0092 * ss(0.41, 0.385, a), y0 = 0.4285 /* above the edge of the bumper's lower opening */, f = end + 0.0014 /* behind the end plates' faces */
    const X = 1.908 - 0.017 * (a / 0.352) ** 2, yl = 0.4745 + 0.0125 * (a / 0.352) ** 2, at = (x: number, y: number, y1: number): V3 => [f + (x - f) * w, y1 + (y - y1) * w, z], mid = (t: number, d: number): V3 => at(end + (X - end) * t + d * 0.55, 0.519 + (yl - 0.519) * t + d, 0.519 - 0.05 * t)
    return [[b, y0 + 0.002, z], [b + 0.0015, y0, z], at(X - 0.012, y0, y0), at(X - 0.0095, y0 + 0.003, y0 + 0.003), at(X - 0.0005, yl - 0.012, 0.445), at(X, yl - 0.004, 0.46), at(X - 0.0015, yl, 0.468), mid(0.72, 0), mid(0.66, 0.0028), mid(0.4, 0.0028), mid(0.34, 0), mid(0.03, 0), [f, 0.521, z], [f, 0.53, z], [1.8455, 0.5385, z], [1.841, 0.5405, z], [1.812, 0.549, z], [1.81, 0.548, z], [1.81, 0.546, z], [1.84, 0.5375, z], [b, 0.532, z], [b, y0 + 0.002, z]] as V3[]
  }), true)
  const plate = [-1, 1].map(s => new THREE.BoxGeometry(0.003, 0.104, 0.066).translate(end + 0.0017, 0.4805, s * 0.4525))
  const bolts = [-1, 1].flatMap(s => BOLTS.flatMap(y => [new THREE.CylinderGeometry(0.0085, 0.0085, 0.0016, 20).rotateZ(Math.PI / 2).translate(end + 0.004, y, s * Z), new THREE.CylinderGeometry(0.0062, 0.0062, 0.006, 6).rotateZ(Math.PI / 2).translate(end + 0.0077, y, s * Z)]))
  return { beam: withUv(finish(bar, 0.6)), plates: plate, bolts }
}

/** Everything here, for the shape worker. */
export function buildNose() {
  const f = radiatorFrame(), b = bumperBeam()
  return { panel: merge([upperPanel(), ...bosses()]), lamp: lampPanel(), rail: upperRail(), sides: f.sides, cross: f.cross, stay: f.stay, beam: merge([b.beam, ...b.plates]), bolts: merge(b.bolts) }
}

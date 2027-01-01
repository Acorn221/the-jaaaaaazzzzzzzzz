import * as THREE from 'three'
import { cut, FIELDS, join, openingAt, polySD, refine, round, tailX, toGeometry, type Mesh } from '../../geo/body'
import { AXIS } from './hinges'
import { clamp, facing, lerp, loft, merge, plate, rbox, rrect, shape, ss, turn, type P2, type V3 } from './geom'

/**
 * Inner steel of the tailgate, its lower trim panel and the parts that show through its openings.
 * DRAWING: workshop manual, "Tailgate Lower Trim Panel" (the bare inside of the lid), "Rear License Trim", "Tailgate Latch", "Tailgate Lock
 *   Cylinder", "Tailgate Support Strut", "Tailgate Adjustment". Which openings, clip holes, screws and mounts there are, and their shapes.
 *   Places come from fitting a camera to the first drawing: about 40 mm. Everything was then moved 30 mm to the right, which centres the latch.
 * PHOTO: UK cars with the lid up: hinge brackets 50 mm wide with an oval hole, at z +-0.295; wiring on the car's right in a ribbed tube.
 * The window surround is bare painted steel: the manual lists a lower trim panel only.
 * EST: all depths (limited by the skin, the seal and the body's flange), flange and hem widths, bend radii, drain holes, bolt sizes, latch case.
 */
const oval = (p: number[][], r: number) => round(p as P2[], r)
const HOLES = {
  centre: oval([[-0.12, 0.745], [0.1, 0.745], [0.105, 0.8], [0.075, 0.832], [-0.095, 0.832], [-0.125, 0.8]], 0.018),
  handle: oval([[-0.15, 0.905], [0.07, 0.905], [0.098, 0.94], [0.092, 0.995], [0.05, 1.016], [-0.12, 1.016], [-0.155, 0.985]], 0.025),
  ovalR: oval([[0.212, 0.752], [0.242, 0.737], [0.36, 0.737], [0.41, 0.75], [0.418, 0.785], [0.395, 0.815], [0.35, 0.815], [0.235, 0.785]], 0.018),
  motor: oval([[0.14, 0.94], [0.17, 0.9], [0.32, 0.886], [0.38, 0.905], [0.395, 0.945], [0.365, 0.985], [0.28, 1.015], [0.17, 1.012]], 0.028),
  left: oval([[-0.205, 0.752], [-0.24, 0.738], [-0.375, 0.742], [-0.402, 0.775], [-0.41, 0.83], [-0.4, 0.88], [-0.34, 0.93], [-0.235, 0.925], [-0.2, 0.88]], 0.035),
}
const RIM = oval([[-0.13, 0.7], [0.13, 0.7], [0.132, 0.795], [0.088, 0.866], [-0.088, 0.866], [-0.132, 0.795]], 0.012)
const CLIPS: P2[] = [[-0.14, 0.672], [-0.07, 0.672], [0.066, 0.672], [0.147, 0.672]] // in the end wall
const SLOT = 0.052, POCKET = [0.175, 0.295], WALL = [0.66, 0.672], TOP = [1.02, 1.036]
const DRAINS: P2[] = [[-0.29, 0.643], [-0.17, 0.634], [0.17, 0.634], [0.29, 0.643]], TAB: P2 = [0.405, 0.712]

/** Skin of the tail in 10 mm steps and smooth between, extended past its edges: tracing it at every point would be slow. */
let smoothed = false
const TAIL = { y0: 0.57, d: 0.01, nz: 69, ny: 91, x: [] as number[] }
function tail(y: number, z: number) {
  const { y0, d, nz, ny, x } = TAIL
  if (!x.length) for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) {
    const Y = y0 + j * d; let v = NaN; if (Y < 1.456) try { v = tailX(Y, i * d) } catch { /* off the end */ }
    if (!(v < -1.42)) { const a = (k: number) => x[(j - k) * (nz + 1) + i]; v = i && !(Y >= 1.456) ? 2 * x[x.length - 1] - (i > 1 ? x[x.length - 2] : x[x.length - 1]) : 2 * a(1) - a(2) }
    x.push(v)
  }
  if (!smoothed) { smoothed = true; const w = nz + 1, raw = x.slice(); for (let pass = 0; pass < 4; pass++) for (const by of [1, w]) { const q = x.slice(); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) { const k = j * w + i, a = by === 1 ? (i ? k - 1 : k + 1) : j ? k - w : -1, b = by === 1 ? (i < nz ? k + 1 : -1) : j < ny ? k + w : -1; if (a >= 0 && b >= 0) x[k] = (q[a] + 2 * q[k] + q[b]) / 4 } } raw.forEach((v, k) => { const t = ss(0.0006, 0.0002, Math.abs(x[k] - v)); x[k] = lerp(v, x[k], t) }) } // the traced skin ripples by about 0.1 mm, which paint would show
  const u = clamp(Math.abs(z) / d, 0, nz - 0.001), v = clamp((y - y0) / d, 0, ny - 0.001), i = Math.floor(u), j = Math.floor(v), s = u - i, t = v - j
  const at = (a: number, b: number) => x[clamp(b, 0, ny) * (nz + 1) + Math.min(nz, Math.abs(a))], w = (q: number) => [((2 - q) * q - 1) * q / 2, ((3 * q - 5) * q * q + 2) / 2, ((4 - 3 * q) * q + 1) * q / 2, (q - 1) * q * q / 2]
  const a = w(s), b = w(t); let r = 0; for (let m = 0; m < 4; m++) for (let k = 0; k < 4; k++) r += a[k] * b[m] * at(i - 1 + k, j - 1 + m)
  return r
}
/** Way into the car from the skin: straight ahead for the lower box, as if drawn in one press stroke, square to the skin round the window, but steeper beside
    the struts, where the wall up to the seal's land has to stand between strut and seal. */
const LEAN = 0.65
function inward(y: number, z: number, flat = 0): V3 {
  const e = 0.004, a = (tail(y + e, z) - tail(y - e, z)) / (2 * e), b = (tail(y, z + e) - tail(y, z - e)) / (2 * e), l = Math.hypot(1, a, b), t = ss(0.93, 1.06, y) * (1 - LEAN * ss(0.38, 0.44, Math.abs(z)) * ss(1.05, 1.1, y) * ss(1.39, 1.34, y) * (1 - flat))
  const q: V3 = [lerp(1, 1 / l, t), (-a / l) * t, (-b / l) * t], m = Math.hypot(...q); return [q[0] / m, q[1] / m, q[2] / m]
}
/** Edge of the body's opening, both sides, and distance in from it. */
let edge: P2[] | undefined // traced when first needed: the page itself never does
const outline = () => { const h = Array.from({ length: 241 }, (_, i) => { const p = openingAt(-Math.PI / 2 + (i / 240) * Math.PI); return [p[2], p[1]] as P2 }); return [...h, ...h.slice(1, -1).reverse().map(([z, y]): P2 => [-z, y])] }
const within = (y: number, z: number) => -polySD(edge ??= outline(), z, y)
/** Depth of the opening's edge at the angle of a point, so that the lid reaches the seal wherever the opening is put. */
const RIMX = Array.from({ length: 241 }, (_, i) => openingAt(-Math.PI / 2 + (i / 240) * Math.PI)[0])
const rimX = (y: number, z: number) => { const u = clamp((Math.atan2(y - 1, Math.abs(z)) / Math.PI + 0.5) * 240, 0, 239.999), i = Math.floor(u); return lerp(RIMX[i], RIMX[i + 1], u - i) }
/** Distance in from the shut line, along the metal and not across the drawing. */
const gate = (y: number, z: number) => { const e = 0.004, a = (tail(y + e, z) - tail(y - e, z)) / (2 * e); return -FIELDS.tailgate(-1.7, y, z) * lerp(1, Math.hypot(1, a), ss(0.52, 0.3, Math.abs(z))) }
const glass = (y: number, z: number) => FIELDS.rearClear(-1.7, y, z)
const holes = (y: number, z: number) => { let d = 1; for (const k in HOLES) d = Math.min(d, polySD(HOLES[k as keyof typeof HOLES], z, y)); return d }
/** Line across the lid, above which the panel drops back towards the glass. */
const waist = (y: number, z: number) => y - (0.872 + 0.03 * ss(0.3, 0.05, Math.abs(z)) + 0.12 * ss(0.36, 0.47, Math.abs(z)))
/** Front of the lower box, following the bow of the tail. */
const plane = (z: number) => -1.76 + tail(0.85, z) - tail(0.85, 0)
const pressed = (y: number, z: number) => tail(y, z) + 0.021 * ss(0.76, 0.6, y)

/** The frame turns back to the glass from here, measured out from the clear area. PHOTO: seen at an angle the far side's return is body colour, on a red
    2007 SE and a blue facelift car. The thin bead of sealant between it and the glass (BEAD) is inferred: the print hides it. */
const BEAD = 0.0145, RETURN = 0.0185 // steep: at the top the seal's land and the clear glass are only 25 mm apart
/** Land that squeezes the seal, so no light passes: `at` runs from 0 to 1 across the slope up to it. At the top corners the opening comes within 17 mm of
    the clear glass: there the land moves outwards to keep its width, except beside the strut's ball joint, where it fades instead. */
function land(y: number, o: number, g: number, z: number) {
  const up = ss(1.06, 1.16, y), tight = up * ss(0.031, 0.0165, o + g), free = ss(0.46, 0.415, Math.abs(z)), a = lerp(0.003, 0.0015, up) + aside(y, z) - 0.0105 * tight * free
  return { tight, full: 1 - 0.8 * tight * (1 - free), at: (o - a) / lerp(0.011, 0.006, up) }
}
const slope = (y: number, z: number) => land(y, seat(y, z), glass(y, z), z).at
/** Beside the struts, which run close outside the seal, the land keeps this much further in and meets the inner half of the bead only. */
const aside = (y: number, z: number) => SHY * ss(0.38, 0.43, Math.abs(z)) * ss(1.07, 1.11, y) * ss(1.385, 1.35, y)
const SHY = 0.0065
/** Depth at which the land meets the seal: the bead's back stands 5.5 mm behind the edge of the paint, and the land presses it in by 3 mm (EST). */
function reach(y: number, z: number) {
  const n = inward(y, z), x = pressed(y, z) - 0.28 * aside(y, z); let d = 0.05
  for (let k = 0; k < 4; k++) d = clamp(d + (rimX(y + n[1] * d, z + n[2] * d) - 0.0025 + 0.0015 * ss(1.1, 1.38, y) - x - n[0] * d) / n[0], 0.03, 0.09)
  return lerp(d, 0.056, ss(0.03, 0.055, within(y, z))) // further in there is no seal to follow
}
/** Distance in from the opening's edge of the place where a point of the land ends up: beside the window it is pressed in at a slant, 20 to 30 mm towards the middle. */
const seat = (y: number, z: number, d = reach(y, z)) => { const n = inward(y, z); return within(y + n[1] * d, z + n[2] * d) }
/** How far the steel stands in from the pressed skin. */
export function depth(y: number, z: number) {
  const s = gate(y, z), o = within(y, z), g = glass(y, z), box = Math.min(ss(0.037, 0.047, o), ss(WALL[0], WALL[1], y), ss(TOP[1], TOP[0], y))
  let d = lerp(0.0045, 0.0035, ss(0.0112, 0.0122, s)) // the skin's hem, folded round the edge of this panel
  // the shelf outside the seal: shallow beside the window, where the struts lie; it grows out of the seal's land where the opening leaves the shut line
  const R = reach(y, z), outer = lerp(R, lerp(0.033, 0.0075, ss(0.98, 1.05, y)), ss(lerp(-0.005, 0.006, ss(0.8, 0.98, y)), lerp(0.085, 0.045, ss(0.8, 0.98, y)), s - o))
  d = lerp(d, outer, ss(0.0135, 0.026, s));
  const l = land(y, seat(y, z, R), g, z); d = lerp(d, lerp(R, 0.04, l.tight), l.full * ss(0, 1, l.at))
  if (box > 0) {
    let f = plane(z) - pressed(y, z) + 0.012 * ss(0, -0.009, polySD(RIM, z, y)) - 0.01 * ss(-0.004, 0.006, waist(y, z)) * ss(0.09, 0.11, Math.abs(z))
    f -= 0.005 * ss(0.03, 0.022, polySD(HOLES.ovalR, z, y)); f = Math.max(f, 0.04)
    d = lerp(d, f, box)
  }
  d = lerp(d, 0.0015, ss(RETURN, 0.0135, g)) // back to the glass
  return d - 0.0035 * ss(0.006, 0.0005, holes(y, z)) // lips of the openings are turned towards the skin
}
type At = (y: number, z: number) => V3
const place = (deep: (y: number, z: number) => number): At => (y, z) => { const d = deep(y, z), n = inward(y, z); return [pressed(y, z) + n[0] * d, y + n[1] * d, z + n[2] * d] }
export const steel = place(depth)

/** Flat sheet of cells in y and z, to be cut and creased before it is pushed into shape. */
function flat(y0: number, y1: number, z1: number, step: number): Mesh {
  const ny = Math.round((y1 - y0) / step), nz = Math.round((2 * z1) / step), m: Mesh = { p: [], n: [], i: [] }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) { m.p.push(0, lerp(y0, y1, j / ny), lerp(-z1, z1, i / nz)); m.n.push(1, 0, 0) }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nz; i++) { const a = j * (nz + 1) + i, b = a + nz + 1; if ((i + j) % 2) m.i.push(a, b, a + 1, a + 1, b, b + 1); else m.i.push(a, b, b + 1, a, b + 1, a + 1) }
  return m
}
type F = (y: number, z: number) => number
const keep = (m: Mesh, f: F) => cut(m, (_, y, z) => f(y, z)).inside
/** Put lines of vertices where a field takes the given values, so that bends stay sharp on a coarse sheet. */
const crease = (m: Mesh, f: F, levels: number[]) => levels.reduce((q, l) => { const c = cut(q, (_, y, z) => f(y, z) - l); return join(c.inside, c.outside) }, m)
function press(m: Mesh, at: At): THREE.BufferGeometry {
  const o: Mesh = { p: [], n: [], i: m.i }, e = 0.002, seen = new Map<string, number>()
  for (let k = 0; k < m.p.length; k += 3) {
    const y = m.p[k + 1], z = m.p[k + 2], key = Math.round(y * 1e6) + ',' + Math.round(z * 1e6), was = seen.get(key)
    if (was !== undefined) { for (let c = 0; c < 3; c++) { o.p.push(o.p[was + c]); o.n.push(o.n[was + c]) } continue }
    seen.set(key, k); const a = at(y + e, z), b = at(y - e, z), c = at(y, z + e), d = at(y, z - e), u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1
    o.p.push(...at(y, z)); o.n.push(n[0] / l, n[1] / l, n[2] / l)
  }
  return toGeometry(o)
}
const spot = (list: P2[], r: number): F => (y, z) => Math.min(...list.map(([a, b]) => Math.hypot(z - a, y - b))) - r
const slot: F = (y, z) => Math.max(Math.min(Math.abs(z) - SLOT, Math.max(POCKET[0] - z, z - POCKET[1])), WALL[0] + 0.0015 - y, y - WALL[1] + 0.0008)
const drain: F = (y, z) => Math.min(...DRAINS.map(([a, b]) => Math.max(0, Math.abs(z - a) - 0.007) ** 2 + (y - b) ** 2)) ** 0.5 - 0.003

function inner() {
  let m = keep(flat(0.594, 1.462, 0.65, 0.036), (y, z) => 0.0048 - gate(y, z))
  m = keep(m, (y, z) => 0.0125 - glass(y, z))
  // finer where the seal's land, the shut line and the window run together
  m = refine(m, (_, y, z) => { const a = Math.abs(z); return (y < 0.79 && a > 0.24 && (a > 0.36 || y < 0.68)) || (y > 1.27 && a > 0.24 && a < 0.5 && within(y, z) > -0.045) }, 1)
  m = refine(m, (_, y, z) => { const a = Math.abs(z); return a > 0.28 && a < 0.5 && y > 1.29 && Math.abs(seat(y, z)) < 0.014 }, 1)
  m = crease(m, y => y, [1.425, 1.44, 1.45])
  m = crease(m, gate, [0.0112, 0.0122, 0.0135, 0.0165, 0.0198, 0.023, 0.026])
  m = crease(m, slope, [0, 0.5, 1]); m = crease(m, (y, z) => (y > 1.1 ? 1 : within(y, z)), [0.037, 0.042, 0.047])
  m = crease(m, glass, [0.016, RETURN])
  const low = cut(m, (_, y, z) => Math.max(y - 1.045, 0.034 - within(y, z))) // the box: everything that is bent only here
  let b = low.inside
  b = crease(b, y => y, [WALL[0], WALL[0] + 0.0015, 0.666, WALL[1] - 0.0008, WALL[1], TOP[0], 1.028, TOP[1]])
  b = crease(b, (y, z) => polySD(RIM, z, y), [-0.009, -0.0045, 0]); b = crease(b, waist, [-0.004, 0.001, 0.006]); b = crease(b, holes, [0.0025, 0.006])
  b = keep(b, (y, z) => -holes(y, z)); b = keep(b, (y, z) => -slot(y, z)); b = keep(b, (y, z) => -spot([TAB], 0.004)(y, z)); b = keep(b, (y, z) => -spot(CLIPS, 0.0035)(y + 0.0015, z))
  const all = cut(join(b, keep(low.outside, (y, z) => -drain(y, z))), (_, y, z) => glass(y, z) - BEAD)
  return { inner: press(all.outside, steel), sealant: press(all.inside, steel) }
}
/** Lower trim panel: covers the box from the end wall to the glass, with a notch for the latch and a hole for the pull pocket. */
const rimOf: F = (y, z) => Math.min(within(y, z) - 0.038, y - WALL[0] + 0.004, 1.043 - y)
const cover = place((y, z) => lerp(reach(y, z) + 0.002, plane(z) + 0.02 - pressed(y, z), Math.sqrt(1 - (1 - clamp(rimOf(y, z) / 0.016)) ** 2)))
function trimPanel() {
  let m = crease(keep(flat(WALL[0] - 0.006, 1.045, 0.51, 0.03), (y, z) => 0.0002 - rimOf(y, z)), rimOf, [0.0007, 0.0018, 0.0036, 0.0062, 0.01, 0.016])
  m = keep(m, (y, z) => -Math.max(Math.abs(z) - SLOT - 0.004, y - WALL[0] - 0.024)); m = keep(m, (y, z) => -Math.max(POCKET[0] - z, z - POCKET[1], y - WALL[0] - 0.0075, WALL[0] + 0.001 - y))
  return press(m, cover)
}
/** Cup you pull the lid down by: starts at the edge of its hole in the trim's end wall. */
function pocket() {
  const zs = Array.from({ length: 7 }, (_, i) => lerp(POCKET[0], POCKET[1], i / 6)), y0 = WALL[0] + 0.001, y1 = WALL[0] + 0.0075
  const rim = [...zs.map(z => cover(y0, z)), ...zs.reverse().map(z => cover(y1, z))], c = [0, 1, 2].map(k => rim.reduce((a, q) => a + q[k], 0) / rim.length)
  return loft([[0, 0], [0.03, 0.04], [0.038, 0.14], [0.04, 1]].map(([up, k]) => rim.map((q): V3 => [lerp(q[0], c[0], k), lerp(q[1] + up, c[1] + up, ss(0, 0.03, up)), lerp(q[2], c[2], k)])), true)
}

/** A part standing on the steel at a height and width, its z axis pointing into the car. */
const on = (g: THREE.BufferGeometry, y: number, z: number, lift = 0) => { const n = inward(y, z, 1), p = steel(y, z); return g.applyQuaternion(facing(n)).translate(p[0] + n[0] * lift, p[1] + n[1] * lift, p[2] + n[2] * lift) }
const bolt = () => merge([turn([[0, 0.0015], [0.0085, 0.0015], [0.0085, 0], [0, 0]].reverse() as P2[], 18), new THREE.CylinderGeometry(0.0055, 0.0055, 0.005, 6).rotateX(Math.PI / 2).translate(0, 0, 0.004)])

const leaf = (path: V3[], z: number, w: number, t: number) => loft(path.map((q, i) => { const u = path[Math.min(i + 1, path.length - 1)], v = path[Math.max(i - 1, 0)], l = Math.hypot(u[0] - v[0], u[1] - v[1]), nx = -(u[1] - v[1]) / l, ny = (u[0] - v[0]) / l; return [[q[0], q[1], z - w], [q[0], q[1], z + w], [q[0] - nx * t, q[1] - ny * t, z + w], [q[0] - nx * t, q[1] - ny * t, z - w]] as V3[] }), true)
/** The arm bends round the roof's rear edge, so that it neither cuts the skin nor the channel as the lid swings (shape EST; hinge line, slot and lid fix its ends). */
const [HX, HY] = AXIS.boot, HINGE_Z = 0.295, NECK = [[HX + 0.002, HY - 0.0035], [HX + 0.007, HY - 0.012], [HX + 0.008, HY - 0.021], [HX + 0.001, HY - 0.0285], [HX - 0.01, HY - 0.031], [HX - 0.03, HY - 0.03]] as const
/** The hinges' fixed halves: pin, the leaf bolted under the roof, and the pocket behind the slot in the body's flange. */
export const hingeBody = () => {
  const x = HX, y = HY, w = 0.036, wall = (a: V3, b: V3, c: V3, d: V3) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); return g }
  return merge([-HINGE_Z, HINGE_Z].flatMap(z => {
    // section of the pocket, from the slot's top edge round behind the pin to its foot
    const box = [[-1.4885, 1.4475], [-1.46, 1.4555], [-1.443, 1.454], [-1.437, 1.43], [-1.445, 1.409], [-1.4685, 1.407], [-1.4925, 1.396]].map(([a, b]) => [a, b] as const), at = (i: number, s: number): V3 => [box[i][0], box[i][1] - (s * z > 0 ? [0.0018, 0.0032, 0.0032][i] ?? 0 : 0), z + s * w] // the roof falls away outwards
    return [new THREE.CylinderGeometry(0.0026, 0.0026, 0.054, 14).rotateX(Math.PI / 2).translate(x, y, z), ...box.slice(1).map((_, i) => wall(at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1))),
      ...[-1, 1].flatMap(m => box.slice(2).map((_, i) => wall(at(0, m), at(i + 1, m), at(i + 2, m), at(i + 2, m))))]
  }))
}
/** Bracket on the lid: a flat plate with an oval hole and two bolts, then the neck round the pin. */
const FOOT = 1.413 // just above the seal's land
function hinge(z: number) {
  const foot = NECK[NECK.length - 1], q = steel(FOOT, z), dx = q[0] + 0.002 - foot[0], dy = q[1] - 0.001 - foot[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], v = [-u[1], u[0]] // v points into the car
  const o = plate(shape([[0, -0.025], [l * 0.55, -0.025], [l, -0.03], [l + 0.004, -0.024], [l + 0.004, 0.024], [l, 0.03], [l * 0.55, 0.025], [0, 0.025]], [oval([[0.008, -0.013], [0.024, -0.013], [0.024, 0.013], [0.008, 0.013]], 0.0078)]), 0.0028, 0.0004)
  const m = new THREE.Matrix4().set(u[0], 0, v[0], foot[0], u[1], 0, v[1], foot[1], 0, 1, 0, z, 0, 0, 0, 1)
  if (m.determinant() < 0) for (const a of Object.values(o.attributes) as THREE.BufferAttribute[]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { // mirrored: turn each triangle the other way round
    const b = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, b)
  }
  o.applyMatrix4(m); const bolts = [-0.016, 0.016].map(s => bolt().applyQuaternion(facing([v[0], v[1], 0])).translate(foot[0] + u[0] * (l - 0.012) + v[0] * 0.0028, foot[1] + u[1] * (l - 0.012) + v[1] * 0.0028, z + s))
  return { plate: merge([o, leaf(NECK.map(([a, b]): V3 => [a, b, z]), z, 0.023, 0.0028)]), bolts }
}
/** Ends of the wiring tube, on the lid and on the body, on the car's right (DRAWING, PHOTO; places to about 20 mm). How it folds is EST: drawn in Boot.tsx. */
export const TUBE = { z: 0.41, body: [-1.489, 1.394, 0.41] as V3, out: [-0.81, 0.58, 0] as V3, lid: () => { const y = 1.41, n = inward(y, 0.41), p = steel(y, 0.41); return { p, n } } }
export const grommet = () => turn([[0, 0.006], [0.012, 0.006], [0.016, 0.003], [0.017, -0.001]], 20)
export const rib = () => turn([[0.0075, 0], [0.0105, 0.35], [0.0105, 0.6], [0.0075, 1]], 16)
/** Mounts: strut plates with two bolts each, hinge leaves, and the reinforcements spot-welded under them. */
function mounts() {
  const strut = { y: STRUT.y, z: strutZ() }
  const plates: THREE.BufferGeometry[] = [], bolts: THREE.BufferGeometry[] = [], rubber: THREE.BufferGeometry[] = []
  for (const s of [-1, 1]) {
    plates.push(on(rbox(0.024, 0.062, 0.0022, 0.0008), strut.y + 0.012, s * strut.z, 0.0014))
    plates.push(on(new THREE.CylinderGeometry(0.0045, 0.0055, 0.014, 14).rotateX(Math.PI / 2).translate(0, 0, 0.008), strut.y, s * strut.z)) // stud that carries the ball
    for (const d of [-0.008, 0.032]) bolts.push(on(bolt(), strut.y + d + 0.004, s * strut.z, 0.0025))
    // rubber edge cushion: DRAWING one each side, level with the top of the tail lamp
    rubber.push(on(turn([[0, 0], [0.012, 0], [0.012, 0.004], [0.0095, 0.006], [0.0095, 0.016], [0.007, 0.019], [0, 0.019]], 22), 0.985, s * 0.578, -0.003))
    const h = hinge(s * HINGE_Z); plates.push(h.plate); bolts.push(...h.bolts)
  }
  return { plates: merge(plates), bolts: merge(bolts), rubber: merge(rubber) }
}

const block = (w: number, h: number, d: number, r: number) => plate(rrect(w, h, r), d, r, 1).translate(0, 0, -d / 2) // plainer than rbox: mostly hidden
/**
 * Latch case seen from behind the car, [z, y] from the middle of the striker's bar. DRAWING ("Tailgate Adjustment", the latch seen end-on with the bar in its slot): outline, slot open at
 * the bottom, one narrow and one wide tab. Measured against the bar's 8.4 mm the case would be 102 mm wide, but the sill trim's well, known from photos, only takes 70.
 * EST: that smaller size, which tab is on which side, the slot's 10 mm, all depths.
 */
const CASE: P2[] = [[-0.0352, 0.059], [-0.0334, 0.0015], [-0.029, -0.0125], [-0.0286, -0.0168], [-0.0275, -0.018], [-0.0228, -0.018], [-0.0216, -0.0168], [-0.0212, -0.0125], [-0.008, -0.0125], [-0.005, -0.008],
  [-0.005, 0.007], [-0.0035, 0.0105], [0, 0.012], [0.0035, 0.0105], [0.005, 0.007], [0.005, -0.008], [0.008, -0.0125], [0.009, -0.0132], [0.0105, -0.0168], [0.0118, -0.0176], [0.0252, -0.0176], [0.0264, -0.0168], [0.0276, -0.0125], [0.0336, 0.0015], [0.0356, 0.059]]
const BAR = 0.633, CASE_X = [-1.793, -1.7695]
/** Folded steel case, open slot, claw beside the bar and two rivets. */
function latchCase() {
  const [x0, x1] = CASE_X, t = 0.0018, n = CASE.length
  const stand = (g: THREE.BufferGeometry, x: number) => g.rotateY(Math.PI / 2).translate(x, BAR, 0), flip = (p: P2[]) => p.map(([z, y]): P2 => [-z, y]).reverse() // the drawing's right becomes the car's right
  const inset = CASE.map((p, i): P2 => { const a = CASE[(i + n - 1) % n], b = CASE[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), m = [-(u[1] / lu + v[1] / lv), u[0] / lu + v[0] / lv], k = t / Math.max(0.5, Math.hypot(...m) ** 2 / 2); return [p[0] + m[0] * k, p[1] + m[1] * k] })
  const claw: P2[] = [[-0.027, 0.02], [-0.024, -0.002], [-0.014, -0.0105], [-0.001, -0.0105], [0.0015, -0.0075], [-0.0055, -0.0058], [-0.0062, 0.004], [-0.004, 0.014], [-0.012, 0.024]]
  return [stand(plate(shape(flip(CASE), [flip(inset).reverse()]), x1 - x0 - 2 * t, 0.0002, 1), x0 + t), stand(plate(shape(flip(CASE)), t, 0.0005, 1), x0), stand(plate(shape(flip(CASE)), t, 0.0005, 1), x1 - t),
    stand(plate(shape(flip(claw)), 0.006, 0.0008, 1), (x0 + x1) / 2 - 0.003), ...[[-0.021, 0.014], [0.021, 0.014]].map(([z, y]) => turn([[0, 0.0022], [0.003, 0.002], [0.0048, 0.0008], [0.005, 0]].reverse() as P2[], 16).rotateY(Math.PI / 2).translate(x1, BAR + y, z))]
}
/** Black cover over the latch. DRAWING ("Tailgate Latch"): sloped top and foot, right-hand end cut off at an angle, a ledge along the middle with a rectangular window above it. EST: sizes, from the opening it fills. */
function latchCover(x: number) {
  const side: P2[] = [[-0.02, 0.698], [0.012, 0.698], [0.0235, 0.709], [0.0245, 0.738], [0.0215, 0.74], [0.0205, 0.758], [0.008, 0.772], [-0.02, 0.772]]
  const at = (z: number, k: number) => side.map(([u, y]): V3 => [x + lerp(-0.02, u, k), lerp(0.735, y, lerp(0.75, 1, k)), z])
  const frame = plate(shape([[-0.02, 0.0085], [-0.02, -0.0085], [0.02, -0.0085], [0.02, 0.0085]], [[[-0.0175, 0.006], [0.0175, 0.006], [0.0175, -0.006], [-0.0175, -0.006]]]), 0.002, 0.0003, 1)
  const end = (z: number) => side.map((): V3 => [x - 0.005, 0.735, z]), box = loft([end(-0.0625), at(-0.0625, 0.97), at(-0.061, 1), at(0.052, 1), at(0.0725, 0.45), end(0.0725)], true).toNonIndexed(); box.computeVertexNormals() // flat faces
  return [box, frame.rotateY(Math.PI / 2).translate(x + 0.0203, 0.7492, -0.008)]
}
/** Latch with its cover, held by three screws from inside; the handle and its cable; the wiper motor behind the right-hand opening. */
function works() {
  const x = -1.78, steelBits: THREE.BufferGeometry[] = latchCase(), black: THREE.BufferGeometry[] = [...latchCover(x + 0.002), block(0.03, 0.05, 0.05, 0.004).translate(x, 0.8, -0.055)]
  for (const [y, z] of [[0.727, -0.045], [0.727, 0.05], [0.762, 0.055]]) steelBits.push(bolt().rotateY(Math.PI / 2).translate(x + 0.0245, y, z))
  const h = tail(0.96, 0) + 0.02; black.push(block(0.03, 0.055, 0.15, 0.006).translate(h + 0.005, 0.965, -0.03))
  const cable = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[h + 0.02, 0.945, 0.03], [h + 0.03, 0.915, 0.07], [h + 0.03, 0.86, 0.09], [x + 0.01, 0.8, 0.06], [x + 0.01, 0.775, 0.03]].map(q => new THREE.Vector3(...(q as V3)))), 40, 0.0028, 8)
  const mx = tail(0.963, 0.185) + 0.03, motor = [turn([[0, 0], [0.034, 0], [0.036, 0.003], [0.036, 0.022], [0.03, 0.028], [0, 0.028]], 32).rotateY(Math.PI / 2).translate(mx - 0.012, 0.963, 0.19), new THREE.CylinderGeometry(0.019, 0.019, 0.085, 28).rotateX(Math.PI / 2).rotateX(0.35).translate(mx + 0.004, 0.945, 0.262)]
  // the motor's foot follows the lid's curve: a straight one came through the paint at its outer end
  const plate = new THREE.BoxGeometry(0.0025, 0.03, 0.17, 1, 1, 10).rotateX(0.3).translate(0, 0.95, 0.225), pp = plate.attributes.position
  for (let i = 0; i < pp.count; i++) pp.setX(i, pp.getX(i) + Math.max(mx - 0.012, tail(pp.getY(i), pp.getZ(i)) + 0.034))
  plate.computeVertexNormals()
  return { steel: merge([...steelBits, plate]), black: merge([...black, cable]), alloy: merge(motor) }
}

/** Where a strut meets the tailgate: height, distance in from the shut line, depth under the skin; and its ball joint on the body. */
export const STRUT = { y: 1.093, in: 0.031, deep: 0.0265, body: [-1.536, 1.334, 0.4845] } as const
export const strutZ = () => { let z = 0.3; while (z < 0.8 && FIELDS.tailgate(tailX(STRUT.y, z), STRUT.y, z) < 0) z += 0.001; return z - STRUT.in }
/** Everything on the inside of the lid. Takes about a second, so src/perf/builders.ts makes it on another thread. */
export const gateInside = () => ({ ...inner(), trim: trimPanel(), pocket: pocket(), mounts: mounts(), works: works() })

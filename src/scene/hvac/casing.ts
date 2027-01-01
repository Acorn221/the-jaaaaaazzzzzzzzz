/**
 * Heater casing and the pieces screwed to it. Metres, car axes.
 * DRAWING: Honda workshop manual, Jazz 2002 to 2008 (component index, heater unit, evaporator core replacement), and the American catalogue view of the heater unit.
 * They show a left-hand-drive car and state "RHD type is symmetrical", so this is the mirror image: matrix and its cover on the driver's side (right), evaporator,
 * resistor and the levers on the passenger's side (left), next to the blower.
 * EST: every outer size. The casing is drawn round the matrix and evaporator, whose sizes are known, and held to the room behind the dash.
 */
import * as THREE from 'three'
import { chip, back, bolt, disc, done, duct, grow, plan, rect, round, side, type V2, type V3 } from './shapes'
import { box, cyl, lathe, tube } from '../../geo/mech'
import { CORE, at } from './matrix'
import { EVA } from './evaporator'
type G = THREE.BufferGeometry
/** The opening on top, where the dash duct sits */
export const TOP = { x0: 0.832, x1: 1.03, z0: -0.152, z1: 0.14, y: 0.947 }
/** Side walls of the box */
export const SIDE = { l: -0.1395, r: 0.061 }
/** Drum that carries the mode flap */
export const DRUM = { x: 0.913, y: 0.846, r: 0.061 }
/** Middle of the foot outlets, passenger's and driver's side */
export const FOOT = { l: 0.87, r: 0.937 }
const W = 0.0024
/** Box in side view: hopper, belly towards the seats, then in towards the foot. */
export const BODY: V2[] = round([[1.03, 0.913], [1.052, 0.85], [1.058, 0.8], [1.058, 0.585, 0.02], [1.016, 0.514, 0.02], [0.9, 0.506, 0.02], [0.85, 0.508, 0.008], [0.837, 0.53, 0.004], [0.8145, 0.7, 0.03], [0.8145, 0.768, 0.03], [0.838, 0.855, 0.02], [0.836, 0.913]], 0.02)
/** The cabin face: x at a height, and the heights where it changes slope */
const KNEES = [0.53, 0.7, 0.768, 0.855, 0.913], face = (y: number) => { const X = [0.837, 0.8145, 0.8145, 0.838, 0.836]; let i = 0; while (i < 3 && y > KNEES[i + 1]) i++; return X[i] + ((X[i + 1] - X[i]) * (y - KNEES[i])) / (KNEES[i + 1] - KNEES[i]) }
/** Raised panel on the cabin face. Outline seen from the seats: z right, y up. */
function panel(p: V2[], lift: number): G {
  const pos: number[] = [], clip = (q: V2[], y: number, up: boolean) => q.flatMap((a, i): V2[] => { const b = q[(i + 1) % q.length], A = up ? a[1] >= y : a[1] <= y, B = up ? b[1] >= y : b[1] <= y, t = (y - a[1]) / (b[1] - a[1]); return [...(A ? [a] : []), ...(A !== B ? [[a[0] + (b[0] - a[0]) * t, y] as V2] : [])] })
  const put = (z: number, y: number, d: number) => pos.push(face(y) - d, y, z), area = p.reduce((q, a, i) => { const b = p[(i + 1) % p.length]; return q + a[0] * b[1] - b[0] * a[1] }, 0); if (area < 0) p = [...p].reverse()
  for (let k = 0; k < 4; k++) {
    const b = clip(clip(p, KNEES[k], true), KNEES[k + 1], false); if (b.length < 3) continue
    for (const t of THREE.ShapeUtils.triangulateShape(b.map(q => new THREE.Vector2(...q)), [])) for (const i of t) put(b[i][0], b[i][1], lift)
    b.forEach((a, i) => { const c = b[(i + 1) % b.length]; if (KNEES.some(y => Math.abs(a[1] - y) < 1e-7 && Math.abs(c[1] - y) < 1e-7)) return; put(...a, lift); put(...a, -0.0012); put(...c, lift); put(...c, lift); put(...a, -0.0012); put(...c, -0.0012) })
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); return g
}
/** Low outlet in the middle of the cabin face */
const LOW = { z0: -0.05, z1: 0.024, y0: 0.533, y1: 0.578 }
/** Where the matrix goes in, and where the evaporator comes out. */
export const SLOT = { x0: CORE.x - 0.0215, x1: CORE.x + 0.0215, y0: CORE.y - 0.094, y1: CORE.y + 0.094 }
const lean = (p: V2[]): V2[] => p.map(([x, y]) => { const c = Math.cos(EVA.lean), s = Math.sin(EVA.lean), a = x - EVA.x, b = y - EVA.y; return [EVA.x + a * c + b * s, EVA.y - a * s + b * c] })
export const BAY: V2[] = round([...lean([[0.9535, 0.525], [0.9535, 0.7885]]), [1.047, 0.79], [1.046, 0.58], [1.006, 0.527]], 0.01)

export function buildCase(): G {
  const g: G[] = [], { x0, x1, z0, z1, y } = TOP, { l, r } = SIDE
  // hollow box in two halves, with the seam near the middle
  const inn = grow(BODY, -W)
  // the top is open under the hopper, so each wall is a strip that starts at one edge of that opening and ends at the other
  const crown = (p: V2[]) => p.findIndex((a, i) => { const b = p[(i + 1) % p.length]; return a[1] > 0.9 && b[1] > 0.9 && Math.abs(a[0] - b[0]) > 0.1 }), strip = (a: V2[], b: V2[]) => [...a, ...[...b].reverse()], round1 = (p: V2[]) => { const k = crown(p) + 1; return [...p.slice(k), ...p.slice(0, k)] }
  for (const [a, b] of [[l, LOW.z0], [LOW.z1, r]]) g.push(side(strip(round1(BODY), round1(inn)), a, b, 0))
  // the strip with the low outlet: the same wall, left open there
  { const gap = (q: V2) => q[0] < 0.845 && q[1] > LOW.y0 && q[1] < LOW.y1, cut = (p: V2[]) => { const e: V2[] = p.flatMap((a, i): V2[] => { const b = p[(i + 1) % p.length]; if (!(a[0] < 0.85 && b[0] < 0.85 && b[1] - a[1] > 0.06)) return [a]; return [a, ...[LOW.y0, LOW.y1].map((y): V2 => [a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]), y])] }), k = e.findIndex(q => Math.abs(q[1] - LOW.y1) < 1e-6 && q[0] < 0.845); return [...e.slice(k), ...e.slice(0, k)].filter(q => !gap(q)) }
    const up = (p: V2[]) => (p[1][1] > p[0][1] ? p : [...p].reverse()), o = up(cut(BODY)), i = up(cut(inn)), a = crown(o) + 1, b = crown(i) + 1; g.push(side(strip(o.slice(0, a), i.slice(0, b)), LOW.z0, LOW.z1, 0), side(strip(o.slice(a), i.slice(b)), LOW.z0, LOW.z1, 0)) }
  const mid = (LOW.y0 + LOW.y1) / 2, zz = (LOW.z0 + LOW.z1) / 2, hh = LOW.y1 - LOW.y0, ww = LOW.z1 - LOW.z0, tilt = Math.atan2(0.0225, 0.17)
  g.push(back(round(rect(-ww / 2 - 0.004, -hh / 2 - 0.004, ww / 2 + 0.004, hh / 2 + 0.004), 0.009), -0.011, 0.002, 0.0006, [round(rect(-ww / 2, -hh / 2, ww / 2, hh / 2), 0.007)]).rotateZ(tilt).translate(face(mid), mid, zz))
  const slot = round(rect(SLOT.x0, SLOT.y0, SLOT.x1, SLOT.y1), 0.005)
  g.push(side(inn, r - W, r, 0, [slot]), side(inn, l, l + W, 0, [BAY]))
  g.push(side(grow(BODY, 0.0055), -0.064, -0.061, 0.0006, [inn]), side(grow(BODY, 0.0035), -0.0605, -0.0575, 0.0006, [inn]))
  for (const [x, yy] of [[0.829, 0.882], [0.811, 0.735], [0.821, 0.6], [1.066, 0.75], [0.96, 0.4995]]) g.push(cyl(0.0068, 0.021, 'z', [x, yy, -0.058], 0.0062, 18), lathe([[0.0001, 0], [0.0045, 0], [0.0045, 0.0022], [0.0001, 0.0026]], 'z', [x, yy, -0.0476], 12))
  // rails that hold the matrix and the evaporator
  for (const yy of [SLOT.y0 - 0.001, SLOT.y1 + 0.001]) for (const x of [SLOT.x0, SLOT.x1]) g.push(box(0.002, 0.012, r - l - 0.02, [x, yy, (l + r) / 2]))
  const base = lean([[0.9535, 0.525], [1.0165, 0.525]]); g.push(side([base[0], base[1], [base[1][0], base[1][1] - 0.003], [base[0][0], base[0][1] - 0.003]], l + W, r - W, 0))
  // frame in front of the matrix, above and below its fins. EST: the manual shows no section through the casing
  g.push(side([[0.884, 0.755], [0.8865, 0.755], [0.887, 0.728], [0.8845, 0.728]], l + W, r - W, 0), side([[0.8875, 0.584], [0.89, 0.584], [0.8905, 0.51], [0.888, 0.51]], l + W, r - W, 0))
  // hopper up to the wide outlet
  const lip = (d: number, q: number) => round(rect(x0 - d, z0 - d, x1 + d, z1 + d), q), xm = 0.945, w = 0.003
  const holes = [rect(xm + w, z0 + 0.012, x1 - 0.01, z1 - 0.012), rect(x0 + 0.01, z0 + 0.012, xm - w, -0.052 - w), rect(x0 + 0.01, -0.052 + w, xm - w, 0.04 - w), rect(x0 + 0.01, 0.04 + w, xm - w, z1 - 0.012)].map(h => round(h, 0.007))
  g.push(plan(lip(0.004, 0.018), y - 0.011, y - 0.001, 0.0015, holes), plan(lip(-0.004, 0.012), y - 0.036, y - 0.011, 0.001, holes))
  g.push(back(round([[r - 0.002, 0.912], [z1 - 0.004, 0.912], [z1 - 0.004, 0.9], [r + 0.02, 0.868], [r - 0.002, 0.862]], 0.004), x0 + 0.01, x1 - 0.006, 0.0015))
  g.push(back(round([[l + 0.002, 0.912], [z0 + 0.004, 0.912], [z0 + 0.004, 0.9], [l - 0.018, 0.868], [l + 0.002, 0.862]], 0.004), x0 + 0.01, x1 - 0.006, 0.0015))
  // drums at both ends, which carry the mode flap: a dished disc with spokes on the driver's side
  const { x: dx, y: dy, r: R } = DRUM
  g.push(cyl(R - 0.004, 0.02, 'z', [dx, dy, r + 0.008], R - 0.004, 36), lathe([[R - 0.004, 0], [R + 0.003, 0], [R + 0.001, 0.028], [R - 0.004, 0.028], [R - 0.004, 0]], 'z', [dx, dy, r - 0.002], 36), lathe([[0.0001, 0], [0.007, 0], [0.007, 0.007], [0.0001, 0.007]], 'z', [dx, dy, r + 0.018], 20))
  for (const q of [0.022, 0.038, 0.051]) g.push(lathe([[q, 0], [q + 0.0025, 0], [q + 0.0025, 0.005], [q, 0.005], [q, 0]], 'z', [dx, dy, r + 0.0178], 28))
  for (let i = 0; i < 9; i++) g.push(box(0.046, 0.0022, 0.005).translate(0.029, 0, 0).rotateZ((i / 9) * 2 * Math.PI + 0.25).translate(dx, dy, r + 0.0203))
  g.push(lathe([[0.044, 0], [R, 0], [R, 0.012], [0.044, 0.012], [0.044, 0]], 'z', [dx, dy, l - 0.012], 36), lathe([[0.0001, 0], [0.046, 0], [0.046, 0.003], [0.0001, 0.003]], 'z', [dx, dy, l - 0.004], 36))
  // cabin face: stepped, slanting panels each side of the seam, narrower towards the foot
  g.push(panel([[-0.048, 0.885], [0.048, 0.885], [0.058, 0.862], [0.058, 0.79], [0.026, 0.702], [0.016, 0.605], [-0.048, 0.605]], 0.0035), panel([[-0.04, 0.862], [0.034, 0.862], [0.046, 0.835], [0.046, 0.795], [-0.012, 0.69], [-0.04, 0.69]], 0.0065))
  g.push(panel([[-0.109, 0.88], [-0.07, 0.88], [-0.07, 0.6], [-0.088, 0.6], [-0.109, 0.66]], 0.004))
  // stiffening ribs down both sides
  for (const z of [l - 0.0015, r + 0.0015]) for (const [x, yy, len] of [[0.945, 0.5185, 0.12], [0.9, 0.7752, 0.07]]) g.push(box(len, 0.003, 0.005, [x, yy, z]))
  // foot outlets: one mouth low on each side
  for (const s of [-1, 1]) { const m = (d: number) => round(rect(FOOT[s < 0 ? 'l' : 'r'] - 0.025 + d, 0.52 + d, FOOT[s < 0 ? 'l' : 'r'] + 0.025 - d, 0.556 - d), 0.005); g.push(side(m(0), s < 0 ? l - 0.012 : r, s < 0 ? l : r + 0.012, 0.0006, [m(0.003)])) }
  // drain spout below the evaporator
  g.push(duct([{ p: [0.93, 0.512, -0.08], u: [0, 0, 1], w: 0.02, h: 0.02, sq: 3 }, { p: [0.93, 0.5, -0.08], u: [0, 0, 1], w: 0.0095, h: 0.0095, sq: 2 }, { p: [0.93, 0.474, -0.08], u: [0, 0, 1], w: 0.0082, h: 0.0082, sq: 2 }], 4, 18, [false, false]))
  // mounting ears: one at each end of the outlet, one low in front
  g.push(back(round([[z1 - 0.03, 0.912], [z1 + 0.008, 0.912], [z1 + 0.008, 0.878], [z1 - 0.04, 0.87]], 0.005), 1.0, 1.004, 0.0006, [disc(z1 - 0.005, 0.892, 0.0045, 16)]))
  g.push(back(round([[z0 + 0.004, 0.932], [z0 - 0.026, 0.92], [z0 - 0.026, 0.892], [z0 + 0.03, 0.88]], 0.005), 1.034, 1.038, 0.0006, [disc(z0 - 0.014, 0.906, 0.0045, 16)]))
  g.push(back(round([[l + 0.004, 0.55], [l - 0.022, 0.542], [l - 0.022, 0.518], [l + 0.004, 0.512]], 0.005), 1.03, 1.034, 0.0006, [disc(l - 0.011, 0.53, 0.0045, 16)]))
  return done(g)
}
/** Foam seal between the casing and the dash duct ("packing"). */
export function buildSeal(): G {
  const { x0, x1, z0, z1, y } = TOP, h = [rect(0.95, z0 + 0.012, x1 - 0.01, z1 - 0.012), rect(x0 + 0.01, z0 + 0.012, 0.94, -0.057), rect(x0 + 0.01, -0.047, 0.94, 0.035), rect(x0 + 0.01, 0.045, 0.94, z1 - 0.012)].map(p => round(p, 0.006))
  return done([plan(round(rect(x0 - 0.001, z0 - 0.001, x1 + 0.001, z1 + 0.001), 0.014), y - 0.0004, y + 0.0056, 0, h)])
}
/** Ribbed cover over the matrix's tanks and pipes, and the clamp that steadies the pipes. */
export function buildMatrixCover() {
  const g: G[] = [], s: G[] = [], z = SIDE.r + 0.0002
  // trough over the tank ends and stubs
  const p = round([[0.84, 0.514], [0.892, 0.514], [0.899, 0.6], [1.034, 0.602], [1.052, 0.622], [1.052, 0.752], [0.906, 0.764], [0.838, 0.764]], 0.009)
  // its front wall is cut away where the two pipes come out
  const q = grow(p, -0.0022), run = (a: V2[]) => [...a.slice(30), ...a.slice(0, 24)] // six points to a corner: from the upper front corner right round to the lower one
  g.push(side([...run(p), ...run(q).reverse()], z, z + 0.046, 0), box(0.0022, 0.0835, 0.046, [1.0509, 0.6768, z + 0.023]), side(p, z + 0.0445, z + 0.0465, 0.0006))
  // rounded ridge over the upper pipe, as in the component index
  const a = at(-80, 33, 8), b = at(-64, 33, 130); g.push(tube([[a[0], a[1], z + 0.0462], [b[0], b[1], z + 0.0462]], 0.0098, 4, 20))
  // rounded ridge down over the matrix's end, and a step beside it
  g.push(cyl(0.0105, 0.2, 'y', [0.864, 0.622, z + 0.046], 0.0105, 20), side(round([[0.9, 0.62], [1.02, 0.655], [1.036, 0.672], [1.036, 0.708], [0.9, 0.694]], 0.006), z + 0.046, z + 0.0525, 0.0015))
  for (const [x, y] of [[0.842, 0.7725], [1.046, 0.76], [0.9, 0.534]]) { g.push(chip(0.016, 0.014, 0.003, 0.002, [x, y, z + 0.002])); s.push(...bolt([x, y, z + 0.0035], [0, 0, 1], 0.0038, 0.0022, 1.7)) }
  // clamp round the upper pipe just before the bulkhead
  const u = at(-75, 33, 194), v = at(-55, 40, 286), c = u.map((q, i) => q + (v[i] - q) * 0.24) as V3, k: G[] = [new THREE.TorusGeometry(0.0103, 0.0016, 8, 28).rotateY(Math.PI / 2).translate(...c), chip(0.009, 0.026, 0.0022, 0.0008, [c[0], c[1] - 0.012, SIDE.r + 0.0125])]
  k.push(chip(0.009, 0.0022, 0.026, 0.0008, [c[0], c[1] - 0.011, SIDE.r + 0.0135])); s.push(...bolt([c[0], c[1] - 0.022, SIDE.r + 0.0136], [0, 0, 1], 0.0038, 0.0022, 1.7))
  return { cover: done(g), clamp: done(k), screws: done(s) }
}
/** Piece that closes the evaporator's opening and leads the blower's air to the front of it. */
export const JOINT = { x0: 0.945, x1: 1.043, y0: 0.59, y1: 0.69, z: -0.212 }
export function buildEvapDuct() {
  const g: G[] = [], s: G[] = [], l = SIDE.l, J = JOINT, E = -0.158, j = round(rect(J.x0, J.y0, J.x1, J.y1), 0.009), ji = grow(j, -0.003), o = grow(BAY, 0.0032), i = grow(BAY, 0.0008)
  // deep box round the evaporator's end: flange, walls and floor
  g.push(side(grow(BAY, 0.01), l - 0.0036, l - 0.0004, 0.0008, [i]), side(o, E, l - 0.002, 0, [i]))
  g.push(side([[J.x0, J.y0], [J.x0, J.y1], [0.9585, J.y1], [0.9495, J.y0]], E - 0.0024, E, 0), side(o, E - 0.0024, E, 0.0006, [[[0.9525, 0.593], [0.9605, 0.687], [1.04, 0.687], [1.04, 0.593]], round(rect(0.99, 0.697, 1.036, 0.78), 0.006)]))
  // the tunnel to the blower and its flange, with a hole for the resistor in the wall towards the seats
  const R = RES, wall = (y0: number, y1: number) => box(0.003, y1 - y0, E - J.z, [J.x0 + 0.0015, (y0 + y1) / 2, (E + J.z) / 2])
  g.push(wall(J.y0 + 0.006, R.y - 0.016), wall(R.y + 0.016, J.y1 - 0.006)); for (const [p, q] of [[J.z, R.z - 0.0105], [R.z + 0.0105, E]]) g.push(box(0.003, 0.033, q - p, [J.x0 + 0.0015, R.y, (p + q) / 2])); for (const y of [J.y0 + 0.0015, J.y1 - 0.0015]) g.push(box(J.x1 - J.x0 - 0.006, 0.003, E - J.z, [(J.x0 + J.x1) / 2, y, (E + J.z) / 2])); g.push(box(0.003, J.y1 - J.y0 - 0.006, E - J.z, [J.x1 - 0.0015, (J.y0 + J.y1) / 2, (E + J.z) / 2]))
  for (const [x, y] of [[J.x0, J.y0], [J.x0, J.y1], [J.x1, J.y0], [J.x1, J.y1]]) g.push(cyl(0.0045, E - J.z, 'z', [x + (x < 1 ? 0.0045 : -0.0045), y + (y < 0.6 ? 0.0045 : -0.0045), (E + J.z) / 2], 0.0045, 14))
  g.push(side(grow(j, 0.008), J.z, J.z + 0.0035, 0.0008, [ji]))
  // recess round the resistor, a lead clip, and the shoulder above the tunnel
  for (const q of [-1, 1]) g.push(box(0.006, 0.003, 0.034, [J.x0 - 0.002, R.y + q * 0.0275, R.z]), box(0.006, 0.058, 0.0025, [J.x0 - 0.002, R.y, R.z + q * 0.0165])); g.push(chip(0.008, 0.012, 0.012, 0.002, [J.x0 - 0.003, 0.676, -0.185]))
  g.push(chip(0.07, 0.007, 0.03, 0.003, [0.99, J.y1 + 0.0005, -0.18]))
  // hood over the core's fittings, sloping foot, and ribs
  g.push(back(round([[l - 0.002, 0.791], [l - 0.002, 0.806], [E + 0.006, 0.806], [E - 0.002, 0.796], [E - 0.002, 0.791]], 0.003), 0.985, 1.04, 0.0008))
  for (let k = 0; k < 4; k++) g.push(back([[E, J.y0], [J.z + 0.004, J.y0], [E, J.y0 - 0.045]], 0.962 + k * 0.021, 0.9645 + k * 0.021, 0))
  for (const [x, y] of [[0.955, 0.798], [1.0585, 0.782], [0.939, 0.65], [1.057, 0.61], [0.9335, 0.548]]) { g.push(cyl(0.0065, 0.01, 'z', [x, y, l - 0.0054], 0.0065, 18)); s.push(...bolt([x, y, l - 0.0104], [0, 0, -1], 0.0038, 0.0022, 1.7)) }
  return { duct: done(g), screws: done(s) }
}
/** Middle of the resistor, on the duct piece's wall towards the seats */
const RES = { x: JOINT.x0, y: 0.632, z: -0.185 }
/** Blower resistor: a plate screwed on from the cabin side, three coils in the air stream, and a socket outside. */
export function buildResistor() {
  const { x, y, z } = RES, g: G[] = [], c: G[] = [], s: G[] = []
  g.push(chip(0.003, 0.05, 0.024, 0.001, [x - 0.0015, y, z]), chip(0.016, 0.024, 0.017, 0.002, [x - 0.01, y, z]), chip(0.009, 0.006, 0.02, 0.001, [x - 0.0075, y + 0.013, z]))
  for (const [i, r] of [[-1, 0.0042], [0, 0.0034], [1, 0.0028]] as const) c.push(tube(Array.from({ length: 49 }, (_, k): V3 => { const a = (k / 8) * 2 * Math.PI; return [x + 0.008 + k * 0.0005, y + i * 0.0095 + r * Math.cos(a), z + r * Math.sin(a)] }), 0.0006, 72, 4))
  for (const q of [-0.012, 0, 0.012]) c.push(cyl(0.0008, 0.034, 'x', [x + 0.018, y + q, z + 0.006], 0.0008, 6))
  for (const q of [-1, 1]) s.push(...bolt([x - 0.003, y + q * 0.02, z], [-1, 0, 0], 0.0036, 0.002, 1.7))
  return { body: done(g), coils: done(c), screws: done(s) }
}

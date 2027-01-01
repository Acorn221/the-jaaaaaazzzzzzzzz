import * as THREE from 'three'
import { ARCHES, normalAt, openingAt, SIDE, sideZ as skinZ, tailX, topY } from '../../../geo/body'
import { merge, rbox, tube, type V3 } from '../../chassis/geo'
import { STRIKE_AT } from '../seats/linkage'

/**
 * Boot lining: side trims, quarter pillar trims, header, opening seal, load floor and rear panel. `s` is 1 on the car's right, -1 on its left.
 * DRAWING: workshop manual, Interior Trim, "Trunk Floor and Side Area" and "Quarter Pillar Area": which mouldings there are and where they meet,
 *   four tie-down hooks, one strip of trim in one piece right round the quarter window.
 * PHOTO: three 2008 UK cars (a 1.4 SE manual and two CVTs) and Honda's 2006 boot photos: shapes, colours, lamp on the left only.
 * Distances along the car on the left were scaled from the 2006 side view between the door edge and the tail, about 25 mm. EST: depths and radii.
 */
export const DIM = {
  floorY: 0.477, boardHalf: 0.517, front: -0.93, // the seat brackets stand just ahead of this
  seat: [-0.92, 0.54, -1.13, 1.05, 0.602], // rear face of the upright seatback, bottom and top, and its half width plus 7 mm
 
  waist: 1.054, ledge: 1.012, // the dark trim ends in a ledge that the light pillar trim stands on. PHOTO, solved from three cars: they meet at x -1.62, y 1.06, z 0.54
  lamp: [-1.282, 0.728], // PHOTO: one solve over two tailgate photos and Honda's side view, about 10 mm
  hooks: [-1.09, -1.6], // DRAWING: one near the seat, one near the tail, on each side. PHOTO: the front one stands in the cut-out corner of the board
  notch: [-1.17, 0.465], // PHOTO: the board's front corners are cut back to here (2008 car and a Fit), about 15 mm
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (t: number) => Math.min(1, Math.max(0, t))
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }
/** Piecewise linear x for a height y, points listed bottom to top. */
const along = (pts: readonly (readonly number[])[], y: number) => { let i = 1; while (i < pts.length - 1 && pts[i][1] < y) i++; const [a, b] = [pts[i - 1], pts[i]]; return mix(a[0], b[0], clamp((y - a[1]) / (b[1] - a[1]))) }
/** Rear edge of the rear door opening, bottom to top. */
const JAMB = [[-0.845, 0.325], [-0.87, 0.42], [-0.925, 0.535], [-1.0, 0.618], [-1.05, 0.652], [-1.11, 0.695], [-1.13, 0.75], [-1.13, 0.88], [-1.118, 0.975], [-1.08, 1.07]]
const DOOR = [[-1.085, 1.06], [-0.99, 1.41]]
/**
 * Tailgate opening, one side, sill to roof. PHOTO: solved from three cars with the tailgate up (`OPENING` in geo/body.ts); this is where the
 * black of the seal meets the paint. Everything here that ends at the opening is placed from it.
 */
const RIM: V3[] = Array.from({ length: 181 }, (_, i) => openingAt(((i / 180) - 0.5) * Math.PI))
/** Unit vectors along the opening, and square to it, pointing in towards its middle, at point i of `RIM`. */
const rimIn = (i: number): V3 => {
  const a = RIM[Math.max(0, i - 1)], b = RIM[Math.min(180, i + 1)], l = Math.hypot(b[1] - a[1], b[2] - a[2]) || 1; return [0, (b[2] - a[2]) / l, -(b[1] - a[1]) / l]
}
/** The opening moved `d` in towards its middle and `f` forward. */
const RIM_AT = (d: number, f: number): V3[] => RIM.map((q, i) => { const n = rimIn(i); return [q[0] + f, q[1] + n[1] * d, Math.max(0, q[2] + n[2] * d)] })
/** Height of the lower edge of the opening. */
const SILL = RIM[0][1]
/** Bead of the seal: its middle lies this far in from the edge of the paint. */
const SEAL = { r: 0.011, in: 0.0075, fwd: 0.0055 }
/** Rear edge of the trims: tucked under the seal's lip. */
const LINE = RIM_AT(0.017, 0.017), SIDEWAYS = LINE.filter(q => q[2] > 0.3)
const at = (y: number, k: 0 | 2) => { let i = 1; while (i < SIDEWAYS.length - 1 && SIDEWAYS[i][1] < y) i++; const [a, b] = [SIDEWAYS[i - 1], SIDEWAYS[i]]; return mix(a[k], b[k], clamp((y - a[1]) / (b[1] - a[1]))) }
/** Rear edge of the trim at height y. Below the sill it meets the rear panel. */
function edgeAt(y: number) {
  const up = ss(SILL - 0.05, SILL + 0.03, y), h = Math.max(y, SIDEWAYS[0][1])
  return { z: mix(0.5, at(h, 2), up), x: mix(tailX(Math.max(y, 0.44), 0.5) + 0.079, at(h, 0), up) }
}
const EDGE = { y0: 0.4, d: 0.004, list: [] as { x: number; z: number }[] }
/** The same, read from a table: tracing the skin is slow and this is asked for at every point. */
export function edge(y: number) {
  if (!EDGE.list.length) for (let i = 0; i <= 262; i++) EDGE.list.push(edgeAt(EDGE.y0 + i * EDGE.d))
  const v = Math.min(261.999, Math.max(0, (y - EDGE.y0) / EDGE.d)), i = Math.floor(v), a = EDGE.list[i], b = EDGE.list[i + 1]; return { x: mix(a.x, b.x, v - i), z: mix(a.z, b.z, v - i) }
}
/** Body side in steps of 15 mm, smoothed between: nulls off the end of the car take the nearest value ahead of them. */
const SKIN = { x0: -1.86, y0: 0.4, d: 0.015, nx: 74, ny: 72, z: [] as number[] }
function sideZ(x: number, y: number) {
  const { x0, y0, d, nx, ny, z } = SKIN
  if (!z.length) for (let j = 0; j <= ny; j++) { const row: number[] = []; for (let i = nx; i >= 0; i--) { let v: number; try { v = skinZ(x0 + i * d, y0 + j * d) } catch { v = row[0] } row.unshift(v) } z.push(...row) }
  const u = Math.min(nx - 1e-6, Math.max(0, (x - x0) / d)), v = Math.min(ny - 1e-6, Math.max(0, (y - y0) / d)), i = Math.floor(u), j = Math.floor(v), k = j * (nx + 1) + i
  return mix(mix(z[k], z[k + 1], u - i), mix(z[k + nx + 1], z[k + nx + 2], u - i), v - j)
}
/** Lower anchor of the outer rear belts. */
const BELT = [-0.85, 0.515]
/** Middle of the striker the seatback latches on; its plate bolts to a pad on the trim. */
const STRIKE = [...STRIKE_AT, 0.652]
/** Back edge of the rear door card, bottom to top; copied from `card` in body/doors/geo.ts. */
const CARD = [[-0.79, 0.446], [-0.84, 0.505], [-0.91, 0.61], [-0.975, 0.737], [-1.035, 0.92], [-1.066, 1.025], [-1.084, 1.056]]
/** Front edge: PHOTO (2008 car, rear door open) shows dark trim right up to the door seal, so it ends at the card's edge. */
const frontX = (y: number) => along(CARD, y) - 0.006
/** Inner face of the light trim. */
const pillarZ = (x: number, y: number) => { const e = edge(y); return mix(sideZ(Math.max(x, e.x + 0.08), y) - 0.055, e.z, ss(e.x + 0.12, e.x + 0.004, x)) }
/** Draw `z` in towards `t` by weight `w`, only ever inwards, and rounded where the two meet. */
const draw = (z: number, t: number, w: number, k = 0.014) => { const h = Math.max(k - Math.abs(z - t), 0) / k; return z + w * (Math.min(z, t) - (h * h * k) / 4 - z) }
const inside = (d: number, w = 0.036) => 1 - ss(0, w, d)
/** `along` without corners: averaged over 50 mm of height. */
const eased = (pts: readonly (readonly number[])[], y: number) => (along(pts, y - 0.025) + 2 * along(pts, y - 0.0125) + 2 * along(pts, y) + 2 * along(pts, y + 0.0125) + along(pts, y + 0.025)) / 8
/** Soft max(0, v): the bend is `k` wide. */
const bend = (v: number, k: number) => (v <= -k ? 0 : v >= k ? v : ((v + k) * (v + k)) / (4 * k))
type Curve = readonly V3[]
/** Nearest point of a curve seen square to the side of the car: signed distance (positive behind or above it), and the curve's depth there. */
function near(c: Curve, x: number, y: number) {
  let best = Infinity, sign = 1, z = 0
  for (let i = 1; i < c.length; i++) {
    const a = c[i - 1], b = c[i], ex = b[0] - a[0], ey = b[1] - a[1], t = clamp(((x - a[0]) * ex + (y - a[1]) * ey) / (ex * ex + ey * ey)), dx = x - a[0] - ex * t, dy = y - a[1] - ey * t, d = Math.hypot(dx, dy)
    if (d < best) { best = d; sign = dx * ey - dy * ex <= 0 ? 1 : -1; z = mix(a[2], b[2], t) }
  }
  return { d: best * sign, z }
}
/** `near`, looked up in a table with 6 mm steps: working it out at every point took seconds. */
const tables = new Map<Curve, { d: number; z: number }[]>()
function nearby(c: Curve, x: number, y: number) {
  const x0 = -1.8, y0 = 0.4, h = 0.006, nx = 175, ny = 115; let t = tables.get(c)
  if (!t) { t = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) t.push(near(c, x0 + i * h, y0 + j * h)); tables.set(c, t) }
  const u = Math.min(nx - 1e-6, Math.max(0, (x - x0) / h)), v = Math.min(ny - 1e-6, Math.max(0, (y - y0) / h)), i = Math.floor(u), j = Math.floor(v), k = j * (nx + 1) + i, g = (q: 'd' | 'z') => mix(mix(t[k][q], t[k + 1][q], u - i), mix(t[k + nx + 1][q], t[k + nx + 2][q], u - i), v - j)
  return { d: g('d'), z: g('z') }
}
/**
 * The two side trims, from photos with solved cameras: three 2008 UK cars, a Fit with the same trim photographed from higher up, and Honda's
 * square-on side view of the left one. Left: every line below was found in two to four of them, 5 to 20 mm apart. Right: two photos taken from nearly
 * the same place, so its outline is as good but its depths behind the tower are good to 25 mm at best. EST: the radii, and what the seat hides.
 */
const L = {
  over: 0.602, // over the front of the wheel arch. The tyre's inner side is at 0.6225 and the steel housing's wall at 0.612, so it cannot stand further out
  face: 0.522, front: -1.13, wall: 0.655, // flat face with the lamp; the recessed wall above and ahead of it
  // PHOTO: Honda's side view, its camera solved together with the tailgate photos; height by station: the rounded upper edge of the face, and the arched line where the pocket above it meets the wall. They close up at the column's foot
  lip: [[0.766, -1.332], [0.762, -1.264], [0.759, -1.212], [0.753, -1.17], [0.744, -1.127], [0.735, -1.093], [0.717, -1.05], [0.686, -1.004], [0.616, -0.959], [0.516, -0.922], [0.38, -0.886]],
  arch: [[0.761, -1.353], [0.781, -1.318], [0.793, -1.287], [0.797, -1.253], [0.798, -1.218], [0.789, -1.161], [0.767, -1.109], [0.73, -1.057], [0.68, -1], [0.633, -0.965], [0.533, -0.921], [0.394, -0.879]],
  // above the face the ridge runs outwards as it climbs, on a column whose front edge leans forward
  lean: 0.68, from: 0.795, column: [[-1.332, 0.776], [-1.326, 0.817], [-1.319, 0.855], [-1.313, 0.894], [-1.307, 0.932], [-1.298, 0.979]],
  fold: [[-1.545, 0.5], [-1.525, 0.568], [-1.5, 0.603], [-1.478, 0.627], [-1.445, 0.66], [-1.418, 0.7], [-1.408, 0.78], [-1.43, 0.845], [-1.442, 0.96], [-1.45, 1.06]], // rear edge of the foot, the ridge and the column
  hollow: [[0.575, 0.5], [0.577, 0.72], [0.59, 0.8], [0.622, 0.9], [0.652, 0.95], [0.665, 1.02]], // its deepest line, about x -1.52
  turn: [[-1.6, 0.72], [-1.591, 0.76], [-1.585, 0.81], [-1.573, 0.87], [-1.561, 0.92]], turnZ: [[0.545, 0.7], [0.555, 0.8], [0.575, 0.88], [0.594, 0.92], [0.615, 0.98]], // where it turns in to the opening
}
const soft = (c: Curve): V3[] => { const q = new THREE.CatmullRomCurve3(c.map(p => new THREE.Vector3(...p)), false, 'centripetal'); return Array.from({ length: 97 }, (_, i) => q.getPoint(i / 96).toArray() as V3) }
const R = {
  face: 0.518, crest: -1.3, wall: 0.665,
  back: [[-1.506, 0.53], [-1.493, 0.597], [-1.461, 0.632], [-1.418, 0.674], [-1.37, 0.722]], backZ: [[0.582, 0.53], [0.58, 0.597], [0.575, 0.632], [0.57, 0.674], [0.562, 0.722]], // the rim below, by height. EST: its depth, chosen so that the face stays dark and the band catches the light as in the photos
  // PHOTO: rim of the tower's face, up its back edge, along the almost level top and down the upright front. Traced in A10 and placed at the depth given; it then passes dl2/10 within about 6 px of 800
  ridge: soft([[-1.508, 0.42, 0.582], [-1.506, 0.53, 0.582], [-1.493, 0.597, 0.58], [-1.461, 0.632, 0.575], [-1.418, 0.674, 0.57], [-1.37, 0.722, 0.562], [-1.328, 0.748, 0.55], [-1.284, 0.757, 0.54], [-1.223, 0.759, 0.535], [-1.168, 0.757, 0.532], [-1.138, 0.744, 0.53], [-1.129, 0.7, 0.53], [-1.128, 0.42, 0.53]]),
  // outer edge of the band that rolls over and down behind it, along the wheel arch, a clear step proud of the wall
  band: soft([[-1.59, 0.42, 0.638], [-1.575, 0.54, 0.638], [-1.535, 0.615, 0.636], [-1.478, 0.673, 0.634], [-1.433, 0.702, 0.632], [-1.397, 0.726, 0.63], [-1.362, 0.746, 0.628], [-1.32, 0.768, 0.626], [-1.275, 0.787, 0.622], [-1.23, 0.795, 0.618], [-1.18, 0.791, 0.612], [-1.135, 0.772, 0.612], [-1.108, 0.735, 0.615], [-1.1, 0.66, 0.62], [-1.098, 0.42, 0.62]]),
}
/** The trim over the front of the wheel arch, ahead of the box: PHOTO, the side view: a shoulder 0.34 to 0.38 from the middle of the inner arch. */
const arch = (x: number, y: number, wall: number) => mix(L.over, wall, ss(0.338, 0.385, Math.hypot(x - ARCHES[1][0], y - 0.385)))
function left(x: number, y: number) {
  const back = eased(L.fold, y), lip = eased(L.lip, x), top = Math.max(lip + 0.012, eased(L.arch, x)), climb = L.face + L.lean * bend(y - L.from, 0.03), col = eased(L.column, y)
  // face, or the trim over the front of the wheel arch, up to the lip; then the pocket's sloping floor out to the wall
  const low = mix(L.face, L.over, ss(L.front - 0.013, L.front + 0.015, x)), t = (y - lip) / (top - lip), k = 0.34
  let z = low + (L.wall - low) * (bend(t, k) - bend(t - 1, k))
  z = mix(z, Math.min(climb, L.wall), ss(col + 0.045, col - 0.004, x))
  const foot = z + 0.5 * bend(-1.418 - x, 0.02) * ss(0.76, 0.68, y), xt = eased(L.turn, y), deep = mix(eased(L.hollow, y), eased(L.turnZ, y), ss(-1.525, xt, x))
  return mix(foot, deep, ss(-0.03, 0.06, back - x))
}
function right(x: number, y: number) {
  const r = nearby(R.ridge, x, y), b = nearby(R.band, x, y), up = Math.min(y, 0.72), rx = eased(R.back, up)
  // the face is flat behind its upright front edge, then falls away evenly to its back edge
  const slope = mix(R.face, eased(R.backZ, up), Math.min(1, bend(R.crest - x, 0.045) / Math.max(0.03, R.crest - rx))), inner = Math.max(slope, mix(r.z, R.face, ss(0, 0.024, -r.d)))
  const outer = mix(r.z, b.z, clamp(r.d / Math.max(1e-6, r.d - b.d))), z = mix(mix(inner, outer, ss(-0.012, 0.012, r.d)), R.wall, ss(-0.024, -0.002, b.d))
  // PHOTO: along the floor the face stays straight as far back as x -1.30, so it swells out softly towards its foot; lit from above at x -1.30, y 0.555
  const foot = R.face + 0.075 * bend(-1.31 - x, 0.02) / 0.1
  return mix(Math.min(z, mix(z, foot, ss(0.59, 0.515, y) * ss(-1.44, -1.4, x))), arch(x, y, R.wall), ss(L.front - 0.013, L.front + 0.015, x))
}
/** Both sides on a 4 mm grid, with every edge rounded to about 10 mm as moulded plastic is; without this, edges that cross the mesh at a slant look like saw teeth. */
const FORM = new Map<number, Float64Array>(), GRID = { x0: -1.82, y0: 0.4, h: 0.004, nx: 270, ny: 170 }
type Grid = typeof GRID
/** Cubic between grid points: straight lines between them would show as facets in the reflections. */
function read(t: Float64Array, { x0, y0, h, nx, ny }: Grid, x: number, y: number) {
  const u = Math.min(nx - 2.001, Math.max(1, (x - x0) / h)), v = Math.min(ny - 2.001, Math.max(1, (y - y0) / h)), i = Math.floor(u), j = Math.floor(v), W = (q: number) => [(1 - q) ** 3 / 6, (3 * q ** 3 - 6 * q * q + 4) / 6, (-3 * q ** 3 + 3 * q * q + 3 * q + 1) / 6, q ** 3 / 6], a = W(u - i), b = W(v - j)
  let z = 0; for (let m = 0; m < 4; m++) for (let n = 0; n < 4; n++) z += a[n] * b[m] * t[(j + m - 1) * (nx + 1) + i + n - 1]; return z
}
/** Heights of a surface on a grid, evened out. */
function table(f: (x: number, y: number) => number, { x0, y0, h, nx, ny }: Grid, passes: number) {
  const w = nx + 1, t = new Float64Array(w * (ny + 1)); for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) t[j * w + i] = f(x0 + i * h, y0 + j * h)
  for (let pass = 0; pass < passes; pass++) { const o = t.slice(), d = pass % 2 ? w : 1; for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const k = j * w + i; t[k] = (o[k - d] + 2 * o[k] + o[k + d]) / 4 } }
  return t
}
function form(s: 1 | -1, x: number, y: number) {
  let t = FORM.get(s); if (!t) FORM.set(s, t = table(s < 0 ? left : right, GRID, 6))
  return read(t, GRID, x, y)
}
/** Inner face of the dark side trim. */
export function sideFace(s: 1 | -1, x: number, y: number) {
  const D = DIM, e = edge(y), skin = sideZ(Math.max(x, e.x + 0.08), y)
  let z = draw(skin - mix(0.11, 0.066, ss(0.75, 0.98, y)), form(s, x, y), 1, 0.006)
  z = draw(z, STRIKE[2], inside(Math.hypot(x - STRIKE[0], y - STRIKE[1]) - 0.05, 0.03))
  // clear of the seatback when it is up
  const [sx0, sy0, sx1, sy1, sz] = D.seat, back = mix(sx0, sx1, Math.max(0, (y - sy0) / (sy1 - sy0))) - 0.015
  if (z < sz) z = mix(z, sz, ss(back - 0.014, back, x))
  z = mix(z, pillarZ(x, y) - 0.022, ss(D.ledge - 0.022, D.ledge, y))
  // PHOTO: hollow for the rear belt's lower anchor, a bolt at x -0.85, y 0.515 in Honda's side view (Shell.tsx)
  z = Math.max(z, mix(z, 0.682, inside(Math.hypot(x - BELT[0], y - BELT[1]) - 0.036, 0.016)))
  // steps in behind the door's edge
  z = Math.min(z, mix(z, sideZ(x, y) - 0.105, ss(frontX(y) - 0.055, frontX(y) - 0.025, x)))
  return mix(z, e.z, ss(e.x + 0.12, e.x + 0.004, x))
}
/** Grid of rows joined into a surface. Each row is resampled by length, so steep steps get their share of points. */
function sheet(rows: V3[][], n: number, even = false) {
  const p: number[] = [], uv: number[] = [], idx: number[] = []
  rows.forEach((r, j) => {
    const len = [0]; for (let i = 1; i < r.length; i++) len.push(len[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1], r[i][2] - r[i - 1][2]))
    let k = 1
    for (let i = 0; i <= n; i++) {
      const d = even ? len[i] : (len[len.length - 1] * i) / n; while (k < r.length - 1 && len[k] < d) k++
      const t = clamp((d - len[k - 1]) / (len[k] - len[k - 1] || 1)), a = r[k - 1], b = r[k]
      p.push(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)); uv.push(d, r[0][1])
      if (i && j) { const q = j * (n + 1) + i; idx.push(q, q - 1, q - n - 2, q, q - n - 2, q - n - 1) }
    }
  })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
const roll = (d: number, r: number) => { const e = clamp(1 - d / r); return (1 - Math.sqrt(1 - e * e)) * r * 1.5 }
const line = (n: number, f: (t: number) => V3) => Array.from({ length: n + 1 }, (_, i) => f(i / n))

export function sideTrim(s: 1 | -1) {
  const y0 = DIM.floorY - 0.012, N = 156, face = (x: number, y: number) => sideFace(s, x, y)
  const wall = sheet(Array.from({ length: N + 1 }, (_, j) => {
    const y = mix(y0, DIM.waist, j / N), a = frontX(y), e = edge(y).x
    return line(236, t => { const x = mix(a, e, t); return [x, y, s * (face(x, y) + roll(Math.min(a - x, DIM.waist - y), 0.014) * ss(e, e + 0.12, x))] })
  }), 236, true) // even steps of 4 mm both ways: steps that cross the grid at a slant stay smooth
  // shade from the shape itself, not from the triangles, so the steps look moulded and not creased
  const P = wall.attributes.position, Q = wall.attributes.normal, v = new THREE.Vector3(), h = 0.005
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i); if (frontX(y) - x < 0.016 || DIM.waist - y < 0.016 || x - edge(y).x < 0.006) continue
    v.set((face(x + h, y) - face(x - h, y)) / (2 * h), (face(x, y + h) - face(x, y - h)) / (2 * h), -s).normalize()
    if (v.x * Q.getX(i) + v.y * Q.getY(i) + v.z * Q.getZ(i) < 0) v.negate(); Q.setXYZ(i, v.x, v.y, v.z)
  }
  // foot of the moulding: covers the floor between the board and the wall
  const foot = sheet([0, 1].map(k => line(160, t => { const x = mix(DIM.front, edge(y0).x, t); return [x, DIM.floorY - 0.006, s * (k ? Math.max(face(x, DIM.floorY), DIM.boardHalf) + 0.004 : (x > DIM.notch[0] - 0.01 ? DIM.notch[1] : DIM.boardHalf) - 0.012)] })), 90)
  // closes the gap to the door along its opening: out from the front edge to the door's inner panel, then back to the body. At its foot it stays inside the steel flange, which curves inwards there
  const jamb = sheet([0, 1, 2].map(k => line(40, t => { const y = mix(DIM.floorY + 0.004, DIM.waist, t), x = along(JAMB, y) + 0.034, o = sideZ(x, y) - mix(0.1, 0.082, ss(0.485, 0.56, y)), a = frontX(y); return [k ? a - 0.002 : x, y, s * (k === 2 ? Math.min(o - 0.01, face(a, Math.max(y, 0.44)) + 0.016) : o + k * 0.008)] })), 40)
  // PHOTO: the section of the sill trim runs on round the lower corner, just inside the seal, narrows fast and is gone a hand's breadth up the side, where the moulding itself meets the seal. They join at z 0.352 (solved to about 6 mm)
  const i0 = RIM.findIndex((q, i) => q[2] + rimIn(i)[2] * 0.028 > 0.3505), i1 = RIM.findIndex(q => q[1] > 0.9), corner = sheet([[0.004, 0.012], [0.026, 0.012], [0.029, 0.013], [0.032, 0.017], [0.0345, 0.022], [0.035, 0.026], [0.035, 0.044], [0.035, 0.061], [0.0345, 0.064], [0.032, 0.068], [0.028, 0.0705], [0.02, 0.072], [0, 0.0725], [-1, 0.073]].map(([d, f]) => line(90, t => {
    const v = i0 + (i1 - i0) * t, i = Math.floor(v), up = ss(0, 0.42, t), D = mix(d, Math.min(d, 0.008 + 0.1 * Math.max(0, d - 0.008)), up), G = mix(f, 0.012 + (f - 0.012) * 0.3, up)
    // the last row runs down to the floor at the corner, and out into the wall further up
    const q = [i, Math.min(180, i + 1)].map((k): V3 => { const n = rimIn(k), [x, y, z] = RIM[k], o: V3 = [x + G, y - n[1] * 0.05, z - n[2] * 0.05]; return d > -1 ? [x + G, y + n[1] * D, z + n[2] * D] : [o[0], mix(DIM.floorY - 0.008, o[1], ss(0.1, 0.6, t)), mix(z, o[2], ss(0, 0.6, t))] })
    return [mix(q[0][0], q[1][0], v - i), mix(q[0][1], q[1][1], v - i), s * mix(q[0][2], q[1][2], v - i)]
  })), 90, true)
  const parts = [wall, foot, jamb, corner]
  // DRAWING, PHOTO: panel line high on the right, behind the wheel box, drawn as a lid standing 2 mm proud. EST: its size
  if (s > 0) parts.push(sheet(Array.from({ length: 13 }, (_, j) => { const y = mix(0.795, 0.925, j / 12); return line(20, t => { const x = mix(-1.47, -1.6, t), d = Math.min(-1.47 - x, x + 1.6, y - 0.795, 0.925 - y); return [x, y, face(x, y) - 0.002 + roll(d, 0.004)] }) }), 20))
  return merge(parts)
}
const PILLAR: Grid = { x0: -1.72, y0: 0.96, h: 0.005, nx: 160, ny: 104 }
/** Light trim right round the quarter window, one piece. Its bend towards the tailgate runs slantwise across the triangles, so height and light come from an evened grid: from the triangles alone it showed as a row of teeth. */
export function pillarTrim(s: 1 | -1) {
  const win = SIDE.quarter as [number, number][], c = [-1.2, 1.235], y0 = DIM.waist - 0.004, y1 = 1.385
  const outer: [number, number][] = [
    ...line(24, t => [mix(edge(y0).x, along(DOOR, y0), t), y0, 0]), ...line(24, t => { const y = mix(y0, 1.425, t); return [along(DOOR, y), y, 0] }),
    ...line(16, t => [mix(-1.0, edge(y1).x, t), mix(1.425, y1, t), 0]), ...line(40, t => { const y = mix(y1, y0, t); return [edge(y).x, y, 0] }),
  ].map(([x, y]) => [x, y])
  const hit = (poly: [number, number][], a: number): [number, number] => {
    const dx = Math.cos(a), dy = Math.sin(a); let best = Infinity
    for (let i = 0; i < poly.length; i++) {
      const [px, py] = poly[i], [qx, qy] = poly[(i + 1) % poly.length], ex = qx - px, ey = qy - py, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue
      const u = ((px - c[0]) * ey - (py - c[1]) * ex) / den, v = ((px - c[0]) * dy - (py - c[1]) * dx) / den
      if (u > 0 && v >= -1e-6 && v <= 1 + 1e-6) best = Math.min(best, u)
    }
    return [c[0] + dx * best, c[1] + dy * best]
  }
  const rays = [...outer, ...win].map(([x, y]) => Math.atan2(y - c[1], x - c[0])); for (let i = 0; i < 180; i++) rays.push(((i + 0.5) / 180) * 2 * Math.PI - Math.PI)
  const A = rays.sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 0.004); A.push(A[0] + 2 * Math.PI)
  const n = 26, p: number[] = [], uv: number[] = [], idx: number[] = [], t0 = table(pillarZ, PILLAR, 10), Z = (x: number, y: number) => read(t0, PILLAR, x, y), light: V3[] = []
  A.forEach((a, i) => {
    const w = hit(win, a), o = hit(outer, a), L = Math.hypot(o[0] - w[0], o[1] - w[1])
    for (let k = 0; k <= n; k++) {
      // the first two points form the return to the glass
      const d = k < 2 ? 0 : L * ((k - 1) / (n - 1)) ** 1.5, t = d / L, x = mix(w[0], o[0], t), y = mix(w[1], o[1], t), z = k ? Z(x, y) + roll(d, 0.02) : sideZ(x, y) - 0.012
      const e = 0.002, bend = (roll(d + 0.0005, 0.02) - roll(Math.max(0, d - 0.0005), 0.02)) / 0.001 / L; light.push([(Z(x + e, y) - Z(x - e, y)) / (2 * e) + bend * (o[0] - w[0]), (Z(x, y + e) - Z(x, y - e)) / (2 * e) + bend * (o[1] - w[1]), -s])
      p.push(x, y, s * z); uv.push(x, y); if (i && k) { const q = i * (n + 1) + k; idx.push(q, q - 1, q - n - 2, q, q - n - 2, q - n - 1) }
    }
  })
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals()
  const N = g.attributes.normal; light.forEach((q, i) => { if (i % (n + 1) < 2) return; const l = Math.hypot(...q) * Math.sign(q[0] * N.getX(i) + q[1] * N.getY(i) + q[2] * N.getZ(i) || 1); N.setXYZ(i, q[0] / l, q[1] / l, q[2] / l) })
  return g
}
/** End of the roof lining above the opening. */
export function header() {
  const top = LINE.filter(q => q[1] > 1.3), pick = (z: number): V3 => { const a = Math.min(top[0][2], Math.max(top[top.length - 1][2] + 1e-6, Math.abs(z))); for (let i = 1; i < top.length; i++) { const [p, q] = [top[i - 1], top[i]]; if (a <= p[2] && a >= q[2] && p[2] > q[2]) { const t = (a - q[2]) / (p[2] - q[2]); return [mix(q[0], p[0], t), mix(q[1], p[1], t), z] } } return [...top[0].slice(0, 2), z] as V3 }
  return sheet([0, 0.08, 0.2, 0.4, 0.6, 0.8, 1].map(k => line(80, t => { const z = mix(-0.455, 0.455, t), [x, y] = pick(z), x1 = -1.38; return [mix(x, x1, k), mix(y, topY(x1, z) - 0.024, ss(0.35, 1, k)), z] })), 80)
}
/** Rubber seal up the back of the rear door opening. */
function doorSeal(s: 1 | -1) {
  const low = line(24, t => { const y = mix(DIM.floorY + 0.009, DIM.waist - 0.01, t), x = frontX(y) + 0.003; return [x, y, s * (sideFace(s, x, y) + 0.008)] }), high = line(16, t => { const y = mix(DIM.waist + 0.02, 1.405, t), x = along(DOOR, y) + 0.004; return [x, y, s * (pillarZ(x, y) + 0.008)] })
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...low, ...high].map(q => new THREE.Vector3(...q)), false, 'centripetal'), 160, 0.008, 10)
}
/** PHOTO: one unbroken black seal right round the opening: a fat outer bead over the edge of the paint and a flatter lip that laps the trims. */
export function seal() {
  const ring = (d: number, f: number, r: number, squash: number) => {
    const half = RIM_AT(d, f), v = [...half, ...half.slice(1, -1).reverse().map(([x, y, z]): V3 => [x, y, -z])].map(q => new THREE.Vector3(...q)).reduce<THREE.Vector3[]>((k, q) => (k.length && q.distanceTo(k[k.length - 1]) < 0.012 ? k : [...k, q]), [])
    if (v[0].distanceTo(v[v.length - 1]) < 0.008) v.pop()
    const c = new THREE.CatmullRomCurve3(v, true, 'centripetal'), N = 420, m = 12, p: number[] = [], idx: number[] = []
    for (let i = 0; i < N; i++) {
      const o = c.getPointAt(i / N), t = c.getTangentAt(i / N), n = new THREE.Vector3(0, 1.0 - o.y, -o.z); n.addScaledVector(t, -n.dot(t)).normalize(); const b = new THREE.Vector3().crossVectors(t, n)
      for (let j = 0; j < m; j++) { const a = (j / m) * 2 * Math.PI, u = r * Math.cos(a), w = r * squash * Math.sin(a); p.push(o.x + n.x * u + b.x * w, o.y + n.y * u + b.y * w, o.z + n.z * u + b.z * w); const q = i * m + j, q1 = i * m + ((j + 1) % m), e = ((i + 1) % N) * m; idx.push(q, q1, e + j, q1, e + ((j + 1) % m), e + j) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g
  }
  return merge([ring(SEAL.in, SEAL.fwd, SEAL.r, 1), ring(SEAL.in + 0.0145, SEAL.fwd + 0.005, 0.009, 0.45), doorSeal(1), doorSeal(-1)])
}
/** Spare wheel lid. Its cut edge runs straight back at each side (PHOTO, 2008 cars), and a strip at the front is hinged and clipped to the floor (DRAWING). */
export function board() {
  const rear = (z: number) => Math.max(tailX(0.46, z) + 0.082, -1.82), [nx, nz] = DIM.notch
  const slab = (h: number, n: number, top: number, thick: number, bevel: number) => {
    const s = new THREE.Shape(); s.moveTo(DIM.front, -n); if (n < h) { s.lineTo(nx, -n); s.lineTo(nx, -h) }
    for (let i = 0; i <= 24; i++) { const z = mix(-h, h, i / 24); s.lineTo(rear(z), z) } if (n < h) { s.lineTo(nx, h); s.lineTo(nx, n) } s.lineTo(DIM.front, n); s.closePath()
    return new THREE.ExtrudeGeometry(s, { depth: thick - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3 }).rotateX(Math.PI / 2).translate(0, top - bevel, 0)
  }
  // over the rails there is room for a few millimetres only, so the carpet's edge lies on the steel and the board itself fits between them. EST: both thicknesses
  return merge([slab(DIM.boardHalf, nz, DIM.floorY, 0.006, 0.002), slab(0.443, 0.443, DIM.floorY - 0.004, 0.014, 0.002)])
}
/** Panel inside the tail below the sill, with a vent each side (DRAWING, and the 2006 side view for the slats). */
export function rearPanel() {
  const n = 48, wall = sheet([[0.4, 0.078], [0.5, 0.08], [0.55, 0.082], [0.576, 0.086]] /* ends under the sill trim, clear of the painted channel */.map(([y, d]) => line(n, t => { const z = mix(-0.54, 0.54, t); return [tailX(y, z) + d, y, z] })), n)
  const slats = [-1, 1].flatMap(s => Array.from({ length: 4 }, (_, i) => { const y = 0.496 + i * 0.012; return rbox(0.004, 0.006, 0.14, 0.0015).translate(tailX(y, 0.3) + 0.079, y, s * 0.3) }))
  return merge([wall, ...slats])
}
/** Folding tie-down loops, 6 mm bolts. */
export function hooks() {
  return merge([-1, 1].flatMap(s => DIM.hooks.flatMap(x => {
    const z = s * (DIM.boardHalf + 0.011), y = DIM.floorY - 0.004
    return [tube([[-0.013, 0.002, 0], [-0.015, 0.016, 0], [-0.008, 0.028, 0], [0.008, 0.028, 0], [0.015, 0.016, 0], [0.013, 0.002, 0]], 0.0028, 40, 10).rotateZ(-1.2).translate(x, y + 0.002, z), rbox(0.034, 0.003, 0.018, 0.001).translate(x, y, z), rbox(0.009, 0.006, 0.009, 0.002).translate(x + 0.01, y + 0.003, z)]
  })))
}
/**
 * Daylight through the open tailgate as vertex colours. From the measured opening below the load cover, which shuts out the sky (PHOTO: faces turned up are nearly black), and the trim's own shape: every point asks
 * which parts of the opening it can see past the rest of the moulding, so the pocket over the lamp goes dark and the edges turned to the opening catch the light. EST: the share of
 * light that has bounced round the boot first.
 */
function daylight(g: THREE.BufferGeometry) {
  const lamps: V3[] = [], from = RIM.filter(q => q[1] < 0.92 && q[1] > SILL + 0.02)
  for (let j = 0; j < 4; j++) { const q = from[Math.floor(((j + 0.5) / 4) * from.length)]; for (let i = -2; i <= 2; i++) lamps.push([q[0] - 0.12, q[1], (q[2] * i) / 2.3]) }
  // light at the wall itself, on a 12 mm grid
  const h = 0.012, x0 = -1.8, y0 = 0.468, nx = 78, ny = 50, maps = new Map<number, Float64Array>(), reach = [0.012, 0.024, 0.04, 0.06, 0.085, 0.12, 0.17]
  const at = (s: 1 | -1, x: number, y: number) => {
    let t = maps.get(s)
    if (!t) {
      t = new Float64Array((nx + 1) * (ny + 1)); maps.set(s, t)
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const px = x0 + i * h, py = y0 + j * h, d = 0.006, f = (a: number, b: number) => sideFace(s, a, b), z = f(px, py), gx = (f(px + d, py) - f(px - d, py)) / (2 * d), gy = (f(px, py + d) - f(px, py - d)) / (2 * d), nl = Math.hypot(gx, gy, 1), n = [gx / nl, gy / nl, -1 / nl]
        let e = 0, open = 0
        for (const l of lamps) {
          const v = [l[0] - px, l[1] - py, s * l[2] - z], m = Math.hypot(v[0], v[1], v[2]), c = (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / m; if (c <= 0) continue
          let see = 1; for (const q of reach) { const k = q / m; see = Math.min(see, ss(-0.012, 0.004, f(px + v[0] * k, py + v[1] * k) - (z + v[2] * k) + 0.002)) } e += (see * c) / (0.25 + m * m)
        }
        for (let a = 0; a < 8; a++) for (const lift of [0.5, 1.3]) { let see = 1; const cx = Math.cos(a * Math.PI / 4), cy = Math.sin(a * Math.PI / 4); for (const q of [0.02, 0.045, 0.08]) see = Math.min(see, ss(-0.014, 0.004, f(px + cx * q, Math.max(0.47, py + cy * q)) - (z - q * lift) + 0.002)); open += see / 16 }
        t[j * (nx + 1) + i] = Math.min(1, 0.05 + 0.2 * open ** 1.4 * (1 + 0.5 * Math.min(0, -n[1])) + 1.7 * (e / lamps.length) ** 1.5)
      }
      // three light blurs: the few sample lights otherwise leave streaks
      for (let k = 0; k < 3; k++) { const o = t.slice(), w = nx + 1; for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const q = j * w + i; t[q] = (4 * o[q] + o[q - 1] + o[q + 1] + o[q - w] + o[q + w]) / 8 } }
    }
    const u = Math.min(nx - 1e-6, Math.max(0, (x - x0) / h)), v = Math.min(ny - 1e-6, Math.max(0, (y - y0) / h)), i = Math.floor(u), j = Math.floor(v), k = j * (nx + 1) + i
    return mix(mix(t[k], t[k + 1], u - i), mix(t[k + nx + 1], t[k + nx + 2], u - i), v - j)
  }
  const P = g.attributes.position, c = new Float32Array(P.count * 3)
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), v = Math.abs(z) < 0.44 ? 0.4 : mix(at(z < 0 ? -1 : 1, x, y), 0.55, ss(0.06, 0.02, x - edge(y).x)); c.fill(v, i * 3, i * 3 + 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
/** Everything above as plain geometry, made in the worker (perf/builders.ts). */
export function buildBoot() {
  const [x, y] = DIM.lamp, z = -sideFace(-1, x, y)
  return {
    light: merge([pillarTrim(1), pillarTrim(-1)]), dark: daylight(merge([sideTrim(1), sideTrim(-1), rearPanel()])), seal: seal(), board: board(), hooks: hooks(),
    crease: merge([rbox(0.004, 0.0016, DIM.boardHalf * 2 - 0.01, 0.0006), rbox(0.004, 0.0016, DIM.boardHalf * 2 - 0.01, 0.0006).translate(-0.035, 0, 0)]).translate(-0.98, DIM.floorY + 0.0002, 0),
    bezel: rbox(0.066, 0.042, 0.006, 0.0025).translate(x, y, z + 0.001), lens: rbox(0.056, 0.033, 0.007, 0.003).translate(x, y, z + 0.0035),
  }
}

/**
 * The measured form of the dashboard: one dark moulding from door to door, and the raised grey centre. Car axes, metres.
 * PHOTO: a 2008 UK 1.4 SE, from two photos solved together (back seat and passenger's door) with a third of the console. Checks: the
 * glove box's outer seam comes out at one z along its whole height within 3 mm, the grey panel's left edge within 1 mm, and
 * the buttons and knobs within about 10 mm of a separate solve from the 2005 brochure. Expect 10 to 15 mm of error in x and y.
 */
import { FIELDS, sideZ, topY } from '../../../geo/body'
import * as THREE from 'three'
import type { P2 } from './anchors'

export type V3 = [number, number, number]
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t) }

/** Smooth curve through points at rising parameters, without overshoot. */
export function smooth(t: number[], cols: number[][]) {
  const n = t.length, m = cols.map(v => {
    const d = t.slice(1).map((q, i) => (v[i + 1] - v[i]) / (q - t[i])), o = new Array<number>(n)
    for (let i = 1; i < n - 1; i++) { const a = t[i] - t[i - 1], b = t[i + 1] - t[i], w = 2 * b + a, u = b + 2 * a; o[i] = d[i - 1] * d[i] <= 0 ? 0 : (w + u) / (w / d[i - 1] + u / d[i]) }
    o[0] = d[0]; o[n - 1] = d[n - 2]; return o
  })
  return (q: number): number[] => {
    let a = 0, b = n - 1; while (b - a > 1) { const c = (a + b) >> 1; if (t[c] > q) b = c; else a = c }
    const h = t[b] - t[a], u = clamp((q - t[a]) / h), u2 = u * u, u3 = u2 * u
    return cols.map((v, i) => (2 * u3 - 3 * u2 + 1) * v[a] + (u3 - 2 * u2 + u) * h * m[i][a] + (3 * u2 - 2 * u3) * v[b] + (u3 - u2) * h * m[i][b])
  }
}
const through = (p: P2[]) => { const i = p.map((_, k) => k), f = smooth(i, [p.map(v => v[0]), p.map(v => v[1])]); return (v: number) => f(v) as P2 }

/** Height of the seam between the airbag panel and the glove box. */
export const SEAM_Y = 0.961
/** Rows from the windscreen to the seam, in the middle of the car and at the doors. */
const PAD_MID: P2[] = [[1.195, 1.004], [1.16, 1.0], [1.1, 1.008], [1.0, 1.017], [0.92, 1.017], [0.87, 1.011], [0.82, 1.002], [0.77, 0.99], [0.73, 0.978], [0.705, 0.9685], [0.688, SEAM_Y]]
const PAD_END: P2[] = [[1.195, 1.0], [1.16, 0.996], [1.1, 0.997], [1.0, 0.996], [0.89, 0.995], [0.84, 0.994], [0.782, 0.99], [0.732, 0.983], [0.686, 0.973], [0.656, 0.966], [0.636, SEAM_Y]]
/** Rows from the seam down: out towards the seats, then rolling under to the shelf (glove box) or on down to the shelf's end (pods). */
const FACE_MID: P2[] = [[0.688, SEAM_Y], [0.655, 0.944], [0.62, 0.923], [0.593, 0.904], [0.575, 0.885], [0.566, 0.855], [0.565, 0.82], [0.57, 0.795], [0.587, 0.763], [0.612, 0.736], [0.64, 0.725], [0.662, 0.722]]
const FACE_END: P2[] = [[0.636, SEAM_Y], [0.606, 0.942], [0.594, 0.92], [0.587, 0.9], [0.583, 0.88], [0.579, 0.856], [0.582, 0.82], [0.589, 0.8], [0.604, 0.77], [0.625, 0.738], [0.652, 0.7], [0.684, 0.662]]
export const PAD_ROWS = PAD_MID.length - 1, FACE_ROWS = FACE_MID.length - 1
const pm = through(PAD_MID), pe = through(PAD_END), fm = through(FACE_MID), fe = through(FACE_END)
/** How far the section has turned into the one at the doors: nothing in the middle, all of it 675 mm out. */
export const turn = (z: number) => clamp((Math.abs(z) - 0.2) / 0.475, 0, 1.05) ** 2
const mix = (a: P2, b: P2, k: number): P2 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
/** Room under the outer skin at x: more where the scuttle panel lies, which stands 13 mm below the skin (body/Front.tsx). */
const room = (x: number, z: number) => { const g = lerp(0.03, 0.005, ss(1.05, 1.19, x)); if (x < 1.0) return g; const q = clamp(z, -0.66, 0.66)
  return Math.max(g, 0.022 * ss(0.02, 0, FIELDS.cowl(x, topY(x, q), q))) }
/** Towards the doors the front edge is drawn back, clear of the driver's wiper boss and the ends of the scuttle's trough. */
const drawn = (x: number, z: number) => (x < 1.05 ? x : 1.05 + (x - 1.05) * (1 - 0.56 * ss(0.465, 0.53, Math.abs(z))))
/** Pad surface at row v (0 at the windscreen, PAD_ROWS at the seam), always clear of the windscreen and the scuttle. */
export const pad = (v: number, z: number): P2 => { const p = mix(pm(v), pe(v), turn(z)), x = drawn(p[0], z); return [x, Math.min(p[1], topY(x, clamp(z, -0.66, 0.66)) - room(x, z))] }
export const face = (v: number, z: number): P2 => mix(fm(v), fe(v), turn(z))
const find = (f: (v: number) => number, max: number, q: number) => { let a = 0, b = max; for (let i = 0; i < 18; i++) { const c = (a + b) / 2; if (f(c) > q) a = c; else b = c } return (a + b) / 2 }
/** Row of the face at a height. */
export const rowAt = (y: number, z: number) => find(v => face(v, z)[1], FACE_ROWS, y)
/** x of the dark face at a height and distance across. Asked for at every point of the grey panel, so it is read from a table. */
const NY = 240, NZ = 60, Y0 = 0.7, Y1 = SEAM_Y, Z1 = 0.7
let table: Float32Array | null = null
const fill = () => { const t = new Float32Array((NY + 1) * (NZ + 1)); for (let j = 0; j <= NZ; j++) { const z = (j / NZ) * Z1; for (let i = 0; i <= NY; i++) t[j * (NY + 1) + i] = face(rowAt(lerp(Y0, Y1, i / NY), z), z)[0] } return t }
export const faceX = (y: number, z = 0) => {
  const t = (table ??= fill()), a = clamp((y - Y0) / (Y1 - Y0)) * NY, b = clamp(Math.abs(z) / Z1) * NZ, i = Math.min(NY - 1, Math.floor(a)), j = Math.min(NZ - 1, Math.floor(b)), u = a - i, w = b - j, q = j * (NY + 1) + i
  return lerp(lerp(t[q], t[q + 1], u), lerp(t[q + NY + 1], t[q + NY + 2], u), w)
}
/** Height of the pad at x. */
export const padY = (x: number, z = 0) => pad(find(v => pad(v, z)[0], PAD_ROWS, x), z)[1]

/** Half width of the moulding: 5 mm short of the shut door's card, then drawing in to the end of the shelf. PHOTO for the outline */
const outline = smooth([0.66, 0.7, 0.738, 0.77, 0.8, 0.82, 0.856, 0.88, 0.9, 0.92, 0.942, 0.961, 1.05], [[0.655, 0.66, 0.67, 0.68, 0.686, 0.686, 0.683, 0.679, 0.677, 0.677, 0.678, 0.679, 0.674]])
const halfWidth = (y: number) => Math.min(outline(y)[0], sideZ(face(rowAt(clamp(y, 0.662, SEAM_Y), 0.67), 0.67)[0], y) - 0.058)
const ENDS = { y0: 0.55, d: 0.002, z: [] as number[] }
/** The same from a table with 2 mm steps: tracing the body's skin at every point would be slow. */
export const endZ = (y: number) => {
  const { y0, d, z } = ENDS; if (!z.length) for (let i = 0; i <= 300; i++) z.push(halfWidth(y0 + i * d))
  const u = clamp((y - y0) / d, 0, 299.999), i = Math.floor(u); return z[i] + (z[i + 1] - z[i]) * (u - i)
}

/**
 * The grey centre: a rounded pod for the vents standing on the pad, a ledge, then the radio's leaning face, rolling under above the
 * heater knobs. `s` runs up the surface; on the face it is the height y.
 */
export const TOP = 1.145
const STACK: [number, number, number][] = [[0.76, 0.532, 0.76], [0.785, 0.5215, 0.785], [0.8, 0.517, 0.8], [0.82, 0.5125, 0.82], [0.845, 0.5105, 0.845], [0.862, 0.512, 0.862], [0.879, 0.5176, 0.879], [0.9, 0.5328, 0.9], [0.925, 0.551, 0.925], [0.95, 0.569, 0.95], [0.96, 0.5765, 0.96], [0.968, 0.586, 0.966],
  [0.977, 0.602, 0.9675], [0.99, 0.638, 0.965], [0.997, 0.648, 0.968], [1.03, 0.6745, 1.006], [1.041, 0.684, 1.02], [1.054, 0.703, 1.034], [1.075, 0.75, 1.0455], [1.097, 0.8, 1.043], [1.12, 0.855, 1.029], [TOP, 0.905, 1.0165]]
/** Round the dials: a sill sloping out from under them to join the dark face, and low shoulders beside the hood. */
const DRIVER: [number, number, number][] = [[0.715, 0.632, 0.715], [0.735, 0.608, 0.735], [0.76, 0.583, 0.76], [0.8, 0.565, 0.8], [0.83, 0.561, 0.83], [0.86, 0.564, 0.86], [0.885, 0.575, 0.885], [0.905, 0.592, 0.905], [0.93, 0.614, 0.93], [0.96, 0.637, 0.96], [0.99, 0.657, 0.983], [1.01, 0.676, 0.991], [1.035, 0.706, 0.996], [1.075, 0.765, 1.0], [1.11, 0.84, 1.008], [TOP, 0.905, 1.0155]]
const curve = (t: [number, number, number][]) => { const f = smooth(t.map(v => v[0]), [t.map(v => v[1]), t.map(v => v[2])]); return (s: number) => f(s) as P2 }
export const stack = curve(STACK), driver = curve(DRIVER)
/** The dark moulding at the same s. */
export const under = (s: number, z: number): P2 => (s <= SEAM_Y ? [faceX(s, z), s] : pad(PAD_ROWS - (PAD_ROWS - 4) * ((s - SEAM_Y) / (TOP - SEAM_Y)) ** 1.1, z))

/**
 * Light and shade that the shape gives itself: the upper surfaces face the windscreen, the lower ones roll away under it.
 * PHOTO: from the back seat the grey panel falls from light silver at the vents to a dark mid grey at its foot. About half of
 * that fall is put here, because a photo from the open door shows the foot lighter. EST for the split.
 */
const LOWS = [0.66, 0.72, 0.78, 0.82, 0.85, 0.875, 0.9, 0.93, 0.97, 1.05]
/** For the dark moulding, and for the grey panel. */
const tone = smooth(LOWS, [[0.36, 0.36, 0.4, 0.58, 0.98, 1.2, 1.38, 1.46, 1.46, 1.35], [0.46, 0.47, 0.5, 0.56, 0.68, 0.88, 1.04, 1.1, 1.12, 1.12]])
export function shade(g: THREE.BufferGeometry, grey: 0 | 1 = 0, least = 0) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.fill(Math.max(least, tone(p.getY(i))[grey]), i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}

/** The hood's edge, [z, y, x]: its feet stand on the grey panel and its middle reaches 70 mm further back. PHOTO: outline from the back seat, overhang from the passenger's door. */
const LIP: V3[] = [[0.145, 0.984, 0.632], [0.1405, 0.992, 0.625], [0.143, 1.005, 0.616], [0.154, 1.024, 0.601], [0.176, 1.052, 0.58], [0.206, 1.073, 0.562], [0.26, 1.085, 0.551], [0.313, 1.0865, 0.549], [0.367, 1.08, 0.555], [0.414, 1.064, 0.569], [0.46, 1.038, 0.591], [0.49, 1.008, 0.615], [0.4985, 0.993, 0.626], [0.4945, 0.985, 0.632]]
export const HOOD_Z = 0.32
let lipPts: THREE.Vector3[] | undefined
export const hoodLip = () => (lipPts ??= new THREE.CatmullRomCurve3(LIP.map(v => new THREE.Vector3(...v)), false, 'centripetal').getSpacedPoints(80))
/** Top of the hood behind a point (z, y, x) of its lip, t from 0 at the lip to 1 where it has sunk into the pad. It sweeps in on the left and falls sooner there. PHOTO for the outline from the back seat */
export function hoodTop(z: number, y: number, x: number, t: number): V3 {
  const e = ss(0, 1, t), l = z < HOOD_Z, w = HOOD_Z + (z - HOOD_Z) * (1 + (l ? -0.38 : 0.1) * ss(0, l ? 1 : 0.45, t))
  return [lerp(x + 0.007, 0.94, t), lerp(y, padY(0.94, w) - 0.004, e ** lerp(1.2, 0.6, clamp((HOOD_Z - z) / 0.17))), w]
}
/** Where the hood comes out of a surface below it at one x: its left and right edge there, or null behind the hood. */
export function hoodSpan(x: number, floor: number): P2 | null {
  const p = hoodLip().map(q => hoodTop(q.x, q.y, q.z, clamp((x - q.z - 0.007) / (0.933 - q.z)))), over = p.filter(q => q[1] > floor)
  return over.length ? [Math.min(...over.map(q => q[2])), Math.max(...over.map(q => q[2]))] : null
}

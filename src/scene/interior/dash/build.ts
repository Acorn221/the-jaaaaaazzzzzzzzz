/** Dashboard geometry. The main surfaces come from form.ts (PHOTO, 2008 1.4 SE); hidden parts are EST unless marked DRAWING (manual, Interior Console and Dashboard). */
import * as THREE from 'three'
import { sideZ, topY } from '../../../geo/body'
import { cyl, merge, rbox, tube } from '../../chassis/geo'
import { BAY } from '../../bay/layout'
import { GROMMET } from '../../wiring/anchors'
import { ANCHORS, DRIVER_Z, type P2 } from './anchors'
import { clamp, endZ, face, FACE_ROWS, faceX, HOOD_Z, hoodLip, hoodTop, lerp, pad, PAD_ROWS, padY, rowAt, SEAM_Y, shade, smooth, ss, type V3 } from './form'
import { BROW, LATCH, LID } from './latch'
import { buildLower } from './lower'

const PI = Math.PI

/** Grid of points to a smooth-shaded surface. Rows run across the car. */
export function grid(rows: V3[][], flip = false) {
  const n = rows[0].length, p = new Float32Array(rows.length * n * 3), uv = new Float32Array(rows.length * n * 2), ix: number[] = []
  rows.forEach((r, i) => r.forEach((v, j) => { p.set(v, (i * n + j) * 3); uv.set([v[2], v[1]], (i * n + j) * 2) }))
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + 1, c = a + n, d = c + 1; if (flip) ix.push(a, c, b, b, c, d); else ix.push(a, b, c, b, d, c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}

type Edge = number | 'L' | 'R'
/** Half width at the pad: the dash's own edge near the seats, the door trim's line further forward, then in again to clear the ends of the scuttle, out of sight under the windscreen. */
const padEnd = (x: number, y: number) => lerp(lerp(endZ(y), sideZ(x, Math.min(y, 1.05)) - 0.056, ss(0.72, 0.86, x)), 0.585, ss(1.07, 1.12, x))
/** Part of the dark moulding between two rows and two edges. Its rims are turned in along the surface normal, so part lines have some depth; `open` leaves the top or foot plain where two parts run on into each other. */
function patch(f: (v: number, z: number) => P2, v0: number, v1: number, z0: Edge, z1: Edge, cols: number, gap = 0.0012, turn = 0.012, step = 0.2, open = '') {
  const n = Math.max(2, Math.round((v1 - v0) / step)), rows: V3[][] = [], N: number[] = []
  const row = (v: number, sink = 0) => {
    const [ex, ey] = f(v, 0.67), w = f === pad ? padEnd(ex, ey) : endZ(ey), a = z0 === 'L' ? -w : z0 === 'R' ? w : z0 + gap, b = z1 === 'R' ? w : z1 === 'L' ? -w : z1 - gap, line: V3[] = []
    const put = (z: number, d: number) => {
      const p = f(v, z), A = f(v - 0.04, z), B = f(v + 0.04, z), S = f(v, z - 0.004), T = f(v, z + 0.004), q = new THREE.Vector3(B[0] - A[0], B[1] - A[1], 0).cross(new THREE.Vector3(T[0] - S[0], T[1] - S[1], 0.008)).normalize()
      line.push([p[0] - q.x * d, p[1] - q.y * d, z]); N.push(q.x, q.y, q.z)
    }
    put(a, sink + turn); for (let j = 0; j <= cols; j++) put(lerp(a, b, j / cols), sink); put(b, sink + turn); rows.push(line)
  }
  if (!open.includes('t')) row(v0, turn); for (let i = 0; i <= n; i++) row(lerp(v0, v1, i / n)); if (!open.includes('b')) row(v1, turn)
  // wind the triangles the way the normals point
  const g = grid(rows, true); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g
}

function visor() {
  const lip = hoodLip(), rows: V3[][] = [], cz = HOOD_Z
  const out = (z: number, y: number): P2 => { const a = Math.atan2((y - 0.97) * 1.5, z - cz); return [Math.cos(a), Math.max(0.1, Math.sin(a))] }
  const ring = (f: (z: number, y: number, x: number) => V3) => rows.push(lip.map(p => f(p.x, p.y, p.z)))
  const inset = (z: number, y: number, d: number): P2 => { const [a, b] = out(z, y); return [z - a * d, y - b * d] }
  // inside it widens again, clear of the outer dials
  const under = (z: number, y: number, x: number, X: number): V3 => { const [, h, w] = hoodTop(z, y, x, clamp((X - x - 0.007) / (0.933 - x))); return [X, h - 0.01, HOOD_Z + (w - HOOD_Z) * 0.96] }
  ring((z, y, x) => under(z, y, x, 0.735)); ring((z, y, x) => under(z, y, x, x + 0.05))
  ring((z, y, x) => { const [a, b] = inset(z, y, 0.0128); return [x + 0.018, b, a] })
  // a full rounded edge, 13 mm thick
  for (let k = 0; k <= 10; k++) { const t = (k / 10) * PI, d = 0.0065 + 0.0065 * Math.cos(t); ring((z, y, x) => { const [a, b] = inset(z, y, d); return [x + 0.0065 - 0.0075 * Math.sin(t), b, a] }) }
  // the top sweeps forward and down into the pad
  for (let k = 1; k <= 30; k++) ring((z, y, x) => hoodTop(z, y, x, k / 30))
  // black underneath, as in the photos
  const g = grid(rows, true), c = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < c.length / 3; i++) c.fill([0.12, 0.12, 0.12, 0.2, 0.4, 0.7][Math.floor(i / lip.length)] ?? 1, i * 3, i * 3 + 3)
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
/** One end vent in local axes: x across, y up, z out. PHOTO: slats, a tab on the middle one and a thumbwheel below, in one frame. */
function endVent() {
  const [w, h] = ANCHORS.endVent.size, bars: THREE.BufferGeometry[] = [], sill = -h / 2 + 0.0245, top = h / 2 - 0.0035, n = 8
  // the slats lie nearly along the driver's line of sight, so they look thin
  for (let i = 0; i < n; i++) bars.push(rbox(w - 0.006, 0.0022, 0.013, 0.0009, 2).rotateX(-0.12).translate(0, lerp(top, sill, (i + 0.6) / (n + 0.2)), -0.0075))
  for (const s of [-1, 1]) bars.push(rbox(0.0035, h, 0.03, 0.0015).translate((s * w) / 2, 0, -0.0125)); bars.push(rbox(w, 0.0035, 0.03, 0.0015).translate(0, h / 2, -0.0125))
  // plate below, with a slot for the wheel; it turns left and right
  const py = (sill - h / 2) / 2, ph = sill + h / 2, sw = 0.019, sh = 0.0062
  const plate = merge([rbox(w, (ph - sh * 2) / 2, 0.012, 0.0015).translate(0, py + sh + (ph - sh * 2) / 4, -0.0062), rbox(w, (ph - sh * 2) / 2, 0.012, 0.0015).translate(0, py - sh - (ph - sh * 2) / 4, -0.0062), ...[-1, 1].map(s => rbox(w / 2 - sw, sh * 2 + 0.002, 0.012, 0.001).translate(s * (w / 2 + sw) / 2, py, -0.0062)), ...[-1, 1].map(s => cyl(0.0022, 0.0012, 20).rotateX(PI / 2).translate(s * 0.0268, py + 0.001, 0.0001))])
  const R = 0.0235, wheel: THREE.BufferGeometry[] = [cyl(R, 0.0092, 48).translate(0, py, 0.0024 - R)]
  for (const v of [-0.0022, 0.0022]) for (let i = -5; i <= 5; i++) wheel.push(rbox(0.0011, 0.0011, 0.0012, 0.0004, 1).translate(0, 0, R).rotateY(i * 0.13).translate(0, py + v, 0.0024 - R))
  return { bars: merge(bars), plate, tab: rbox(0.026, 0.0065, 0.012, 0.0025).translate(-0.006, lerp(top, sill, 4.6 / (n + 0.2)), 0.0005), wheel: merge(wheel), back: new THREE.PlaneGeometry(w, h).translate(0, 0, -0.026) }
}
/** Defroster outlets along the windscreen, and the smaller ones for the side glass. DRAWING for the layout, EST for sizes. */
function defrost() {
  const slot: THREE.BufferGeometry[] = [], fin: THREE.BufferGeometry[] = []
  const y = (x: number, z: number) => Math.min(padY(x, z), topY(x, z) - 0.03)
  for (const s of [-1, 1]) {
    slot.push(rbox(0.026, 0.004, 0.36, 0.0018).translate(1.045, y(1.045, 0) - 0.0008, s * 0.235))
    for (let i = 0; i < 24; i++) fin.push(new THREE.BoxGeometry(0.024, 0.004, 0.0016).translate(1.045, y(1.045, 0) - 0.0001, s * (0.065 + i * 0.0148)))
    slot.push(rbox(0.05, 0.004, 0.02, 0.0018).rotateY(s * 0.5).translate(0.87, y(0.87, 0.6) - 0.003, s * 0.6))
  }
  return { slot: merge(slot), fin: merge(fin) }
}
/** Outer end of the glove box lid. PHOTO */
const GLOVE = { z0: -0.565 }
/** The shelf's front lip: x of its crest at a distance across. PHOTO: two photos solved together; it is about 27 mm further back in the middle than at the doors */
export const lipX = (() => { const f = smooth([0, 0.133, 0.265, 0.4, 0.536, 0.64, 0.7], [[0.6451, 0.6462, 0.6497, 0.6556, 0.6636, 0.671, 0.6758]]); return (z: number) => f(Math.abs(z))[0] })()
/** Height of the lip's rear edge, where its section starts */
export const LIP_Y = 0.635
const LIP_END = 0.645
/** Section of the lip, [towards the windscreen, up]: a flat top 18 mm deep, a rounded nose and a 32 mm front. PHOTO */
export const LIP: P2[] = [[0.024, -0.007], [0.0195, -0.0015], [0.0177, 0], [0.013, 0], [0.006, -0.001], [0, -0.003], [-0.004, -0.0055], [-0.006, -0.0095], [-0.0065, -0.015], [-0.0055, -0.024], [-0.002, -0.0295], [0.004, -0.032], [0.03, -0.033]]
/** One smooth tray from door to door with a thick rounded lip: a shallow dish, then a step up to the back. PHOTO for the lip and the dish's outline; the depth behind is EST: a little less on the driver's side to clear the column, and at the far left end for the engine computer. */
function tray() {
  const zs = Array.from({ length: 97 }, (_, i) => lerp(-LIP_END, LIP_END, i / 96)), T = (f: (z: number) => V3) => zs.map(f), depth = (z: number) => lerp(lerp(0.755, 0.772, ss(-0.48, -0.36, z)), 0.748, ss(0.02, 0.13, z))
  const rail = [...LIP.map(([a, b]) => T(z => [lipX(z) + a, LIP_Y + b, z])), T(z => [depth(z), 0.606, z])]
  // the dish: rounded at its back corners, like the lit line in the photo
  const dish = (x: number, z: number) => { const e = Math.abs(Math.abs(z) - 0.375) / 0.205, q = clamp((x - 0.68) / (z > 0 ? 0.055 : 0.085), 0, 2), r = (e ** 5 + q ** 5) ** 0.2; return ss(1.04, 0.93, r) }
  const nx = 17, floor: V3[][] = []
  for (let i = 0; i <= nx; i++) floor.push(T(z => { const x = lerp(lipX(z) + 0.0225, depth(z), i / nx); return [x, lerp(LIP_Y - 0.0055, 0.6315, ss(0, 0.25, i / nx)) - 0.0085 * dish(x, z) * ss(0, 0.12, i / nx) , z] }))
  for (const [a, b] of [[0.006, 0.004], [0.012, 0.014], [0.014, 0.03], [0.016, 0.092]]) floor.push(T(z => [depth(z) + a, 0.6315 + b * (z > 0.11 ? 0.05 : 1), z])) // its back wall stops below the pollen filter's way out
  // the lid keeps the light off the back of the shelf. PHOTO: it falls from dark grey at the lip to black
  const base = grid(floor), q = base.attributes.position, c = new Float32Array(q.count * 3); for (let i = 0; i < q.count; i++) c.fill(lerp(1, 0.22, ss(0.67, 0.768, q.getX(i))), i * 3, i * 3 + 3)
  base.setAttribute('color', new THREE.BufferAttribute(c, 3))
  return {
    // the dish's raised rim behind and round its corners: a fine lit line on the black shelf. PHOTO for its line; the 1 mm is EST
    rail: merge([grid(rail, true), ...[-1, 1].map(s => tube(Array.from({ length: 25 }, (_, i) => { const a = Math.PI * (0.04 + 0.92 * (i / 24)), c = Math.cos(a), k = Math.sin(a), e = 0.985 / (Math.abs(c) ** 5 + k ** 5) ** 0.2, z = s * 0.375 + c * e * 0.205; return [Math.min(0.68 + k * e * (s > 0 ? 0.055 : 0.085), depth(z) - 0.003), 0.6315, z] as V3 }), 0.0011, 36, 4))]), floor: base,
    // dark back of the shelf, up from its low rear wall, so the heater and its wiring do not show from low down. EST: it stands for no known part, so it goes as soon as the inner glovebox starts to come out and never hides the pollen filter.
    back: grid([0.7215, 0.75, 0.777].map(y => [-0.46, -0.36, -0.3, -0.2, -0.1, 0, 0.05, 0.106].map(z => [depth(z) + 0.0155, y, z] as V3))),
    // the lid rolls under into the roof of the shelf
    roof: grid([[0, 0], [0.012, 0.0005], [0.06, 0.0025], [0.18, 0.006]].map(([a, b]) => [-0.668, GLOVE.z0 - 0.0005, GLOVE.z0, -0.51, -0.468, -0.45, -0.4, -0.35, -0.3, -0.25, -0.2, -0.15, -0.1, -0.06, -0.02].map(z => { const [x, y] = z < GLOVE.z0 ? [0.625, 0.769] : face(FACE_ROWS, Math.min(-0.2, z)); return [Math.min(x + a, z < -0.46 ? 0.763 : lerp(0.86, 0.78, ss(-0.2, -0.155, z))), y + b, z] as V3 }))), // drawn in at the far left, ahead of the engine computer
  }
}
/** Closes the ends of the dash against the body, so no paint shows beside the door or at the foot of the windscreen pillar. EST */
const ends = () => {
  const side: V3[][] = [], lip: V3[][] = []
  for (let i = 0; i <= 50; i++) {
    const v = (i / 50) * PAD_ROWS, [x, y] = pad(v, 0.67), w = padEnd(x, y), top = Math.min(y, topY(x, Math.min(w, 0.66)) - 0.03)
    // the pad reaches out towards the pillar trim, but always stays 30 mm inside the skin at its own height
    if (x > 0.73 && x < 1.1) { const o = Math.max(w, lerp(w, sideZ(x, top) - 0.03, ss(0.73, 0.8, x))); lip.push([0, 0.35, 0.7, 1].map(k => { const z = lerp(w - 0.004, o, k); return [x, Math.min(top - 0.012 * k * k, topY(x, z) - 0.03), z] as V3 })) }
    if (x < 1.1) side.push([[x, top, w - 0.001], [Math.max(x, 0.832), x <= 1.02 ? 0.835 : top - 0.02, w - 0.001 - 0.012 * ss(0.8, 0.7, x)]])
  }
  for (let i = 0; i <= 50; i++) { const [x, y] = face((i / 50) * rowAt(0.772, 0.67), 0.67), w = endZ(y), d = 0.012 * ss(0.664, 0.72, y); side.push([[x + d, y, w - 0.001], [lerp(0.735, 0.832, ss(0.75, 0.765, y)), Math.min(y, 0.835), w - 0.013]]) }
  const right = [grid(side), grid(lip)]; return merge([...right, ...right.map(g => { const m = g.clone().scale(1, 1, -1); const ix = m.index!.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t } m.computeVertexNormals(); return m })])
}
/**
 * Soft lip of the door opening's weatherstrip, from the kick panel's rear edge back over the front edge of the shut door card, so the
 * door's painted inner panel does not show. It is fixed to the body; the card swings out and back, away from it. It swells over the two hinges.
 * This is its pressed shape for the driver's side, drawn only while the door is shut (Moulding.tsx); the open door shows the seal of body/doors/weather.ts. EST
 */
const doorLip = () => {
  const rows: V3[][] = []
  for (let i = 0; i <= 40; i++) {
    const y = lerp(0.327, 0.952, i / 40), up = ss(0.84, 0.9, y), x0 = lerp(0.69, 0.652, ss(0.8, 0.865, y)), x1 = 0.788
    rows.push([0, 0.04, 0.12, 0.26, 0.38, 0.5, 0.7, 0.88, 0.94, 1].map(k => { const x = lerp(x0, x1, k); return [x, y, sideZ(x, y) - lerp(lerp(0.063, 0.077, ss(0.735, 0.77, x)), lerp(0.0625, 0.084, ss(0.76, 0.79, x)), up) + 0.012 * ss(0.82, 0.827, x) - 0.008 * ss(0.765, 0.785, x) * Math.max(ss(0.385, 0.405, y) * ss(0.495, 0.475, y), ss(0.715, 0.735, y) * ss(0.825, 0.805, y))] as V3 }))
  }
  return grid(rows)
}
/** Openings in the pad for the heater's and air conditioning's pipes: z from, to, y from, to. EST */
const PIPES: [number, number, number, number][] = [[0.081, 0.103, 0.709, 0.732], [-0.038, -0.014, 0.614, 0.64], [-0.178, -0.152, 0.7, 0.772]]
/** Stand in those openings while the heater behind the dash has not been loaded, so that no bare steel shows; the engine loom's opening, whose rubber comes with it, as well. */
const pipeCovers = () => merge([...PIPES, [GROMMET[2] - 0.022, GROMMET[2] + 0.02, GROMMET[1] - 0.026, GROMMET[1] + 0.018]].map(([a, b, c, d]) => rbox(0.0008, d - c + 0.012, b - a + 0.012, 0.0003, 1).translate(BAY.bulkhead - 0.0112, (c + d) / 2, (a + b) / 2)))
/**
 * Sound-deadening pad on the cabin side of the bulkhead: one sheet, stepped out over the manifold recess and the rails beside the
 * wheel arches, with openings cut to the pedal bracket, the clutch push rod, the shift cables and the engine loom's grommet. The manual shows a one-piece pad;
 * its outline here follows the metal behind it. EST for the thickness.
 */
const deadener = () => {
  const { bulkhead: X, recess: r } = BAY, near = (v: number, a: number, b: number) => ss(a - 0.008, a, v) * ss(b + 0.008, b, v)
  const x = (z: number, y: number) => { const e = Math.abs(z), box = near(z, r.z0 - 0.012, r.z1 + 0.012) * ss(r.y1 + 0.02, r.y1 + 0.012, y), rail = ss(0.462, 0.474, e) * ss(0.845, 0.83, y); return X - 0.012 - Math.max(box * (r.d - 0.004), rail * 0.032) }
  const PZ = [0.198, 0.266, 0.308, 0.362], holes: [number, number, number, number][] = [...PZ.map(z => [z - 0.005, z + 0.005, 0.682, 0.841] as [number, number, number, number]), [0.192, 0.372, 0.835, 0.845], [0.193, 0.271, 0.7, 0.753] /* clutch cylinder's plate and nuts */, [0.425, 0.435, 0.75, 0.8], [-0.146, -0.052, 0.532, 0.592], [0.242, 0.282, 0.723, 0.777], [GROMMET[2] - 0.022, GROMMET[2] + 0.02, GROMMET[1] - 0.026, GROMMET[1] + 0.018], [-0.418, -0.217, 0.925, 0.9651], ...PIPES] // the last three: heater and air conditioning pipes, behind their grommets (hvac/). EST
  const lines = (a: number, b: number, step: number, cut: number[]) => [...Array.from({ length: Math.round((b - a) / step) + 1 }, (_, i) => a + ((b - a) * i) / Math.round((b - a) / step)), ...cut].sort((p, q) => p - q).filter((v, i, l) => !i || v - l[i - 1] > 1e-4)
  const zs = lines(-0.6, 0.6, 0.02, [...holes.flatMap(h => [h[0], h[1]]), ...[r.z0 - 0.02, r.z0 - 0.016, r.z0 - 0.012, r.z1 + 0.012, r.z1 + 0.016, r.z1 + 0.02, 0.454, 0.462, 0.468, 0.474, -0.454, -0.462, -0.468, -0.474]]), ys = lines(0.475, 0.965, 0.02, [...holes.flatMap(h => [h[2], h[3]]), r.y1 + 0.012, r.y1 + 0.016, r.y1 + 0.02, 0.66, 0.838, 0.845])
  const p: number[] = [], ix: number[] = []; for (const y of ys) for (const z of zs) p.push(x(z, y), y, z)
  for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    const y = (ys[i] + ys[i + 1]) / 2, z = (zs[j] + zs[j + 1]) / 2
    if ((Math.abs(z) > 0.454 && y < 0.66) || holes.some(h => z > h[0] && z < h[1] && y > h[2] && y < h[3])) continue
    const a = i * zs.length + j, c = a + zs.length; ix.push(a, a + 1, c, a + 1, c + 1, c)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); g.setIndex(ix); g.computeVertexNormals()
  // rubber backing, so no paint shows in the clearance round the brackets
  return merge([g, rbox(0.0008, 0.178, 0.27, 0.0003, 1).translate(X - 0.0012, 0.771, 0.32), rbox(0.0012, 0.016, r.z1 - r.z0 - 0.012, 0.0003, 1).translate(X - r.d - 0.0042, 0.477, (r.z0 + r.z1) / 2), rbox(0.0008, 0.08, 0.12, 0.0003, 1).translate(X - 0.0012, 0.562, -0.1)])
}
/** Covers across the heater's front and a little way back beside it (they stop at x 0.80, clear of hvac/), between the shelf and the console; and a wall at each end, from the dash to the footwell trim beside the door. EST */
const cheeks = () => merge([-1, 1].map(s => rbox(0.076, 0.16, 0.005, 0.002).translate(0.758, 0.523, s * 0.104)).concat(rbox(0.005, 0.16, 0.208, 0.002).translate(0.722, 0.523, 0), ...[-1, 1].map(s => rbox(0.124, 0.2, 0.004, 0.0015).translate(0.729, 0.704, s * 0.1125)), ...[-1, 1].map(s => rbox(0.004, 0.32, 0.085, 0.0015).translate(s > 0 ? 0.841 : 0.831, 0.762, s * 0.6825))))
/** A dark strip 14 mm behind a stretch of the seam, so no daylight or paint shows through it. */
const backing = (z0: number, z1: number, foot = 1) => grid([[9.2, 0], [10, 0], [foot, 1]].map(([v, f]) => Array.from({ length: 13 }, (_, i) => { const z = lerp(z0, z1, i / 12), [x, y] = f ? face(v, z) : pad(v, z); return [x + 0.014, y - 0.01, z] as V3 })))
/** The latch recess and its raised border, laid on the curve of the lid: a dark oval 95 mm across. PHOTO */
export function latchHole() {
  const w = 0.0475, h = 0.0112, R = 0.0085, edge: P2[] = [], on = (dz: number, dy: number, out: number): V3 => { const y = LATCH.y + dy, z = LATCH.z + dz; return [faceX(y, z) - out, y + out * 0.7, z] }
  for (const [a, b, q] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 10; i++) { const t = ((q + i / 10) * PI) / 2; edge.push([a * (w - R) + R * Math.cos(t), b * (h - R) + R * Math.sin(t)]) }
  edge.push(edge[0])
  return { hole: grid([1, 0.7, 0.35, 0].map(k => edge.map(([z, y]) => on(z * k, y * k, 0.0011)))), rim: merge([tube(edge.map(([z, y]) => on(z, y, 0.0008)), 0.0014, 72, 6)]) }
}
export function buildDash() {
  const { z0: outer } = GLOVE, v = endVent()
  const door = patch(pad, BROW, PAD_ROWS, LID.z[0], LID.z[1], 24, 0, 0.004, 0.2, 't').translate(-LID.hinge[0], -LID.hinge[1], 0)
  return {
    // starts at x 1.16: clear of the wiper linkage, but far enough forward to hide the painted bulkhead from the seats
    top: patch(pad, 1, BROW, 'L', 'R', 72, 0, 0.006, 0.2, 'b'),
    panel: merge([patch(pad, BROW, PAD_ROWS, 'L', LID.z[0], 14, 0, 0.004, 0.2, 't'), patch(pad, BROW, PAD_ROWS, LID.z[1], -0.125, 10, 0, 0.004, 0.2, 't'), patch(pad, BROW, PAD_ROWS, 0.5, 'R', 14, 0, 0.004, 0.2, 't')]), door,
    // the pods run on down past their vents to the ends of the shelf
    corner: shade(merge([patch(face, rowAt(0.803, 0.62), rowAt(0.762, 0.62), 'L', outer, 12, 0, 0.012)])),
    lower: buildLower(), ends: shade(ends()), doorLip: doorLip(), deadener: deadener(), pipeCovers: pipeCovers(), cheeks: cheeks(), visor: visor(), vent: v, defrost: defrost(), tray: tray(),
    // dark liner behind everything, so no gap shows daylight; the small sheet at x 1.092 hides the bulkhead's outer corner from the passenger's footwell
    // the first piece closes the slit between the glovebox lid's top edge and the grey panel beside the knobs. EST
    liner: merge([grid([[0.592, 0.7835], [0.594, 0.8], [0.598, 0.818]].map(([x, y]) => [-0.156, -0.135, -0.115, -0.092, -0.074].map(z => [x, y, z] as V3))), backing(-0.64, -0.13, 0.12), grid([[0.787, 0.893], [0.762, 0.858], [0.76, 0.818], [0.763, 0.7]].map(([x, y]) => [-0.63, -0.56].map(z => [x, y, z] as V3))), grid([[0.85, 0.94], [0.865, 0.928], [0.875, 0.843]].map(([x, y]) => [0.24, 0.44].map(z => [x, y, z] as V3))), grid([[0.866, 0.925], [0.875, 0.843]].map(([x, y]) => [0.44, 0.63].map(z => [x, y, z] as V3))), grid([[0.901, 0.925], [0.905, 0.8]].map(([x, y]) => [0.44, 0.69].map(z => [x, y, z] as V3))), grid([0.885, 0.745].map(y => [-0.6, -0.7].map(z => [1.092, y, z] as V3))), grid([[1.055, 0.99], [1.055, 0.977]].map(([x, y]) => [-0.6, 0.6].map(z => [x, y, z] as V3)))]),
    pocket: (() => { const s = new THREE.Shape(); s.moveTo(-0.18, -0.085); s.lineTo(0.18, -0.085); s.lineTo(0.17, 0.008); s.bezierCurveTo(0.14, 0.108, -0.14, 0.108, -0.17, 0.008); s.closePath(); return new THREE.ShapeGeometry(s, 24).translate(0, 0, -0.034) })(),
    // floor of the instrument recess, over the column
    sill: grid([[0.665, 0.9], [0.75, 0.893], [0.76, 0.978]].map(([x, y]) => [-0.186, 0, 0.186].map(z => [x, y, DRIVER_Z + z] as V3))),
  }
}

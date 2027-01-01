/**
 * The doors' painted inner pressing, right-hand side: folded hem, shut face, seal land, beads, access openings and what bolts to it.
 * PHOTO 2008: square-on photo of an open driver's door, read back through the camera fit described in geo.ts (about 10 mm): the seal's
 * path down the rear edge and across the lower corner, the step below it, the latch opening, the ledge and crease under it, bumps, plug.
 * PHOTO 2008: views of the open door gaps of the same car: hinge leaf with a bolt above and below, ledge, wiring boot.
 * DRAWING: Honda workshop manual, regulator pages: openings, bolts, and on the rear door the line of the seal (about 15 mm).
 * EST: every depth, bead heights, the front door's seal ahead of and below the card (hidden in the photo), drain holes, strap and boot heights.
 */
import * as THREE from 'three'
import { cut, join, polySD, refine, round, toGeometry, type Mesh } from '../../../geo/body'
import { AXIS, pinZ } from '../hinges'
import { clamp, lerp, loft, merge, ss, turn, type P2, type V3 } from '../geom'

type Fn = (x: number, y: number) => number
type Sheet = (xr: P2, y0: number, top: Fn, depth: Fn, nx: number, ny: number) => Mesh
const HP = Math.PI / 2, T = 0.045
/** Inset of the shut face from the door's outline, and of the first point of the flat inner face. */
export const WALL = 0.0175, FACE = 0.0245

export const STEEL_SPEC = {
  F: {
    /** Seal below the belt line: up the front, then down the rear and forward along the bottom */
    front: [[0.735, 0.333], [0.77, 0.36], [0.781, 0.41], [0.786, 0.47], [0.79, 0.53], [0.795, 0.62], [0.7955, 0.7], [0.79, 0.8], [0.782, 0.856], [0.764, 0.898], [0.7, 0.918]] as P2[],
    rear: [[-0.202, 0.995], [-0.199, 0.955], [-0.193, 0.911], [-0.188, 0.865], [-0.184, 0.832], [-0.19, 0.792], [-0.2, 0.758], [-0.2015, 0.712], [-0.195, 0.659], [-0.187, 0.613], [-0.17, 0.567], [-0.15, 0.533], [-0.117, 0.497], [-0.079, 0.453], [-0.036, 0.408], [0, 0.372], [0.05, 0.342], [0.11, 0.329], [0.3, 0.327], [0.66, 0.327]] as P2[],
    corner: [[-0.201, 0.62], [-0.201, 0.593], [-0.191, 0.544], [-0.177, 0.501], [-0.151, 0.456], [-0.121, 0.418], [-0.073, 0.388], [-0.018, 0.361], [0.05, 0.33]] as P2[],
    ledge: 0.64, crease: [[-0.123, 0.546], [-0.134, 0.617]] as P2[], bumps: [[-0.154, 0.511], [-0.118, 0.459], [-0.16, 0.734]] as P2[], plug: [-0.155, 0.364] as P2,
    slot: [-0.174, 0.017, 0.0118], // latch opening: middle, half length, half height
    bolts: [[0.181, 0.903], [0.24, 0.92], [0.263, 0.527], [0.33, 0.54], [0.477, 0.696], [0.4, 0.62], [0.49, 0.604]] as P2[],
    hinges: [0.44, 0.73], strap: 0.61, strapIn: 0.036, boot: 0.535, bootIn: 0.03, pin: AXIS.front[0],
  },
  R: {
    front: [[-0.265, 0.335], [-0.2505, 0.36], [-0.2495, 0.46], [-0.2475, 0.6], [-0.246, 0.72], [-0.2475, 0.79], [-0.251, 0.88], [-0.268, 0.95]] as P2[],
    rear: [[-1.077, 1.0], [-1.098, 0.92], [-1.107, 0.84], [-1.101, 0.753], [-1.047, 0.706], [-0.971, 0.658], [-0.9, 0.575], [-0.828, 0.462], [-0.77, 0.4], [-0.71, 0.355], [-0.64, 0.332], [-0.55, 0.327], [-0.32, 0.327]] as P2[],
    corner: null, ledge: 0, crease: null, bumps: [[-1.0, 0.8], [-0.93, 0.66]] as P2[], plug: [-0.835, 0.362] as P2,
    slot: [-1.082, 0.017, 0.0118],
    bolts: [[-0.71, 0.888], [-0.603, 0.895], [-0.634, 0.559], [-0.591, 0.568], [-0.568, 0.789], [-0.437, 0.824], [-0.497, 0.706]] as P2[],
    hinges: [0.5, 0.79], strap: 0.68, strapIn: 0.033, boot: 0.6, bootIn: 0.03, pin: AXIS.rear[0],
  },
}
export const POCKET = { half: 0.027, back: 0.0105 } // hinge pocket: half height, and how far it goes behind the pin

interface Ctx { outline: P2[]; latch: P2; skinZ: Fn; belt: (x: number) => number; sheet: Sheet; xr: P2; holes: P2[][]; speaker: V3; card: P2[]; handle: P2; pane: P2; cover: Fn }
/** The cut panel ends this far inside the drawn outline (GAP in geo/body.ts). */
const EDGE = 0.0027

/** Moves a point of the outline inwards by a distance. */
function insetter(poly: P2[]) {
  return (p: P2, d: number): P2 => { let [x, y] = p; for (let q = 0; q < 4; q++) { const e = 0.0015, v = polySD(poly, x, y) + d, gx = (polySD(poly, x + e, y) - polySD(poly, x - e, y)) / (2 * e), gy = (polySD(poly, x, y + e) - polySD(poly, x, y - e)) / (2 * e); x -= v * gx; y -= v * gy } return [x, y] }
}
/** Where the shut face stands at a height, on the front (+1) or rear (-1) edge. */
export function edgeX(poly: P2[], y: number, side: 1 | -1, inset: number) {
  let a = side > 0 ? -9 : 9
  for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; if (p[1] > y !== q[1] > y) { const x = lerp(p[0], q[0], (y - p[1]) / (q[1] - p[1])); a = side > 0 ? Math.max(a, x) : Math.min(a, x) } }
  return a - side * (inset + 0.0027)
}
const hex = (r: number, h: number) => merge([turn([[r * 1.75, 0], [r * 1.75, 0.0012], [r * 1.15, 0.0022], [0, 0.0022]], 9), new THREE.CylinderGeometry(r, r, h, 6).rotateX(HP).translate(0, 0, 0.0018 + h / 2)])

export function buildSteel(w: 'F' | 'R', c: Ctx) {
  const S = STEEL_SPEC[w], f = w === 'F', { skinZ, belt } = c, sd: Fn = (x, y) => polySD(c.outline, x, y) + EDGE, into = insetter(c.outline), inset = (p: P2, d: number) => into(p, d + EDGE), [lx, ly] = c.latch
  // ---- the seal's closed path: measured below the belt, and a fixed distance in round the window frame
  const seal: P2[] = (() => {
    const top: P2[] = [], n = 90, len = [0]; for (let i = 0; i < c.outline.length; i++) { const a = c.outline[i], b = c.outline[(i + 1) % c.outline.length]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])) }
    let i = 0; for (let k = 0; k < n; k++) { const s = (k / n) * len[c.outline.length]; while (s > len[i + 1]) i++; const a = c.outline[i], b = c.outline[(i + 1) % c.outline.length], u = (s - len[i]) / (len[i + 1] - len[i] || 1), q = inset([lerp(a[0], b[0], u), lerp(a[1], b[1], u)], lerp(b[0] < (f ? 0.2 : -0.7) ? 0.036 : 0.0135, 0.0135, ss(0.99, 1.14, lerp(a[1], b[1], u)))); if (q[1] > (q[0] > (f ? 0.3 : -0.6) ? S.front[S.front.length - 1][1] : S.rear[0][1]) + 0.02) top.push(q) }
    const all = [...S.front, ...top, ...S.rear], curve = new THREE.CatmullRomCurve3(all.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, 'centripetal')
    return curve.getSpacedPoints(124).slice(0, -1).map((q): P2 => [q.x, q.y])
  })()
  const inSeal: Fn = (x, y) => -polySD(seal, x, y), hump = (v: number) => (Math.abs(v) < 1 ? (1 - v * v) ** 2 : 0)
  const edge0 = edgeX(c.outline, 0.6, 1, 0), card: Fn = (x, y) => polySD(c.card, x, y)
  const holes = c.holes.map(h => round(h, 0.03)), hole: Fn = (x, y) => Math.min(...holes.map(h => polySD(h, x, y)), Math.hypot(x - c.speaker[0], y - c.speaker[1]) - c.speaker[2] + 0.004)
  const beyond: P2[] | null = S.corner && [...new THREE.CatmullRomCurve3(S.corner.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(28).map((q): P2 => [q.x, q.y]), [0.05, 0.1], [-0.5, 0.1], [-0.5, 0.62]], corner = beyond && ((x: number, y: number) => -polySD(beyond, x, y))
  /** The top of the panel gives way for the window only. PHOTO 2008: behind the pane it runs flat up to the frame, so the seal on the body closes against it. */
  const windowed = (x: number) => ss(c.pane[0] - 0.004, c.pane[0] + 0.016, x) * (f ? 1 : ss(c.pane[1] + 0.004, c.pane[1] - 0.016, x))
  /** How far the inner face stands in from the skin. */
  const depth: Fn = (x, y) => {
    const s = inSeal(x, y), d = -sd(x, y), low = belt(x) - y
    let q = lerp(T, T + 0.004, ss(0.0, 0.03, d - 0.012))
    q += 0.0034 * hump((s - 0.0135) / 0.0075) * ss(0.02, 0.05, low) // raised bead just inside the seal
    q -= 0.002 * ss(0.002, -0.006, s)
    if (corner) q -= 0.0065 * ss(-0.004, 0.01, corner(x, y)) * ss(0.63, 0.6, y) * ss(FACE - 0.002, FACE + 0.01, d) // lower rear corner steps back towards the skin
    if (S.crease) { const cx = lerp(S.crease[0][0], S.crease[1][0], (y - S.crease[0][1]) / (S.crease[1][1] - S.crease[0][1])); q -= 0.0045 * ss(S.ledge + 0.004, S.ledge - 0.004, y) * ss(cx + 0.007, cx - 0.005, x) * ss(0.52, 0.56, y) * ss(FACE, FACE + 0.012, d) }
    for (const [bx, by] of S.bumps) q += 0.0022 * hump(Math.hypot(x - bx, y - by) / 0.0085)
    q += (f ? 0.0035 : 0.002 * ss(0.055, 0.032, Math.abs(y - S.hinges[0])) + 0.0075 * ss(0.06, 0.032, Math.abs(y - S.hinges[1]))) * ss(edge0 - 0.05, edge0 - 0.034, x) * ss(0.03, 0.06, low) // the land stands further in beside the hinges, so the seal passes behind their leaves
    const h = hole(x, y); q += 0.0022 * ss(0.013, 0.006, h) + 0.0024 * hump((h - 0.031) / 0.007) * ss(0.045, 0.06, low) // collars round the openings and a stiffening bead outside them
    q -= 0.0025 * hump(Math.hypot(x - S.plug[0], y - S.plug[1]) / 0.019)
    q -= 0.02 * ss(0.03, 0, low) * windowed(x); const u = ss(-0.002, -0.016, card(x, y)); return u ? lerp(q, Math.min(q, c.cover(x, y) - 0.0045), u) : q
  }
  const at = (x: number, y: number, d: number): V3 => [x, y, skinZ(x, y) - d]
  const slot: Fn = (x, y) => { const X = Math.abs(x - S.slot[0]) - S.slot[1] + 0.005, Y = Math.abs(y - ly) - S.slot[2] + 0.005; return Math.min(Math.max(X, Y), 0) + Math.hypot(Math.max(X, 0), Math.max(Y, 0)) - 0.005 }
  // ---- seal: a flat bulb with a rounded crown
  const strand = (() => {
    const N = seal.length, sec: P2[] = [[-0.0062, -0.002], [-0.0062, 0.003], [-0.0045, 0.0062], [-0.0015, 0.0075], [0.002, 0.0072], [0.005, 0.005], [0.0062, 0.002], [0.0062, -0.002]], wide = (p: P2) => (!f && p[0] > -0.3 && p[1] < 0.84 ? 0.5 : p[1] < 0.36 || p[0] > (f ? 0.72 : -0.3) ? 0.78 : 1)
    const rows = seal.map((p, i): V3[] => { const a = seal[(i + N - 1) % N], b = seal[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, k = wide(p), b0 = p[1] < belt(p[0]) - 0.03 ? depth(p[0], p[1]) : T; return sec.map(([s, h]) => at(p[0] + nx * s * k, p[1] + ny * s * k, b0 + h * k)) })
    rows.push(rows[0]); return loft(rows, true)
  })()
  // ---- inner face
  const raw = c.sheet(c.xr, 0.3, x => belt(x) - 0.004, depth, f ? 36 : 34, 25) 
  let face = refine(raw, (x, y) => (card(x, y) > -0.004 && x < (f ? 0.03 : -0.66)) || Math.abs(hole(x, y) - 0.012) < 0.006 || Math.abs(slot(x, y)) < 0.02, 1); face = refine(face, (x, y) => Math.abs(slot(x, y)) < 0.01, 1); face = refine(face, (x, y) => Math.abs(slot(x, y)) < 0.006, 1)
  // mesh edges along the feet, flanks and crests of the pressed lines, or they come out jagged
  const along = (g: Fn, levels: number[], where: Fn) => { for (const L of levels) { const c = cut(face, (x, y) => Math.max(g(x, y) - L, where(x, y))); face = join(c.inside, c.outside) } }
  const shown: Fn = (x, y) => Math.max(-card(x, y) - 0.012, y - belt(x) + 0.03)
  along(inSeal, [0.006, 0.0105, 0.0165, 0.021], shown)
  if (corner) along(corner, [-0.004, 0.0005, 0.0055, 0.01], (_, y) => y - 0.63)
  for (const [bx, by] of S.bumps) along((x, y) => Math.hypot(x - bx, y - by), [0.0085, 0.005, 0.002], () => -1)
  along((x, y) => Math.hypot(x - S.plug[0], y - S.plug[1]), [0.019, 0.013], () => -1)
  if (S.crease) { const [[x0, y0], [x1, y1]] = S.crease; along((_, y) => y, [S.ledge - 0.004, S.ledge, S.ledge + 0.004], x => x + 0.1); along((x, y) => x - lerp(x0, x1, (y - y0) / (y1 - y0)), [-0.005, 0.001, 0.007], (_, y) => Math.max(0.52 - y, y - S.ledge - 0.004)) }
  for (let k = 0; k < face.p.length; k += 3) { const x = face.p[k], y = face.p[k + 1], e = 0.001, Z = (a: number, b: number) => skinZ(a, b) - depth(a, b), gx = (Z(x + e, y) - Z(x - e, y)) / (2 * e), gy = (Z(x, y + e) - Z(x, y - e)) / (2 * e), l = Math.hypot(gx, gy, 1); face.p[k + 2] = Z(x, y); face.n[k] = gx / l; face.n[k + 1] = gy / l; face.n[k + 2] = -1 / l }
  const pocketX = S.pin - POCKET.back, pocket: Fn = (x, y) => Math.min(...S.hinges.map(h => Math.max(pocketX - x, Math.abs(y - h) - POCKET.half)))
  face = cut(face, (x, y) => sd(x, y) + FACE).inside; for (const g of [hole, slot, pocket]) face = cut(face, (x, y) => g(x, y)).outside
  // ---- hem and shut face, swept along the outline below the belt
  const run: P2[] = (() => { // from the belt at the rear, down, forward and up to the belt at the front, with stops level with the cut-outs
    const stops = S.hinges.flatMap(h => [h - POCKET.half, h + POCKET.half]), pts: P2[] = [], O = c.outline, n = O.length, below = (p: P2) => p[1] < belt(p[0]) + 0.004
    let s0 = 0; for (let i = 0; i < n; i++) if (!below(O[i]) && below(O[(i + 1) % n])) s0 = i
    for (let k = 0; k < n; k++) { const a = O[(s0 + k) % n], b = O[(s0 + k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L / 0.03)), t = Array.from({ length: m }, (_, q) => q / m); if (Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1])) for (const h of stops) { const u = (h - a[1]) / (b[1] - a[1]); if (u > 0.001 && u < 0.999) t.push(u) }
      for (const u of t.sort((p, q) => p - q)) { const p: P2 = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; if (below(p)) pts.push(p) } if (k > 2 && !below(b) && pts.length > 8) break }
    return pts.filter((p, i) => !i || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 0.0012)
  })()
  const sweep = (sec: P2[], skip?: (a: P2, b: P2, d: number) => boolean) => {
    const rows = run.map(p => sec.map(([i, d]): V3 => { const q = inset(p, i); return at(q[0], q[1], d < 0 ? depth(q[0], q[1]) : d) })), g = loft(rows, false); if (!skip) return g
    const n = sec.length, ix = g.index!.array, keep: number[] = []; for (let k = 0; k < ix.length; k += 6) { const j = (k / 6) % (n - 1), i = Math.floor(k / 6 / (n - 1)); if (!skip(run[i], run[i + 1], Math.abs(sec[j][1] + sec[j + 1][1]) / 2)) keep.push(...ix.slice(k, k + 6)) }
    g.setIndex(keep); return g
  }
  const mid = (a: P2, b: P2) => (a[1] + b[1]) / 2, isRear = (p: P2) => p[0] < (f ? 0 : -0.9)
  const hem = sweep([[0.0002, 0], [0.0003, 0.0034], [0.0013, 0.0046], [0.0104, 0.0046], [0.0112, 0.004], [0.0113, 0.0026]])
  const wall = sweep([[0.0112, 0.0028], [0.0135, 0.0032], [0.0151, 0.0052], [0.0158, 0.0085], [0.0166, 0.0115], [WALL, 0.034], [0.0186, 0.0395], [0.0207, 0.0436], [FACE + 0.0006, -1]], (a, b, d) => !isRear(a) && S.hinges.some(h => Math.abs(mid(a, b) - h) < POCKET.half) && d > 0.004)
  // the pocket each hinge sits in
  const quad = (a: V3, b: V3, d: V3, e: V3) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...d, ...a, ...d, ...e], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); g.computeVertexNormals(); return g }
  const pockets = S.hinges.flatMap(h => { const y0 = h - POCKET.half, y1 = h + POCKET.half, X = (y: number) => edgeX(c.outline, y, 1, 0.0151), D = 0.0046, B = (x: number, y: number) => depth(x, y); return [quad(at(pocketX, y0, D), at(pocketX, y1, D), at(pocketX, y1, B(pocketX, y1)), at(pocketX, y0, B(pocketX, y0))), ...[y0, y1].map(y => quad(at(pocketX, y, D), at(X(y), y, D), at(X(y) - 0.0085, y, B(X(y) - 0.0085, y)), at(pocketX, y, B(pocketX, y))))] })
  // ---- fasteners, plugs, latch opening liner
  const on = (g: THREE.BufferGeometry, x: number, y: number, up = 0) => { const e = 0.004, Z = (a: number, b: number) => skinZ(a, b) - depth(a, b); return g.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI)).rotateY(-Math.atan((Z(x + e, y) - Z(x - e, y)) / (2 * e))).rotateX(Math.atan((Z(x, y + e) - Z(x, y - e)) / (2 * e))).translate(x, y, Z(x, y) - up) }
  const bolts = S.bolts.map(([x, y]) => on(hex(0.005, 0.0045), x, y)), wx = (y: number, side: 1 | -1) => edgeX(c.outline, y, side, side > 0 ? 0.0169 : 0.0172)
  const side = (g: THREE.BufferGeometry, y: number, d: number, s: 1 | -1) => g.rotateY(s * HP).translate(wx(y, s), y, skinZ(wx(y, s), y) - d) // on the shut face, facing out of the door
  const screws = [[0.031, 0.02], [0.031, 0.034], [-0.029, 0.027]].map(([dy, d]) => side(turn([[0.0052, 0], [0.0048, 0.0011], [0.0026, 0.0013], [0.0014, 0.0003], [0, 0.0003]], 16), ly + dy, d, -1))
  const plugs = [on(turn([[0.0095, 0], [0.009, 0.002], [0.0062, 0.0026], [0.005, 0.0012], [0, 0.0012]], 22), ...S.plug), side(turn([[0.0085, 0], [0.008, 0.0018], [0, 0.0022]], 18), ly - 0.11, 0.022, -1), side(turn([[0.0085, 0], [0.008, 0.0018], [0, 0.0022]], 18), (S.hinges[0] + S.boot) / 2 - 0.004, 0.026, 1),
    ...(f ? [0.12, 0.38, 0.62] : [-0.68, -0.42]).map(x => { const y = Math.min(...c.outline.map(p => p[1])) + WALL + 0.0004; return new THREE.CylinderGeometry(0.006, 0.006, 0.0008, 14).scale(1.8, 1, 0.7).translate(x, y, skinZ(x, y) - 0.022) })] // drain holes in the bottom edge
  // PHOTO 2008: pale plastic inside the latch opening
  const liner = (() => { const [cx, a, b] = S.slot, P: P2[] = round([[-a, -b], [a, -b], [a, b], [-a, b]], 0.006, 4).map(([x, y]) => [x + cx, y + ly]); return loft([0.0007, -0.0006, 0.014].map((d, k) => P.map(([x, y]): V3 => { const q = k ? 1 : 1.07; const X = cx + (x - cx) * q, Y = ly + (y - ly) * q; return at(X, Y, k === 2 ? depth(X, Y) - d : depth(X, Y) + 0.0007) }))) })()
  // ---- hinge leaves on the door: two bolted ears and a channel in the pocket, holding the knuckles
  const leaves = S.hinges.flatMap(h => { const ear = (s: 1 | -1) => { const y = h + s * (POCKET.half + 0.0165), g = new THREE.CylinderGeometry(0.0155, 0.0165, 0.003, 20).rotateZ(HP).scale(1, 1, 0.92); return g.translate(wx(y, 1) + 0.0012, y, skinZ(wx(y, 1), y) - 0.0235) }, box = (hx: number, hy: number, hz: number, x: number, y: number, z: number) => new THREE.BoxGeometry(hx, hy, hz).translate(x, y, z)
    return [ear(1), ear(-1), box(0.003, 0.05, 0.026, pocketX + 0.002, h, pinZ(w, h) - 0.008), ...[-1, 1].map(s => new THREE.CylinderGeometry(0.004, 0.004, 0.0135, 16).translate(S.pin, h + s * 0.0165, pinZ(w, h))), ...[-1, 1].map(s => box(0.0085, 0.0135, 0.004, S.pin - 0.0045, h + s * 0.0165, pinZ(w, h) - 0.002))] })
  const hingeBolts = S.hinges.flatMap(h => [1, -1].map(s => { const y = h + s * (POCKET.half + 0.0165); return side(hex(0.0062, 0.005), y, 0.0235, 1).translate(0.0026, 0, 0) }))
  const keeper = side(merge([new THREE.BoxGeometry(0.026, 0.04, 0.0022).translate(0, 0, 0.0011), new THREE.BoxGeometry(0.02, 0.018, 0.004).translate(0, 0, 0.003)]), S.strap, S.strapIn, 1)
  // ---- plastic sheet over the openings, stuck down with a dark bead of sealant
  const under = round(c.card, 0.035), rim = (x: number, y: number) => polySD(under, x, y) + 0.03, zs: Fn = (x, y) => Math.min(c.cover(x, y) - 0.0035, Math.max(depth(x, y) + 0.0012, 0.0508)) + 0.0011 * Math.sin(x * 61 + 9 * Math.sin(y * 23)) * Math.sin(y * 47 + 4 * Math.sin(x * 31)) * ss(0, 0.05, hole(x, y) > 0 ? 0 : -hole(x, y) + 0.02)
  let film = c.sheet(c.xr, 0.34, x => belt(x) - 0.05, zs, 20, 13); film = cut(film, rim).inside
  const spk = (x: number, y: number) => Math.hypot(x - c.speaker[0], y - c.speaker[1]) - c.speaker[2] - 0.012, lever = (x: number, y: number) => Math.hypot((x - c.handle[0]) / 1.5, y - c.handle[1]) - 0.052
  film = cut(cut(film, spk).outside, lever).outside
  const glue = (() => { const pts = Array.from({ length: 80 }, (_, i): P2 => under[Math.floor((i / 80) * under.length)]).filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) > 0.004), step = insetter(under), L = pts.map(p => step(p, 0.036)).filter(p => p[1] < belt(p[0]) - 0.056); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L.map(([x, y]) => new THREE.Vector3(...at(x, y, depth(x, y) + 0.0004))), false, 'centripetal'), 56, 0.0022, 4) })()
  return {
    seal: strand, paint: merge([toGeometry(face), hem, wall, ...pockets, ...leaves]), bolts: merge([...bolts, ...hingeBolts, ...screws, keeper]), plugs: merge(plugs), liner, film: toGeometry(film), glue,
  }
}

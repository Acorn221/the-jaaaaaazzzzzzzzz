/**
 * Door trims and what is behind them, for the right-hand doors; the left side is a mirror image.
 * PHOTO 2008: the square-on photo of an open driver's door of a 2008 UK 1.4 SE. A pinhole camera was fitted to the door's own
 * rear, front, lower and belt edges and to the handle, and every outline of the front card read back through it (about 10 mm).
 * This replaces an earlier fit to the workshop drawing, which made the card too small.
 * REAR: the same method on a photo from inside the car. Less of the door shows there, and two fits differ by up to 70 mm in height,
 * so the rear outlines are the mean of those fits and the DRAWING, with the lower edge level with the front card's (EST).
 * DRAWING: Honda workshop manual, door panel, glass and regulator, for what is behind the cards (about 15 mm).
 * EST: judged. All depths into the cabin are EST, because no source gives them.
 */
import * as THREE from 'three'
import { cut, FIELDS, flange, offset, refine, round, SIDE, toGeometry, polySD, trace, type Mesh, type Panels } from '../../../geo/body'
import { buildSteel, edgeX, STEEL_SPEC } from './steel'
import { clamp, lerp, loft, merge, meshOf, plate, rbox, rrect, shape, ss, turn, type P2, type V3 } from '../geom'

type Fn = (x: number, y: number) => number
const HP = Math.PI / 2

export const SPEC = {
  F: {
    outline: SIDE.frontDoor, glass: SIDE.frontGlass, x: [-0.175, 0.8] as P2, steel: [-0.255, 0.83] as P2,
    // PHOTO 2008; the front edge is held about 14 mm back, as the fit put it on the shut line and the seal has to pass ahead of it
    card: [[-0.174, 1.1], [-0.17, 0.969], [-0.16, 0.88], [-0.139, 0.777], [-0.125, 0.683], [-0.102, 0.569], [-0.08, 0.502], [-0.051, 0.452], [-0.013, 0.406], [0.03, 0.372], [0.085, 0.35], [0.16, 0.343], [0.32, 0.342], [0.58, 0.341], [0.69, 0.343], [0.735, 0.352], [0.763, 0.375], [0.776, 0.41], [0.781, 0.463], [0.779, 0.527], [0.769, 0.59], [0.754, 0.655], [0.741, 0.71], [0.727, 0.775], [0.707, 0.84], [0.67, 0.914], [0.655, 0.95], [0.645, 1.1]] as P2[],
    cloth: [[-0.066, 0.985], [-0.066, 1.1], [0.5, 1.1], [0.512, 0.955], [0.546, 0.9], [0.585, 0.85], [0.622, 0.787], [0.641, 0.72], [0.639, 0.647], [0.606, 0.6], [0.545, 0.582], [0.46, 0.594], [0.385, 0.63], [0.29, 0.68], [0.197, 0.734], [0.089, 0.818], [0.012, 0.892]] as P2[],
    handle: [0.458, 0.872] as P2, arm: { x0: -0.1, x1: 0.492, fold: [0.722, 0.722], bot: [0.654, 0.647], pod: [0.238, 0.268], pad: [0.066, 0.104], h: [0.02, 0.027] },
    speaker: [0.632, 0.456, 0.088] as V3,
    pocket: [[0.525, 0.523], [0.393, 0.546], [0.241, 0.577], [0.227, 0.559], [0.226, 0.523], [0.248, 0.51], [0.394, 0.475], [0.53, 0.449], [0.536, 0.462]] as P2[],
    ridge: [[-0.13, 0.638], [-0.05, 0.612], [0.025, 0.585], [0.186, 0.535], [0.232, 0.507], [0.394, 0.468], [0.53, 0.438], [0.62, 0.385], [0.8, 0.3]] as P2[],
    knob: -0.14, holes: [[[-0.03, 0.86], [0.15, 0.862], [0.16, 0.76], [0.12, 0.745], [-0.02, 0.752]], [[-0.005, 0.67], [0.23, 0.665], [0.24, 0.55], [0.18, 0.46], [0.09, 0.455], [0.02, 0.52]], [[0.5, 0.75], [0.56, 0.77], [0.615, 0.72], [0.61, 0.64], [0.51, 0.65]]] as P2[][],
    rail: [[0.203, 0.905], [0.318, 0.43]] as P2[], motor: [0.446, 0.646] as P2, latch: [-0.2042, 0.672] as P2,
  },
  R: {
    outline: SIDE.rearDoor, glass: SIDE.rearGlass, x: [-1.08, -0.235] as P2, steel: [-1.15, -0.215] as P2,
    card: [[-1.062, 1.15], [-1.055, 1.04], [-1.035, 0.92], [-0.975, 0.737], [-0.91, 0.61], [-0.84, 0.505], [-0.79, 0.446], [-0.73, 0.388], [-0.653, 0.347], [-0.57, 0.336], [-0.418, 0.336], [-0.374, 0.35], [-0.347, 0.411], [-0.314, 0.466], [-0.294, 0.525], [-0.293, 0.71], [-0.295, 0.8], [-0.299, 0.895], [-0.313, 0.95], [-0.318, 0.99], [-0.322, 1.15]] as P2[], // PHOTO: the front edge runs nearly straight up to the window, past the lock knob; its place along the car is EST
    cloth: [[-0.98, 1.035], [-0.98, 1.15], [-0.405, 1.15], [-0.405, 0.985], [-0.374, 0.92], [-0.352, 0.82], [-0.324, 0.715], [-0.342, 0.65], [-0.387, 0.618], [-0.46, 0.618], [-0.53, 0.645], [-0.61, 0.695], [-0.688, 0.755], [-0.79, 0.856], [-0.89, 0.945]] as P2[],
    handle: [-0.468, 0.903] as P2, arm: { x0: -0.905, x1: -0.467, fold: [0.746, 0.718], bot: [0.67, 0.655], pod: [-0.665, -0.638], pad: [-0.848, -0.815], h: [0.016, 0.014] },
    speaker: [-0.45, 0.482, 0.068] as V3,
    pocket: null, ridge: [[-1, 0.71], [-0.88, 0.69], [-0.75, 0.65], [-0.64, 0.61], [-0.53, 0.57], [-0.43, 0.553], [-0.35, 0.558], [-0.25, 0.595]] as P2[],
    knob: -0.342, holes: [[[-0.92, 0.93], [-0.84, 0.94], [-0.79, 0.86], [-0.8, 0.815], [-0.89, 0.8], [-0.93, 0.85]], [[-0.8, 0.755], [-0.64, 0.752], [-0.585, 0.7], [-0.6, 0.6], [-0.7, 0.59], [-0.79, 0.64]], [[-0.44, 0.75], [-0.4, 0.755], [-0.385, 0.72], [-0.42, 0.645], [-0.465, 0.655], [-0.475, 0.69]]] as P2[][],
    rail: [[-0.675, 0.965], [-0.625, 0.56]] as P2[], motor: [-0.525, 0.78] as P2, latch: [-1.1077, 0.8] as P2,
  },
}
export type Which = keyof typeof SPEC

/** Lower edge of the black window band: the height of the belt line at x. */
export const belt = (() => {
  const t: number[] = []
  for (let i = 0; i <= 230; i++) { const x = -1.33 + i * 0.01; let y = 1.25; const p = SIDE.band; y = 9
    for (let a = 0, b = p.length - 1; a < p.length; b = a++) if (p[a][0] > x !== p[b][0] > x) y = Math.min(y, lerp(p[a][1], p[b][1], (x - p[a][0]) / (p[b][0] - p[a][0])))
    t.push(y) }
  return (x: number) => { const f = clamp((x + 1.33) / 0.01, 0, 229.99), i = f | 0; return lerp(t[i], t[i + 1], f - i) }
})()

/** Skin position sampled once on a grid, because following a ray for every query is slow. */
const skinZ = (() => {
  let g: Float32Array | null = null; const N = 96, K = 60, x0 = -1.2, y0 = 0.29, w = 2.05, h = 1.2
  return (x: number, y: number) => {
    if (!g) {
      const t = new Float32Array(N * K)
      for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) {
        const hit = trace(x0 + (i / (N - 1)) * w, y0 + (j / (K - 1)) * h, 1.1, 0, 0, -1, 0.9)
        // above the screen and bonnet there is no side to hit: carry on from the row below
        t[j * N + i] = hit && hit[2] > 0.3 ? hit[2] : j ? t[(j - 1) * N + i] : 0.8
      }
      g = t // only kept once complete
    }
    const u = clamp(((x - x0) / w) * (N - 1), 0, N - 1.001), v = clamp(((y - y0) / h) * (K - 1), 0, K - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i
    return lerp(lerp(g[k], g[k + 1], a), lerp(g[k + N], g[k + N + 1], a), b)
  }
})()

/** The skin evened out with a polynomial over the card, within 5 mm of it: a moulded card does not follow every press line of the steel. */
function evenSkin(xr: P2, inCard: Fn): Fn {
  const DEG = 6, cx = (xr[0] + xr[1]) / 2, w = (xr[1] - xr[0]) / 2, terms = (x: number, y: number) => { const u = (x - cx) / w, v = (y - 0.67) / 0.35, t: number[] = []; for (let i = 0; i <= DEG; i++) for (let j = 0; j <= DEG - i; j++) t.push(u ** i * v ** j); return t }
  const n = terms(0, 0).length, A = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0))
  for (let i = 0; i <= 60; i++) for (let j = 0; j <= 44; j++) {
    const x = lerp(xr[0], xr[1], i / 60), y = lerp(0.33, 1.03, j / 44); if (inCard(x, y) > 0.012 || y > belt(x) + 0.02) continue
    const t = terms(x, y), z = skinZ(x, y); for (let a = 0; a < n; a++) { for (let b = 0; b < n; b++) A[a][b] += t[a] * t[b]; A[a][n] += t[a] * z }
  }
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r; [A[c], A[p]] = [A[p], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const q = A[r][c] / A[c][c]; for (let k = c; k <= n; k++) A[r][k] -= q * A[c][k] } }
  const k = A.map((r, i) => r[n] / r[i])
  return (x, y) => { const t = terms(x, y); let z = 0; for (let i = 0; i < n; i++) z += k[i] * t[i]; return lerp(z, skinZ(x, y), ss(0.09, 0.01, belt(x) - y)) } // meets the real skin at the glass
}
/** Sheet z = skin - depth over the door, from y0 up to the belt, with rows bunched towards the top edge. */
function sheet(xr: P2, y0: number, top: Fn, depth: Fn, nx: number, ny: number, from: Fn = skinZ): Mesh {
  const m: Mesh = { p: [], n: [], i: [] }, Z = (x: number, y: number) => from(x, y) - depth(x, y), e = 0.0015
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const x = lerp(xr[0], xr[1], i / nx), t = j / ny, y = lerp(y0, top(x, 0), 1 - (1 - t) ** 1.12), z = Z(x, y)
    const gx = (Z(x + e, y) - Z(x - e, y)) / (2 * e), gy = (Z(x, y + e) - Z(x, y - e)) / (2 * e), l = Math.hypot(gx, gy, 1)
    m.p.push(x, y, z); m.n.push(gx / l, gy / l, -1 / l)
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1, dot = (p: number, q: number) => m.n[p * 3] * m.n[q * 3] + m.n[p * 3 + 1] * m.n[q * 3 + 1] + m.n[p * 3 + 2] * m.n[q * 3 + 2]
    if (dot(a, d) >= dot(b, c)) m.i.push(a, d, b, a, c, d); else m.i.push(a, c, b, b, c, d) } // split along the crease, or it ripples
  return m
}
const inside = (p: P2[]) => (x: number, y: number) => polySD(p, x, y)

function tube(p: V3[], r: number, seg = 40, k = 8) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), seg, r, k)
}

/** Straight sides from the open edges of a sheet out to a depth: the turned edge of the card, which ends inside the steel. */
function skirt(m: Mesh, to: Fn) {
  const nv = m.p.length / 3, open = new Map<number, P2>(), pos: number[] = [], nor: number[] = []
  for (let k = 0; k < m.i.length; k += 3) for (let e = 0; e < 3; e++) { const a = m.i[k + e], b = m.i[k + ((e + 1) % 3)], key = Math.min(a, b) * nv + Math.max(a, b); if (open.has(key)) open.delete(key); else open.set(key, [a, b]) }
  for (const [a, b] of open.values()) {
    const A = m.p.slice(a * 3, a * 3 + 3), B = m.p.slice(b * 3, b * 3 + 3), za = to(A[0], A[1]), zb = to(B[0], B[1]), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); if (l < 1e-6) continue
    pos.push(...A, A[0], A[1], za, ...B, ...B, A[0], A[1], za, B[0], B[1], zb); for (let q = 0; q < 6; q++) nor.push(-dy / l, dx / l, 0)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); return g
}

/** Teardrop of the inner handle: round at the back, coming to a point low at the front. PHOTO, DRAWING; 150 x 95 mm. */
// PHOTO 2008: close-up of a driver's door; scale from the DRAWING's width
const DROP: P2[] = round([[0.0771, -0.0352], [0.0703, -0.0151], [0.0553, 0.0168], [0.0452, 0.0318], [0.0251, 0.0419], [-0.0084, 0.0435], [-0.0419, 0.0395], [-0.0653, 0.0308], [-0.0771, 0.0184], [-0.0737, 0.005], [-0.0553, -0.0117], [-0.0218, -0.0268], [0.0251, -0.0402], [0.062, -0.0442]], 0.008)
const grow = (p: P2[], d: number): P2[] => p.map(([x, y]) => { const l = Math.hypot(x, y); return [x * (1 + d / l), y * (1 + d / l)] })

/** What the parts of one door share: its outlines and how far the card stands in from the skin. */
function base(w: Which) {
  const S = SPEC[w], f = w === 'F'
  const T = 0.045, STEEL = 0.056
  const cardP = round(S.card, 0.035), clothP = round(S.cloth, 0.03), card = inside(cardP), cloth = inside(clothP), even = evenSkin(S.x, card)
  const drop = DROP.map(([x, y]): P2 => [x + S.handle[0], y + S.handle[1]]), dropIn = grow(DROP, -0.007).map(([x, y]): P2 => [x + S.handle[0], y + S.handle[1]])
  const hole = inside(drop)
  // ---- the moulding: how far each point stands in from the evened skin
  const curve = (L: P2[]) => { const c = new THREE.CatmullRomCurve3(L.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(120); return (x: number) => { let i = 0; while (i < 119 && x > c[i + 1].x) i++; return lerp(c[i].y, c[i + 1].y, clamp((x - c[i].x) / (c[i + 1].x - c[i].x))) } }
  const ridge = curve(S.ridge), [sx0, sy0, sr0] = S.speaker
  // PHOTO 2008: ahead of this line the front card folds back to a thin flank that faces the hinges
  const fold = curve([[0.3, 0.7], [0.45, 0.69], [0.57, 0.678], [0.65, 0.674], [0.8, 0.662], [0.9, 0.628], [1.1, 0.6]])
  const moulding: Fn = (x, y) => {
    const b = belt(x) + 0.012 - y, d = -card(x, y)
    let q = STEEL + 0.004 + 0.029 * ss(-0.004, 0.04, d) // rolled edge
    q += 0.012 * ss(0.32, 0.05, b) // thicker shoulder under the window
    // PHOTO 2008: below a ridge that climbs to the back of the armrest the card stands further out; how far is EST
    const k = f ? ss(0.25, 0.16, x) : 0 // PHOTO 2008: soft beside the pocket, then a clear crease from its end up to the rear edge
    q += 0.021 * ss(lerp(0.026, 0.008, k), lerp(-0.032, -0.019, k), y - ridge(x)) * ss(0, 0.06, d) + 0.0035 * k * Math.exp(-(((y - ridge(x) + 0.021) / 0.011) ** 2)) * ss(0, 0.05, d)
    if (f) q += 0.007 * ss(0.022, -0.022, x - lerp(0.226, 0.186, clamp((y - 0.544) / 0.09))) * ss(-0.004, 0.03, y - ridge(x)) * ss(0.66, 0.6, y) * ss(0, 0.05, d)
    if (f) { const r = Math.hypot(x - sx0, y - sy0) - sr0; q += 0.019 * ss(-0.003, 0.009, r) * ss(0.046, 0.011, r) * ss(0.725, 0.66, x) - 0.006 * (r < 0 ? 1 - ((r + sr0) / sr0) ** 2 : 0) } // PHOTO 2008: a shallow dish inside a raised, rounded rim round the speaker that runs into the pocket's edge
    // thinner at its ends, to clear the dash and kick panel, the raised floor over the tank, the centre pillar trim, the seat back and the parcel shelf
    const thin = (d1: number, w: number) => { q = lerp(q, Math.min(q, d1), w) }
    if (f) { thin(even(x, y) - 0.694, ss(0.475, 0.55, x) * ss(0.7, 0.77, y)); /* room for the dash's end pod */ thin(0.059, ss(0.5, 0.41, y)); thin(0.057, ss(-0.042, 0.02, x - fold(y))); q = lerp(q, 0.058, ss(0.005, -0.002, Math.hypot(x - sx0, y - sy0) - sr0)) } // the speaker disc is flat and sits below the band round it
    else { thin(0.056, ss(0.5, 0.425, y) * ss(-0.53, -0.64, x)); thin(0.064, ss(-0.09, 0, cloth(x, y)) * ss(-0.56, -0.35, x)); thin(0.074, ss(-0.66, -0.9, x)); q = lerp(q, 0.068, ss(0.03, -0.012, Math.hypot(x - sx0, y - sy0) - sr0)) }
    return lerp(q, 0.034, 1 - Math.sqrt(1 - clamp(1 - b / 0.022) ** 2)) // rolls over to the glass
  }
  const full: Fn = (x, y) => moulding(x, y) + 0.005 * ss(0.003, -0.03, cloth(x, y))
  const Z = (x: number, y: number) => even(x, y) - full(x, y)
  const spk = (x: number, y: number) => Math.hypot(x - S.speaker[0], y - S.speaker[1]) - S.speaker[2]
  const [px, py, pr] = S.speaker, pz = Z(px, py), face = (g: THREE.BufferGeometry, d = 0) => { const e = 0.035; return g.applyMatrix4(new THREE.Matrix4().makeRotationX(Math.atan((Z(px, py + e) - Z(px, py - e)) / (2 * e))).multiply(new THREE.Matrix4().makeRotationY(-Math.atan((Z(px + e, py) - Z(px - e, py)) / (2 * e))))).translate(px, py, pz - d) }
  const D3 = (x: number, y: number, d: number): V3 => [x, y, skinZ(x, y) - d]
  const ky = belt(S.knob) + 0.012
  const gx = S.glass.reduce((a, q) => [Math.min(a[0], q[0]), Math.max(a[1], q[0])], [9, -9])
  const steel = () => buildSteel(w, { outline: S.outline, latch: S.latch, skinZ, belt, sheet, xr: S.steel, holes: S.holes, speaker: S.speaker, card: S.card, handle: S.handle, pane: S.glass.reduce<P2>((a, q) => q[1] < belt(q[0]) + 0.03 ? [Math.min(a[0], q[0]), Math.max(a[1], q[0])] : a, [9, -9]), cover: (x, y) => skinZ(x, y) - Z(x, y) })
  return { S, f, card, cloth, even, dropIn, hole, ridge, sx0, sy0, sr0, full, Z, spk, px, py, pr, pz, face, D3, ky, gx, steel, STEEL }
}

const kept: Partial<Record<Which, ReturnType<typeof base>>> = {}, known = (w: Which) => (kept[w] ??= base(w))
/** Distance from the edge of the trim, negative on it. */
export const offCard = (w: Which, x: number, y: number) => known(w).card(x, y)
/** How far out the inner face of the shut door stands (car z) at a point, card or steel with the door's own thin seal; null outside the door. For the seal on the body, which it presses on. */
export const doorFace = (() => {
  return (w: Which, x: number, y: number): number | null => {
    const b = known(w), sd = polySD(b.S.outline, x, y); if (sd > -0.02) return null
    const K = STEEL_SPEC[w]; let d = 9
    for (const L of [K.front, K.rear]) for (let i = 1; i < L.length; i++) { const [ax, ay] = L[i - 1], ex = L[i][0] - ax, ey = L[i][1] - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)) }
    const steel = skinZ(x, y) - (d < 0.013 ? 0.0568 : 0.0495); return b.card(x, y) < 0.002 ? Math.min(steel, b.Z(x, y)) : steel
  }
})()

/** A rectangle with round corners, as points. */
const oblong = (w: number, h: number, r: number): P2[] => round([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], r)

/** What shows of a door from inside the car. */
function trimOf(w: Which) {
  const { S, f, card, cloth, even, hole, ridge, sx0, sy0, sr0, full, Z, spk, px, py, pr, pz, face, ky, gx, steel, STEEL } = base(w)
  let raw = sheet(S.x, 0.33, x => belt(x) + 0.012, full, f ? 80 : 58, f ? 57 : 46, even)
  if (f) { // finer round the speaker rim and along the crease
    raw = refine(raw, (x, y) => Math.abs(Math.hypot(x - sx0, y - sy0) - sr0 - 0.018) < 0.034 || (x < 0.25 && Math.abs(y - ridge(x)) < 0.032), 1); raw = refine(raw, (x, y) => Math.abs(Math.hypot(x - sx0, y - sy0) - sr0 - 0.002) < 0.009, 1)
    const E = 0.0012, H: Fn = (x, y) => even(x, y) - full(x, y)
    for (let k = 0; k < raw.p.length; k += 3) { const x = raw.p[k], y = raw.p[k + 1], gx = (H(x + E, y) - H(x - E, y)) / (2 * E), gy = (H(x, y + E) - H(x, y - E)) / (2 * E), l = Math.hypot(gx, gy, 1); raw.p[k + 2] = H(x, y); raw.n[k] = gx / l; raw.n[k + 1] = gy / l; raw.n[k + 2] = -1 / l }
  }
  let trim = cut(raw, (x, y) => card(x, y)).inside
  const clothCut = cut(trim, (x, y) => cloth(x, y), 0.0012), rest = cut(trim, (x, y) => cloth(x, y), 0.004).outside
  const clothM = cut(clothCut.inside, (x, y) => hole(x, y)).outside
  const grilleM = cut(rest, (x, y) => spk(x, y) + 0.0012).inside
  trim = cut(rest, (x, y) => spk(x, y)).outside
  if (S.pocket) { const pk = inside(round(S.pocket, 0.014)); trim = cut(trim, (x, y) => pk(x, y)).outside }
  const parts: THREE.BufferGeometry[] = [toGeometry(trim), skirt(trim, (x, y) => Math.max(skinZ(x, y) - 0.0465, Z(x, y) + 0.004))]
  const voids: THREE.BufferGeometry[] = [], silver: THREE.BufferGeometry[] = [], rimLit: THREE.BufferGeometry[] = [], arm: THREE.BufferGeometry[] = [], gloss: THREE.BufferGeometry[] = [], bowl: THREE.BufferGeometry[] = [], marks: THREE.BufferGeometry[] = []
  // ---- map pocket: an opening sunk into the card, above the ridge
  if (S.pocket) {
    const P = round(S.pocket, 0.014), c: P2 = [P.reduce((a, q) => a + q[0], 0) / P.length, P.reduce((a, q) => a + q[1], 0) / P.length], ring = (k: number, d: Fn) => P.map(([x, y]): V3 => { const X = lerp(x, c[0], k), Y = lerp(y, c[1], k); return [X, Y, even(X, Y) - d(X, Y)] })
    const floor: Fn = () => STEEL + 0.004
    voids.push(loft([ring(0, full), ring(0.01, (x, y) => full(x, y) - 0.003), ring(0.05, (x, y) => lerp(full(x, y), floor(x, y), 0.7)), ring(0.12, floor), ring(0.999, floor)].map(q => [...q])).toNonIndexed())
  }
  // ---- inner handle: bezel, bowl and lever
  {
    const [hx, hy] = S.handle, tilt = (g: THREE.BufferGeometry, d: number) => { // follow the card's slope
      const e = 0.05, sx = (Z(hx + e, hy) - Z(hx - e, hy)) / (2 * e), sy = (Z(hx, hy + e) - Z(hx, hy - e)) / (2 * e), a = g.attributes.position
      for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setXYZ(i, x + hx, y + hy, Z(hx, hy) + sx * x + sy * y - d - a.getZ(i)) }
      if (g.index) { const q = g.index; for (let i = 0; i < q.count; i += 3) { const t = q.getX(i + 1); q.setX(i + 1, q.getX(i + 2)); q.setX(i + 2, t) } } else for (let i = 0; i < a.count; i += 3) for (const k of [0, 1, 2]) { const t = a.array[(i + 1) * 3 + k]; a.array[(i + 1) * 3 + k] = a.array[(i + 2) * 3 + k]; a.array[(i + 2) * 3 + k] = t }
      g.computeVertexNormals(); return g
    }
    const rim = plate(shape(grow(DROP, 0.004), [grow(DROP, -0.007).reverse()]), 0.008, 0.0028, 1); gloss.push(tilt(rim.translate(0, 0, -0.003), 0))
    const K = 7, rings: V3[][] = []
    for (let k = 0; k <= K; k++) { const t = k / K, r = Math.max(0.001, Math.cos(t * HP)), z = -0.027 * Math.sin(t * HP); rings.push(grow(DROP, -0.007).map(([x, y]): V3 => [x * r, y * r, z])) }
    bowl.push(tilt(loft(rings).toNonIndexed(), 0))
    // PHOTO 2008: a slim chrome lever that curves up to its pivot at the rear; crowned, with a bright upper edge (crown EST)
    const curve = (L: P2[]) => new THREE.CatmullRomCurve3(L.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(26)
    const up = curve([[0.0585, -0.0172], [0.0264, -0.013], [-0.0018, -0.0062], [-0.0229, 0.0066], [-0.0342, 0.0195], [-0.044, 0.0202], [-0.06, 0.0188]]), lo = curve([[0.0615, -0.0372], [0.0335, -0.0356], [0.0053, -0.0284], [-0.0229, -0.0177], [-0.0441, -0.0059], [-0.0564, 0.0066], [-0.0606, 0.0166]]) // read off a square-on photo of the driver's door (A13), 2.84 pixels to the mm
    const lever = up.map((a, i): V3[] => { const b = lo[i], e = Math.min(1, Math.min(i, 26 - i) / 1.5); return Array.from({ length: 12 }, (_, k) => { const u = (1 - Math.cos((k / 11) * Math.PI)) / 2; return [lerp(a.x, b.x, u), lerp(a.y, b.y, u), -0.007 + (0.002 + 0.0095 * Math.sin(Math.PI * (0.06 + 0.88 * u)) ** 0.6) * (0.55 + 0.45 * e)] }) })
    silver.push(tilt(loft(lever, false), 0)) // indexed, so it shades smoothly
    rimLit.push(tilt(tube(up.slice(0, 23).map((a): V3 => [a.x, a.y - 0.0009, 0.0002]), 0.0014, 40, 8), 0))
    gloss.push(tilt(plate(shape(round([[-0.0298, 0.0328], [-0.0419, 0.0322], [-0.0559, 0.0255], [-0.0576, 0.0201], [-0.0338, 0.0201], [-0.0268, 0.0168]], 0.002)), 0.006, 0.001, 1).translate(0, 0, -0.008), 0)) // pivot cover
    marks.push(tilt(turn([[0, 0.0012], [0.003, 0.001], [0.0036, -0.002]], 16).translate(-0.0124, 0.0235, -0.0175), 0))
  }
  // ---- armrest. PHOTO 2008: one moulding whose top slopes up to the card. It rises to the switch pod in front and to a pad behind, with the pull recess between
  const A = S.arm, L = A.x1 - A.x0, N = f ? 46 : 38, foldY = (x: number) => lerp(A.fold[0], A.fold[1], clamp((x - A.x0) / L)), lift = (x: number) => A.h[0] * ss(A.pod[0], A.pod[1], x) * Math.sqrt(1 - clamp(1 - (A.x1 - x) / 0.07) ** 2) + A.h[1] * ss(A.pad[1], A.pad[0], x) * Math.sqrt(1 - clamp(1 - (x - A.x0) / 0.04) ** 2)
  const prot = (x: number) => { const t = (x - A.x0) / L; return (f ? 1 : lerp(0.34, 1, ss(0.04, 0.38, t))) * (0.058 - 0.014 * ss(0.4, 1, t)) * Math.sqrt(Math.max(0, 1 - clamp((t - 0.86) / 0.14) ** 2.6)) * Math.sqrt(1 - clamp(1 - (x - A.x0) / 0.03) ** 2.4) }
  const nose = (x: number) => 1 - Math.sqrt(1 - clamp((x - A.x1 + 0.06) / 0.06) ** 2), tail = (x: number) => 1 - Math.sqrt(1 - clamp(1 - (x - A.x0) / 0.014) ** 2)
  const yTop = (x: number) => foldY(x) - 0.026 * nose(x) - 0.007 * tail(x), yBot = (x: number) => lerp(A.bot[0], A.bot[1], ss(0, 0.6, (x - A.x0) / L)) + 0.02 * nose(x) + 0.008 * tail(x)
  const cupX: P2 = [A.pad[1] + 0.006, A.pod[0] - 0.006], CUT = 10, wall = (x: number) => ss(cupX[0] - 0.005, cupX[0] + 0.005, x) * ss(cupX[1] + 0.005, cupX[1] - 0.005, x)
  const xs = [...new Set([...Array.from({ length: N + 1 }, (_, i) => { const t = i / N; return lerp(A.x0, A.x1, t - 0.42 * Math.sin(t * Math.PI * 2) / Math.PI) }), ...cupX.flatMap(c => [-0.005, -0.0025, 0, 0.0025, 0.005].map(d => c + d))])].sort((a, b) => a - b)
  const topAt = (x: number, u: number) => yTop(x) + lift(x) * (1 - u) ** 0.9 // u from the card to the fold
  const armRings = xs.map(x => {
    const y1 = yTop(x), y0 = Math.min(yBot(x), y1 - 0.004), d = Math.max(0.0012, prot(x)), zt = Z(x, y1 + lift(x)), zb = Z(x, y0), zf = Math.min(Z(x, y1), lerp(zt, zb, 0.5)) - d, r = Math.min(0.015, d * 0.4, (y1 - y0) * 0.35), q: V3[] = []
    for (let k = 0; k <= CUT; k++) { const u = k / CUT, z = lerp(zt + 0.004, zf + r, u), c = wall(x) * ss(0.02, 0.1, u) * ss(0.8, 0.7, u); q.push([x, topAt(x, u) - 0.04 * c, z]) }
    for (let k = 1; k <= 4; k++) { const a = (k / 4) * HP; q.push([x, y1 - r + r * Math.cos(a), zf + r - r * Math.sin(a)]) } // soft front edge
    const R = Math.min(0.02, d * 0.75, (y1 - y0) * 0.45)
    for (let k = 1; k <= 3; k++) { const u = k / 3; q.push([x, lerp(y1 - r, y0 + R, u), zf + 0.004 * u * u]) }
    for (let k = 1; k <= 5; k++) { const a = (k / 5) * HP; q.push([x, y0 + R - R * Math.sin(a), zf + 0.004 + R - R * Math.cos(a)]) }
    q.push([x, y0 + 0.001, zb + 0.004]); return q
  })
  { // one surface, shaded as one, shared out between the smooth top, the dimpled face and the dark recess
    const g = loft(armRings, false), n = armRings[0].length, ix = g.index!.array, sort: Record<'top' | 'face' | 'cup', number[]> = { top: [], face: [], cup: [] }
    for (let k = 0; k < ix.length; k += 6) { const c = (k / 6) % (n - 1), i = Math.floor(k / 6 / (n - 1)), x = (xs[i] + xs[i + 1]) / 2, u = (c + 0.5) / CUT; sort[c < CUT && u > 0.04 && u < 0.78 && wall(x) > 0.3 ? 'cup' : c < CUT + 2 ? 'top' : 'face'].push(...ix.slice(k, k + 6)) }
    const part = (i: number[]) => { const h = new THREE.BufferGeometry(); for (const a of ['position', 'normal', 'uv']) h.setAttribute(a, g.attributes[a]); h.setIndex(i); return h }
    arm.push(part(sort.face)); gloss.push(part(sort.top)); voids.push(part(sort.cup))
  }
  // things on the sloping top of the switch pod
  const on = (g: THREE.BufferGeometry, x: number, d = 0) => { const at = (X: number, u: number): V3 => [X, topAt(X, u), lerp(Z(X, yTop(X) + lift(X)), Z(X, yTop(X)) - prot(X), u)], c = at(x, 0.46), a = at(x, 0.1), b = at(x, 0.8), l = at(x - 0.02, 0.46), r = at(x + 0.02, 0.46); return g.translate(0, d, 0).rotateX(-Math.atan2(a[1] - b[1], a[2] - b[2])).rotateZ(Math.atan2(r[1] - l[1], 0.04)).rotateY(-Math.atan2(r[2] - l[2], 0.04)).translate(...c) }
  // switch panel. PHOTO 2008 for the order and places
  const panel = (x0: number, x1: number) => merge([on(plate(rrect(x1 - x0, 0.036, 0.014), 0.003, 0.0004, 1).rotateX(-HP), (x0 + x1) / 2, -0.0024), on(plate(shape(oblong(x1 - x0 + 0.007, 0.043, 0.017), [oblong(x1 - x0, 0.036, 0.014).reverse()]), 0.0036, 0.0009, 1).rotateX(-HP), (x0 + x1) / 2, -0.0002)]) // the switches lie in a shallow tray with a raised rim
  const rocker = (x: number, dz: number) => { const s = new THREE.Shape([[-0.0145, 0], [0.0145, 0], [0.0145, 0.004], [0.007, 0.0035], [-0.002, 0.0062], [-0.0105, 0.0085], [-0.0145, 0.006]].map(q => [q[0] * -0.8, q[1] * 0.8]).reverse().map(q => new THREE.Vector2(...(q as P2)))); return on(new THREE.ExtrudeGeometry(s, { depth: 0.0125, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0007, bevelSegments: 2 }).translate(0, 0.0004, dz - 0.00625), x) }
  const dash = (x: number, dz: number) => on(merge([-1.5, -0.5, 0.5, 1.5].map(k => new THREE.BoxGeometry(0.0006, 0.0004, 0.0009).translate(0.0045, 0.00735, dz + k * 0.0018))), x), box = (w: number, d: number, x: number, z: number, y: number) => new THREE.BoxGeometry(w, 0.0004, d).translate(x, y, z)
  const sign = (x: number, z: number, y: number, extra: THREE.BufferGeometry[]) => merge([box(0.0006, 0.0046, x - 0.0017, z, y), box(0.0006, 0.0034, x + 0.0017, z - 0.0006, y), box(0.0038, 0.0006, x, z + 0.0021, y), box(0.0034, 0.0006, x, z - 0.0021, y), ...extra])
  const drv = { panel: [] as THREE.BufferGeometry[], keys: [] as THREE.BufferGeometry[], marks: [] as THREE.BufferGeometry[], red: [] as THREE.BufferGeometry[] }, one = { panel: [] as THREE.BufferGeometry[], keys: [] as THREE.BufferGeometry[], marks: [] as THREE.BufferGeometry[] }
  const sx = f ? 0.365 : -0.55, OUT = 0.0085 // towards the glass
  if (f) { // PHOTO 2008: lock and window lock in front, then the four window switches two by two; the mirror control is on the dash
    drv.panel.push(panel(0.303, 0.445))
    for (const x of [0.365, 0.323]) for (const dz of [-OUT, OUT]) { drv.keys.push(rocker(x, dz)); drv.marks.push(dash(x, dz)) }
    drv.keys.push(on(rbox(0.03, 0.013, 0.006, 0.003).rotateX(HP).translate(0, 0.0032, OUT), 0.421), on(turn([[0, 0.0066], [0.006, 0.0063], [0.0072, 0.0052], [0.0072, 0.001]], 24).rotateX(-HP).translate(0, 0, -OUT), 0.413))
    drv.red.push(on(turn([[0.0073, 0.0028], [0.0081, 0.0026], [0.0083, 0.001]], 24).rotateX(-HP).translate(0, 0, -OUT), 0.413))
    drv.marks.push(on(sign(0.0085, OUT, 0.0064, [box(0.0006, 0.0018, 0.0085, OUT, 0.0064)]), 0.421), on(sign(0, -OUT, 0.0068, [box(0.0034, 0.0005, 0, -OUT, 0.0068).translate(0, 0, OUT).rotateY(0.75).translate(0, 0, -OUT)]), 0.413))
  }
  one.panel.push(panel(sx - 0.036, sx + 0.036)); one.keys.push(rocker(sx, 0)); one.marks.push(dash(sx, 0))
  // ---- speaker: grille on the card, driver behind it
  const grille = toGeometry(offset(grilleM, -0.0004)); { const a = grille.attributes.position, uv = grille.attributes.uv; for (let i = 0; i < a.count; i++) uv.setXY(i, a.getX(i), a.getY(i)) }
  voids.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2, x = px + pr * Math.cos(a), y = py + pr * Math.sin(a); return new THREE.Vector3(x, y, Z(x, y) + 0.0006) }), true), 60, 0.0016, 4, true).toNonIndexed()) // fine joint round the disc
  const knob = merge([turn([[0, 0.031], [0.0034, 0.0305], [0.0047, 0.028], [0.0044, 0], [0, 0]], 20).rotateX(-HP).translate(S.knob, ky - 0.004, skinZ(S.knob, ky) - 0.052), turn([[0.005, 0], [0.0085, 0.002], [0.0095, 0]], 24).rotateX(-HP).translate(S.knob, ky - 0.0005, skinZ(S.knob, ky) - 0.052)])
  const driver = face(merge([turn([[0.02, 0.012], [0.035, 0.006], [pr * 0.78, -0.004], [pr * 0.86, -0.009], [pr * 0.94, -0.004]], 48), turn([[0, -0.004], [0.012, -0.001], [0.02, 0.012]], 32)]).scale(1, 1, 0.4), f ? -0.01 : -0.016)
  const basket = face(merge([turn([[pr * 0.94, -0.004], [pr * 0.96, 0.002], [pr * 0.8, 0.008], [0.036, 0.016], [0.036, 0.03], [0, 0.03]], 40)]).scale(1, 1, 0.4), f ? -0.01 : -0.016)
  const pressing = steel()
  const line = (d: number, up: number, x0: number, x1: number) => Array.from({ length: 24 }, (_, i): V3 => { const x = lerp(x0, x1, i / 23), y = belt(x) + up; return [x, y, skinZ(x, y) - d] })
  const lips = merge([tube(line(0.021, 0.014, gx[0] + (f ? 0.014 : -0.01), f ? 0.64 : gx[1] + 0.02), 0.006, 24, 6), loft([[0.018, 0.016], [0.026, 0.0175], [0.036, 0.011]].map(([d, up]) => line(d, up, f ? -0.172 : -1.03, f ? 0.64 : gx[1] + 0.02)), false)]) // PHOTO 2008: the inner strip lies on the card's top edge, with no gap
  const m1 = (a: THREE.BufferGeometry[]) => merge(a)
  return {
    card: m1(parts), cloth: m1([toGeometry(offset(clothM, 0.0012)), toGeometry(flange(offset(clothM, 0.0012), 0.008, true))]), arm: m1(arm), voids: m1(voids), silver: m1(silver), edge: m1(rimLit), bezel: m1(gloss), bowl: m1(bowl), screw: m1(marks),
    driverSw: f ? { panel: m1(drv.panel), keys: m1(drv.keys), marks: m1(drv.marks), red: m1(drv.red) } : null, oneSw: { panel: m1(one.panel), keys: m1(one.keys), marks: m1(one.marks) },
    grille, knob, seals: m1([pressing.seal, lips]), cone: driver, basket,
    // the steel shows round the card and in the shut lines, even with the doors shut
    steel: pressing.paint, steelBolts: pressing.bolts, plugs: pressing.plugs, liner: pressing.liner, film: pressing.film, glue: pressing.glue,
  }
}

/** What is hidden until a door is opened. */
function worksOf(w: Which) {
  const { S, f, D3, ky, STEEL } = base(w)
  // ---- door steel: painted edge, inner panel with the manual's openings, latch, rods, regulator, beam
  const [lx, ly] = S.latch, li = f ? lx + 0.03 : lx + 0.03, [hx, hy] = S.handle
  const hug = (w: number, h: number, t: number, x: number, y: number, d: number) => { const g = new THREE.BoxGeometry(w, h, t, w > 0.02 ? 3 : 1, 5, 1).translate(x, y, 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + skinZ(a.getX(i), a.getY(i)) - d); g.computeVertexNormals(); return g }
  const latch = merge([hug(0.004, 0.09, 0.022, lx + 0.0025, ly, 0.026), ...[1, -1].map(s => hug(0.036, 0.034, 0.02, lx + 0.026, ly + s * 0.0265, 0.028)), hug(0.036, 0.02, 0.003, lx + 0.026, ly, 0.0195)]) // in two halves, with the striker's way in between
  { const a = latch.attributes.position, e0 = edgeX(S.outline, ly, -1, 0); for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) + edgeX(S.outline, a.getY(i), -1, 0) - e0) } // it leans with the door's rear edge
  const claw = merge([1, -1].map(s => hug(0.026, 0.0035, 0.012, lx + 0.031, ly + s * 0.0073, 0.03)))
  const actuator = hug(f ? 0.04 : 0.05, 0.075, 0.02, lx + (f ? 0.029 : 0.07), ly + (f ? -0.09 : 0.09), 0.029)
  const [r0, r1] = S.rail, [mx, my2] = S.motor, rl = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]), ra = Math.atan2(r1[1] - r0[1], r1[0] - r0[0])
  // rail, cables and rods follow the curve of the door, so they stay behind the steel between their ends
  const rail = (() => { const g = new THREE.BoxGeometry(rl, 0.024, 0.007, 16, 1, 1).translate(rl / 2, 0, 0).rotateZ(ra).translate(r0[0], r0[1], 0), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) + skinZ(a.getX(i), a.getY(i)) - 0.0395); g.computeVertexNormals(); return g })()
  const run = (pts: V3[], r: number) => { const c = new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q)), false, 'centripetal'); return tube(c.getPoints(14).map(q => D3(q.x, q.y, q.z)), r, 28, 6) }
  const mz = skinZ(mx, my2) - 0.043
  const motor = merge([turn([[0, -0.003], [0.03, -0.003], [0.034, 0], [0.034, 0.006], [0, 0.006]], 24).translate(mx, my2, mz), new THREE.CylinderGeometry(0.017, 0.017, 0.075, 24).scale(1, 1, 0.27).rotateZ(0.5).translate(mx + 0.03, my2 + 0.052, skinZ(mx + 0.03, my2 + 0.052) - 0.043)])
  const cables = merge([run([[r0[0], r0[1], 0.042], [lerp(r0[0], mx, 0.5) + 0.02, r0[1] - 0.02, 0.043], [mx + 0.005, my2 + 0.03, 0.043]], 0.003), run([[mx - 0.01, my2 - 0.03, 0.043], [mx - 0.03, r1[1] + 0.05, 0.043], [r1[0] + 0.03, r1[1] - 0.012, 0.043], [r1[0], r1[1], 0.042]], 0.003)])
  const rods = merge([
    run([[li, ly + 0.02, 0.036], [lerp(li, hx, 0.5), ly + 0.075, 0.043], [lerp(li, hx, 0.8), hy - 0.03, 0.043], [hx - 0.045, hy - 0.008, 0.045], [hx - 0.02, hy, 0.064]], 0.0021),
    f ? run([[li, ly + 0.03, 0.036], [li + 0.03, ly + 0.1, 0.039], [S.knob, ky - 0.08, 0.04], [S.knob, ky + 0.004, 0.052]], 0.0021)
      : run([[li, ly - 0.02, 0.036], [-0.7, 0.7, 0.043], [S.knob - 0.05, 0.74, 0.0425], [S.knob - 0.004, 0.8, 0.042], [S.knob, ky - 0.06, 0.042], [S.knob, ky + 0.004, 0.052]], 0.0021),
  ])
  // DRAWING: Honda rescue sheet for the 2002-2008 Jazz: the beams slope steeply down to the rear (0.36). Ends scaled from it, about 50 mm. EST: tube size and depth
  const [b0, b1]: P2[] = f ? [[-0.12, 0.57], [0.67, 0.86]] : [[-0.9, 0.65], [-0.32, 0.86]]
  const beam = tube(Array.from({ length: 13 }, (_, i) => i / 12).map(t => D3(lerp(b0[0], b1[0], t), lerp(b0[1], b1[1], t), 0.0135)), 0.0105, 16, 12)
  // ---- trim clips, seen when the card is pulled away (DRAWING: seven on each door)
  const clipAt: P2[] = f ? [[-0.06, 0.72], [-0.008, 0.545], [0.045, 0.42], [0.25, 0.382], [0.5, 0.37], [0.762, 0.53], [0.7, 0.78]] : [[-0.93, 0.77], [-0.805, 0.545], [-0.68, 0.435], [-0.5, 0.395], [-0.385, 0.43], [-0.327, 0.6], [-0.335, 0.8]]
  const clips = merge(clipAt.map(([x, y]) => turn([[0, 0.014], [0.0035, 0.008], [0.0045, 0.003], [0.0025, 0], [0.008, -0.001], [0.008, -0.004], [0, -0.004]], 8).translate(x, y, skinZ(x, y) - STEEL + 0.005)))
  return { latch, claw, actuator, rail, rods, beam, motor, cables, clips }
}

/** Both right-hand doors; the left ones are mirrored. Made on another thread (perf/builders.ts). */
export const buildDoors = () => ({ F: trimOf('F'), R: trimOf('R') })
export const buildDoorWorks = () => ({ F: worksOf('F'), R: worksOf('R') })
export type Trim = ReturnType<typeof trimOf>
export type DoorWorks = ReturnType<typeof worksOf>

/** The parts cut from the body panels: the pane with its path down into the door, and the inside of the window frame. */
/** Where the pane's carrier sits on its rail, from 0 (shut) to 1 (down). */
const carry = (w: Which, t: number): V3 => { const [r0, r1] = SPEC[w].rail, y = lerp(r0[1] - 0.03, r1[1] + 0.03, t), x = lerp(r0[0], r1[0], (r0[1] - y) / (r0[1] - r1[1])); return [x, y, skinZ(x, y) - 0.035] }
/** Places along the rail at which the carrier's position is noted. */
export const RAIL = 40
export function buildGlass(p: Panels, w: Which) {
  const S = SPEC[w], f = w === 'F', frame = f ? p.fritFR : p.fritRR
  const gx = S.glass.reduce((a, q) => [Math.min(a[0], q[0]), Math.max(a[1], q[0])], [9, -9])
  // ---- lowered glass: the pane slides down a path between skin and steel
  const src = f ? p.glassFR : p.glassRR, low = sheet([gx[0] + (f ? 0.075 : 0.03), gx[1] - (f ? 0.02 : 0.05)], 0, x => belt(x) + 0.03, () => 0.016, 16, 5)
  for (let k = 0; k < low.p.length; k += 3) { const j = Math.floor(k / 3 / 17); low.p[k + 1] = belt(low.p[k]) - 0.085 + 0.018 * j }
  const slope = f ? -0.19 : -0.11, drop0 = f ? 0.47 : 0.415, STEPS = 14
  const glassP = [...src.p, ...low.p], nv = glassP.length / 3, own = src.p.length / 3, path = new Float32Array((STEPS + 1) * nv * 3)
  for (let v = 0; v < nv; v++) for (let s = 0; s <= STEPS; s++) {
    const x0 = glassP[v * 3], y0 = glassP[v * 3 + 1], d = (s / STEPS) * drop0, x = x0 - slope * d, y = y0 - d, b = belt(x), k = (s * nv + v) * 3
    const inD = lerp(s === 0 && v < own ? 0 : 0.006, 0.03, ss(b + 0.035, b - 0.05, y)) * (s === 0 && v < own ? 0 : 1)
    path[k] = x; path[k + 1] = y; path[k + 2] = s === 0 && v < own ? glassP[v * 3 + 2] : skinZ(x, y) - inD
  }
  for (let k = 0; k < path.length; k++) path[k] = Math.round(path[k] * 65536) / 65536 // on the grid of src/perf/bake, which stores it exactly and small
  const glass = new THREE.BufferGeometry(); glass.setAttribute('position', new THREE.BufferAttribute(path.slice(0, nv * 3), 3)); glass.setAttribute('normal', new THREE.Float32BufferAttribute([...src.n, ...low.n], 3)); glass.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(nv * 2).fill(0), 2)); glass.setIndex([...src.i, ...low.i.map(i => i + own)])
  const carrier = merge([new THREE.BoxGeometry(0.1, 0.03, 0.006), ...[-0.035, 0.035].map(x => new THREE.CylinderGeometry(0.006, 0.006, 0.012, 12).rotateX(HP).translate(x, 0, 0))])
  return { guides: channels({ path, nv, steps: STEPS }, w), glass, path, rail: Float32Array.from({ length: (RAIL + 1) * 3 }, (_, k) => carry(w, Math.floor(k / 3) / RAIL)[k % 3]), steps: STEPS, nv, carrier, ...frameInside(frame, (gx[0] + gx[1]) / 2, f) }
}
/** Inside of the window frame and its edge, 26 mm deep. The rear door's lower rear end thins to 4 mm over the last 75 mm, so that it runs into the door instead of ending in a block.
 * PHOTO 2008: the front door's runs flush into the panel below, inside the hem, so the seal on the body closes against both. EST: the depths. */
function frameInside(m: Mesh, mid: number, f: boolean) {
  const foot = (x: number, y: number) => (x > mid ? 0 : ss(0.075, 0.005, y - belt(x)))
  const tongue = (x: number) => (f ? ss(0.672, 0.684, x) : 0) // under the small window only the moulding's thickness is left, or it would swing into the pillar
  const deep = (x: number, y: number, z: number) => { const s = FIELDS.side_band(x, y, z), t = tongue(x); return f ? lerp(lerp(0.026, lerp(0.045, 0.004, ss(-0.02, -0.012, s)), foot(x, y) * ss(-0.05, -0.035, s)), 0.002, t) : lerp(0.026, 0.004, ss(-0.045, -0.015, s) * foot(x, y)) }
  const inner = { p: m.p.map((v, i) => { const k = i - (i % 3); return v - m.n[i] * deep(m.p[k], m.p[k + 1], m.p[k + 2]) }), n: m.n, i: m.i }, rim = flange(m, 1, true)
  for (let k = 0; k < rim.p.length; k += 12) for (const [a, b] of [[1, 2], [0, 3]]) { const A = k + a * 3, B = k + b * 3, d = deep(rim.p[A], rim.p[A + 1], rim.p[A + 2]); for (let i = 0; i < 3; i++) rim.p[B + i] = lerp(rim.p[A + i], rim.p[B + i], d) } // each edge quad is outer, outer, inner, inner
  return { frameIn: toGeometry(inner), frameRim: toGeometry(rim) }
}
/** Guide channels for the pane. */
function channels(g: { path: Float32Array; nv: number; steps: number }, w: Which) {
  const { path, nv, steps: STEPS } = g, gx = SPEC[w].glass.reduce((a, q) => [Math.min(a[0], q[0]), Math.max(a[1], q[0])], [9, -9])
  // guide channels: a U around each edge of the pane, following the furthest that edge reaches at every height
  const chans = [-1, 1].map(side => {
    const n = 14, top = belt(side < 0 ? gx[0] + 0.02 : gx[1] - 0.02) - 0.055, pos: number[] = [], idx: number[] = [], sub = 4
    for (let r = 0; r <= n; r++) {
      const y = top - (r / n) * 0.34; let x = -9
      for (let s = 0; s < STEPS * sub; s++) { const i = Math.floor(s / sub), u = (s % sub) / sub; for (let v = 0; v < nv; v++) { const a = (i * nv + v) * 3, b = a + nv * 3; if (Math.abs(lerp(path[a + 1], path[b + 1], u) - y) < 0.012) x = Math.max(x, side * lerp(path[a], path[b], u)) } }
      const e = x + 0.002
      for (const [dx, d] of [[-0.012, 0.0245], [0, 0.0245], [0, 0.0355], [-0.012, 0.0355]]) { const X = side * (e + dx); pos.push(X, y, skinZ(X, y) - d) }
      if (r) for (let q = 0; q < 3; q++) { const a = (r - 1) * 4 + q, b = a + 4; idx.push(a, b, a + 1, a + 1, b, b + 1) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2)); g.setIndex(idx); const h = g.toNonIndexed(); h.computeVertexNormals(); return h
  })
  return merge(chans)
}
export type DoorGeo = ReturnType<typeof buildGlass>

import * as THREE from 'three'
import { cut, flange, type Mesh, polySD, round, toGeometry } from '../../../geo/body'
import { cyl, floorTop, latheZ, merge, rbox, type V3 } from '../../chassis/geo'
import { grid, mix, ss, turn, type V2 } from '../controls/build'
import { skirt } from './brake'
import { HAND } from './brakeMotion'

/**
 * Centre console of a 2008 UK 1.4 SE with the 5-speed gearbox.
 * PHOTO: three pictures of one such car, solved together (30 points and rims, about 1 px of error) with the steering wheel, heater dials and gear
 * ring placed as elsewhere in the model. Expect 10 to 15 mm in x and y, 5 mm in z. On both 2008 cars found the handbrake is on the passenger's
 * side and the pocket on the driver's; Honda's 2005 and 2006 brochure cars have them the other way round.
 * DRAWING: Honda workshop manual, "Center Console Removal/Installation": screws, clips, the cover ahead of the handbrake, the notch in the rear cup holder.
 * EST: judged. No photo fixes the console's rear end, so the rear cup holder's depth and the rear wall are EST. So is the height and reach of the
 * handbrake's tip: a separate check of the photos puts it only within about 80 mm.
 */
/** Offset of this folder's own frame from the car's. Outlines below are given in car axes and moved by `own`. */
export const PLACE: V3 = [-0.04, 0.055, 0]
const own = (p: V2[]): V2[] => p.map(([x, y]) => [x - PLACE[0], y - PLACE[1]])
const X = (x: number) => x - PLACE[0], Y = (y: number) => y - PLACE[1]
export const C = {
  front: X(0.69), rear: X(-0.128), // PHOTO front; rear EST, just behind the cup holder
  ring: [X(0.38), Y(0.545)] as V2, ringR: 0.058, ringTilt: 0.035, // PHOTO
  cupX: X(0.519), cupZ: 0.0435, cupR: 0.0392, // PHOTO
  socket: [X(0.651), Y(0.579), -0.066] as V3, // PHOTO
  gear: [X(0.384), Y(0.482), 0] as V3, lean: 0.12, // EST: lever ball below the ring; PHOTO: lean in neutral
  rearCup: X(-0.082), rearCupR: 0.036, // PHOTO front edge, size EST
  hand: [X(HAND.at[0]), Y(HAND.at[1]), HAND.at[2]] as V3, handR: 0.232, handJoint: 0.088, axis: 0.0325, // PHOTO side and shape; tip (within about 80 mm) and pivot EST
  off: HAND.off, on: HAND.on, clicks: HAND.clicks, // EST from the photos, where it is applied (the brake lamp is lit); see brakeMotion.ts
}
const PI = Math.PI
/** Smooth curve through points in rising x, without overshoot. */
const line = (p: V2[]) => {
  const n = p.length, d = p.slice(1).map((b, i) => (b[1] - p[i][1]) / (b[0] - p[i][0])), m = p.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])))
  return (x: number) => { if (x <= p[0][0]) return p[0][1]; if (x >= p[n - 1][0]) return p[n - 1][1]; let i = 0; while (x > p[i + 1][0]) i++; const h = p[i + 1][0] - p[i][0], t = (x - p[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * p[i + 1][1] + (t3 - t2) * h * m[i + 1] }
}

/** Rear box, up into the trough under the handbrake grip, the concave rise to the lever's platform. PHOTO */
const deckX = line(own([[-0.128, 0.468], [-0.036, 0.4745], [0.03, 0.488], [0.1, 0.5], [0.126, 0.502], [0.134, 0.496], [0.146, 0.481], [0.165, 0.477], [0.255, 0.477], [0.272, 0.482], [0.288, 0.501], [0.303, 0.532], [0.316, 0.5415], [0.38, 0.5445], [0.47, 0.546]]))
/** Top of the rail on the driver's side, which joins the platform to the box. PHOTO */
const rail = line(own([[-0.128, 0.4], [0.1, 0.49], [0.129, 0.503], [0.184, 0.526], [0.259, 0.538], [0.316, 0.5415], [0.38, 0.5445]]))
/** Cup holders, sloping 27 degrees, then the tray. PHOTO */
const lowX = line(own([[0.45, 0.524], [0.476, 0.53], [0.558, 0.5705], [0.575, 0.574], [0.663, 0.59], [0.69, 0.594]]))
const halfTop = line([[-0.128, 0.057], [0.03, 0.06], [0.15, 0.065], [0.3, 0.073], [0.38, 0.077], [0.45, 0.076], [0.49, 0.084], [0.57, 0.097], [0.663, 0.11], [0.69, 0.112]].map(([x, h]) => [X(x), h] as V2))
/** Outward lean of the sides. 5 degrees at the rear, EST; nearly upright beside the cup holders, where photos A6 and A9 then put the lower edge close to
 *  the height of the tunnel on Honda's repair chart. */
const lean = (x: number) => mix(0.09, 0.04, ss(X(0.3), X(0.42), x))
/** Lower edge beside the cup holders, PHOTO (A6, A9), give or take 40 mm. */
const edge = line([[0.3, 0.3], [0.42, 0.392], [0.5, 0.396], [0.55, 0.386], [0.6, 0.37], [0.65, 0.358], [0.69, 0.35]])
/** Lower edge: on the carpet, which follows the floor, or where the photos show it if that is higher. */
const base = (() => {
  const at = Array.from({ length: 90 }, (_, i): V2 => { const x = -0.17 + i * 0.01, z = halfTop(X(x)) + 0.008; return [X(x), Math.max(floorTop(x, z, false), floorTop(x, -z, false)) + 0.015] }), low = line(at)
  return (x: number) => Math.max(low(x), x > X(0.3) ? edge(x + PLACE[0]) : 0) - PLACE[1]
})()
/** The front of the lever's platform bows round the ring. PHOTO */
const stepAt = (z: number) => X(0.467) - 3.6 * z * z
/** The console swells up either side of the handbrake: a ridge between slot and pocket and one on the slot's outer side, which falls to a groove before the console's edge. PHOTO: two pictures
 *  solved together give a rise of 15 mm (give or take 3) from x = 20 to 60 mm, level to 90 mm, then rolling down to the front lip; the ridges' width across is judged from the one from above. */
function swell(x: number, z: number) {
  return 0.015 * ss(X(0.016), X(0.06), x) * (1 - Math.min(1, Math.max(0, (x - X(0.083)) / 0.0255)) ** 1.8) * ss(-0.0518, -0.0452, z) * ss(0.007, 0.001, z)
}
function top(x: number, z: number) {
  const s = stepAt(z), t = ss(s - 0.009, s + 0.006, x), h = halfTop(x)
  const back = x < X(0.33) ? mix(deckX(x), Math.max(deckX(x), rail(x)), ss(0.038, 0.049, z)) : deckX(x)
  return mix(back - 0.004 * ss(h * 0.6, h, Math.abs(z)) + swell(x, z), lowX(x), t)
}
/** The moulding: u runs across from one lower edge, over the top, to the other; v from front to rear. */
function shellMesh(): Mesh {
  const nu = 104, R = 0.01, p: number[] = [], n: number[] = [], i: number[] = []
  const at = (u: number, v: number): V3 => {
    const x = mix(C.front, C.rear, v), s = u < 0.5 ? -1 : 1, k = Math.abs(u - 0.5) * 2, h = halfTop(x)
    if (k < 0.66) { const w = k / 0.66, H = h - R, m = Math.min(H - 0.003, 0.0522), z = mix(w < 0.5 ? w * 0.08 : w < 0.94 ? mix(0.04, m, (w - 0.5) / 0.44) : mix(m, H, (w - 0.94) / 0.06), H * w, ss(X(0.15), X(0.25), x)); // closer together over the ridges
      return [x, top(x, s * z), s * z] }
    const y1 = top(x, s * (h - R))
    if (k < 0.78) { const a = ((k - 0.66) / 0.12) * (PI / 2 - lean(x)); return [x, y1 - R + R * Math.cos(a), s * (h - R + R * Math.sin(a))] }
    const t = (k - 0.78) / 0.22, y0 = y1 - R + R * Math.sin(lean(x)), lo = base(x), y = mix(y0, lo, t)
    return [x, y, s * (h - R + R * Math.cos(lean(x)) + (y0 - y) * lean(x) + 0.006 * ss(lo + 0.032, lo + 0.026, y) * ss(0.02, -0.06, x))] // 5 degrees of draft; skirt round the rear foot
  }
  // even steps from front to rear, closer together where the ridges beside the handbrake roll down
  const rows = Array.from({ length: 199 }, (_, i) => i / 198), roll = (x: number) => (C.front - X(x)) / (C.front - C.rear), V = [...rows.filter(v => v < roll(0.1085) - 0.002 || v > roll(0.084) + 0.002), ...Array.from({ length: 15 }, (_, i) => roll(mix(0.1085, 0.084, i / 14)))].sort((p, q) => p - q), nv = V.length - 1
  const e = 1e-3, a = new THREE.Vector3(), b = new THREE.Vector3()
  for (let j = 0; j <= nv; j++) for (let q = 0; q <= nu; q++) {
    const u = q / nu, v = V[j], P = at(u, v), A = at(Math.min(1, u + e), v), B = at(Math.max(0, u - e), v), D = at(u, Math.min(1, v + e)), E = at(u, Math.max(0, v - e))
    a.set(A[0] - B[0], A[1] - B[1], A[2] - B[2]); b.set(D[0] - E[0], D[1] - E[1], D[2] - E[2]); b.cross(a).normalize(); if (b.y < 0 && Math.abs(u - 0.5) < 0.33) b.negate()
    p.push(...P); n.push(b.x, b.y, b.z)
    if (q && j) { const k = j * (nu + 1) + q; i.push(k, k - nu - 2, k - 1, k, k - nu - 1, k - nu - 2) }
  }
  return { p, n, i }
}

// ---------- openings, as outlines in plan (x, z) ----------
const circle = (cx: number, cz: number, r: number, a0 = 0, a1 = 2 * PI, k = 56): V2[] => Array.from({ length: k }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (a1 - a0 > 6.28 ? k : k - 1); return [cx + r * Math.cos(a), cz + r * Math.sin(a)] })
/** Points along the straight sides too, so that lips and walls follow the console's rise and fall */
const dense = (o: V2[]) => o.flatMap((a, i): V2[] => { const b = o[(i + 1) % o.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.0045)); return Array.from({ length: n }, (_, k) => [mix(a[0], b[0], k / n), mix(a[1], b[1], k / n)]) })
const quad = (p: V2[], r: number) => dense(round(p.map(([x, z]) => [X(x), z] as V2), r, 8)), box = (x0: number, x1: number, z0: number, z1: number, r: number) => quad([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], r)
/** Two cups joined by a slot. PHOTO */
const cups: V2[] = (() => { const g = Math.asin(0.0165 / C.cupR), { cupX: x, cupZ: z, cupR: r } = C; return [...circle(x, z, r, -PI / 2 + g, 1.5 * PI - g, 60), ...circle(x, -z, r, PI / 2 + g, 2.5 * PI - g, 60)] })()
/** The rear cup holder is open at the back, so a cup can be lifted out from the rear seat. DRAWING */
const NOTCH = { half: 0.021, y: Y(0.44) }
const rearCup: V2[] = (() => { const g = Math.asin(NOTCH.half / C.rearCupR), E = C.rear - 0.0015, side = (s: number) => [0, 1, 2].map(i => [mix(C.rearCup - C.rearCupR * Math.cos(g), E, (i + 0.6) / 2.6), s * NOTCH.half] as V2)
  return [...circle(C.rearCup, 0, C.rearCupR, -PI + g, PI - g, 52), ...side(1), ...Array.from({ length: 7 }, (_, i) => [E, NOTCH.half * (1 - (i + 1) / 4)] as V2), ...side(-1).reverse()] })()
const HOLES = {
  tray: quad([[0.573, -0.084], [0.664, -0.097], [0.664, 0.097], [0.573, 0.084]], 0.011), cups, ring: circle(C.ring[0], 0, C.ringR - 0.006), // PHOTO
  pocket: box(-0.036, 0.107, 0.001, 0.041, 0.007), slot: box(-0.036, 0.1485, -0.0415, -0.0085, 0.007), rear: rearCup, // PHOTO. The slot runs out through the front lip: from above the rims end as posts and the lever lies between them; how far it goes on under the grip is EST
}
type Hole = keyof typeof HOLES
const deckAt = (x: number, z: number) => top(x, Math.min(Math.abs(z), halfTop(x) - 0.01) * Math.sign(z || 1))

/** A moulded recess: rolled edge, drafted wall, radius, floor. */
function well(o: V2[], floor: number, draft = 0.06, notch?: (x: number, z: number) => number, open = false) {
  const N = o.length
  // inward normals of the outline
  let area = 0; for (let i = 0; i < N; i++) { const a = o[i], b = o[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1] }
  const sg = Math.sign(area), nrm = o.map((_, i) => { const a = o[(i + N - 1) % N], b = o[(i + 1) % N], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(-(b[1] - a[1]) / l) * sg, ((b[0] - a[0]) / l) * sg] as V2 })
  const rows: ((i: number) => V3)[] = [], Y = (i: number) => (notch ? notch(o[i][0], o[i][1]) : deckAt(o[i][0], o[i][1]))
  const add = (d: (i: number) => number, y: (i: number) => number) => rows.push(i => [o[i][0] + nrm[i][0] * d(i), y(i), o[i][1] + nrm[i][1] * d(i)])
  add(() => -0.0004, i => Y(i) + 0.0002); add(() => 0.0006, i => Y(i) - 0.0003); add(() => 0.0013, i => Y(i) - 0.0013); add(() => 0.0016, i => Y(i) - 0.003)
  for (const t of [0.35, 0.7, 1]) add(i => 0.0016 + draft * t * (Y(i) - floor - 0.006), i => mix(Y(i) - 0.003, floor + 0.006, t))
  if (!open) { add(i => 0.0034 + draft * (Y(i) - floor), () => floor + 0.0018); add(i => 0.0078 + draft * (Y(i) - floor), () => floor) }
  const p: number[] = [], idx: number[] = []
  rows.forEach((f, j) => { for (let i = 0; i < N; i++) { p.push(...f(i)); if (j) { const k = (j - 1) * N, a = k + i, b = k + ((i + 1) % N); if (sg > 0) idx.push(a, b, a + N, b, b + N, a + N); else idx.push(a, a + N, b, b, a + N, b + N) } } })
  // the floor is one flat sheet from the outline's corners only, its edge under the radius (further in, the pocket's small corners would cross over and leave a hole): a fan from the middle to every point gives slivers that show as rows of dots
  const last = (rows.length - 1) * N, c = p.length / 3
  if (!open) {
    const bend = (i: number) => { const a = o[(i + N - 1) % N], q = o[i], b = o[(i + 1) % N]; return Math.abs((q[0] - a[0]) * (b[1] - q[1]) - (q[1] - a[1]) * (b[0] - q[0])) > 1e-9 }
    const f = o.map((_, i) => i).filter(bend).map(i => { const d = 0.0036 + draft * (Y(i) - floor); return new THREE.Vector2(o[i][0] + nrm[i][0] * d, o[i][1] + nrm[i][1] * d) })
    for (const q of f) p.push(q.x, floor, q.y)
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(f, [])) { const A = f[i], B = f[j], D = f[k], up = (B.x - A.x) * (D.y - A.y) - (B.y - A.y) * (D.x - A.x) < 0; idx.push(c + i, c + (up ? j : k), c + (up ? k : j)) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals()
  if (!open) for (let i = last; i < p.length / 3; i++) g.attributes.normal.setXYZ(i, 0, i < c ? Math.sign(g.attributes.normal.getY(i)) : 1, 0) // the edge row keeps the way its own faces look
  const uv = new Float32Array((p.length / 3) * 2); for (let i = 0; i < p.length / 3; i++) { uv[i * 2] = p[i * 3]; uv[i * 2 + 1] = p[i * 3 + 2] } g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g
}
/** The thin raised lip round an opening. PHOTO */
function lip(o: V2[], y = deckAt) {
  let area = 0; const N = o.length, prof: V2[] = [[0.0014, -0.0006], [0.0012, 0.0006], [0.0008, 0.0011], [0.0003, 0.0011], [-0.0001, 0.0006], [-0.0004, -0.0008]]
  for (let i = 0; i < N; i++) { const a = o[i], b = o[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1] }
  const w = area > 0 ? o.slice().reverse() : o
  return grid(N, prof.length - 1, (u, v) => {
    const i = Math.round(u * N) % N, a = w[(i + N - 1) % N], b = w[(i + 1) % N], c = w[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [d, h] = prof[Math.round(v * (prof.length - 1))]
    const x = c[0] - ((b[1] - a[1]) / l) * d, z = c[1] + ((b[0] - a[0]) / l) * d; return [x, y(c[0], c[1]) + h, z]
  }, true)
}
/** Shade for the recesses, where little light gets in: darker with depth, the floors of the pocket and slot a little lighter. PHOTO */
function shade(g: THREE.BufferGeometry) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), d = deckAt(x, z) - y, f = y < Y(0.404) && polySD(HOLES.pocket, x, z) < 0 ? 1.5 : mix(1, 0.42, ss(0.001, 0.03, d)); c.fill(f, i * 3, i * 3 + 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
const scoop = (y: number, z: number) => Math.max(Math.abs(z) - NOTCH.half, NOTCH.y - y)

/** Zero-length edges left by the cuts have no direction; give their (invisible) flanges a valid normal. */
const clean = (g: THREE.BufferGeometry) => { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (!(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) > 0.5)) n.setXYZ(i, 0, 1, 0); return g }

/** Pod for the power socket in the front left corner of the tray: a leaning wedge with a blank plate under the socket. PHOTO */
function podGeo() {
  const q = Math.SQRT1_2, down = new THREE.Vector3(-q, -q, 0), out = new THREE.Vector3(-q, q, 0), at = [C.socket[0] + 0.0155 * q, C.socket[1] + 0.0155 * q]
  const o = round([[0, -0.0955], [0, -0.04], [0.062, -0.066], [0.069, -0.091]], 0.007, 8), s = new THREE.Shape(o.map(p => new THREE.Vector2(...p))); s.holes.push(new THREE.Path(circle(0.0155, C.socket[2], 0.0125, 0, 2 * PI, 40).reverse().map(p => new THREE.Vector2(...p))))
 
  const seat = (g: THREE.BufferGeometry) => g.applyMatrix4(new THREE.Matrix4().makeBasis(down, new THREE.Vector3(0, 0, 1), out)).translate(at[0], at[1], 0)
  const ring = (p: V2[], z: number) => latheZ(p, 36).translate(0.0155, C.socket[2], z)
  return {
    pod: merge([seat(new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelSize: 0.002, bevelOffset: -0.002, bevelThickness: 0.002, bevelSegments: 3 }).translate(0, 0, -0.024)), seat(rbox(0.0125, 0.0165, 0.0016, 0.0007).translate(0.05, -0.0755, 0.0004))]),
    socket: seat(ring([[0.0158, -0.001], [0.0156, 0.0012], [0.0147, 0.0025], [0.0098, 0.0025], [0.0088, 0.0014], [0.0088, -0.012]], 0)), // brushed ring; its hole is 0.55 of its width, PHOTO A6
    hole: seat(ring([[0.0089, -0.011], [0.0089, -0.018], [0.0022, -0.018], [0.002, -0.013], [0, -0.0128]], 0)),
  }
}

const asMesh = (g: THREE.BufferGeometry): Mesh => ({ p: Array.from(g.attributes.position.array), n: Array.from(g.attributes.normal.array), i: g.index ? Array.from(g.index.array) : Array.from({ length: g.attributes.position.count }, (_, i) => i) })
export function consoleGeo() {
  let m = shellMesh()
  for (const k of Object.keys(HOLES) as Hole[]) { const o = HOLES[k]; m = cut(m, (x, y, z) => (y < base(x) + 0.03 || Math.abs(z) > halfTop(x) - 0.001 ? 1 : polySD(o, x, z))).outside }
  // rear wall, a separate sheet with the notch taken out
  const w: Mesh = { p: [], n: [], i: [] }, nz = 44, ny = 40, E = C.rear, lo = base(E), hi = deckX(E)
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nz; i++) {
    const y0 = mix(lo, hi - 0.004, j / ny), s = (i / nz) * 2 - 1, h = halfTop(E) + (hi - y0) * 0.09, r = Math.max(0, y0 - (hi - 0.014)), hw = h - 0.01 + Math.sqrt(Math.max(0, 0.01 ** 2 - r * r))
    w.p.push(E - 0.004 * (1 - s * s) - 0.006 * ss(lo + 0.032, lo + 0.026, y0), y0 + 0.004 * (j / ny) * ss(1, 0.6, Math.abs(s)), s * hw); w.n.push(-1, 0, 0); if (i && j) { const k = j * (nz + 1) + i; w.i.push(k, k - 1, k - nz - 2, k, k - nz - 2, k - nz - 1) }
  }
  // cover ahead of the handbrake, curving down into the trough. DRAWING, outline PHOTO
  const lid = box(0.133, 0.218, -0.0525, -0.0035, 0.008), up = Y(0.42)
  const lidM = cut(m, (x, y, z) => (y < up ? 1 : polySD(lid, x, z) + 0.0004)).inside
  m = cut(m, (x, y, z) => (y < up ? 1 : polySD(lid, x, z) - 0.0004)).outside
  const wells = merge([
    well(HOLES.tray, Y(0.507)), well(HOLES.cups, Y(0.473), 0.05), well(HOLES.pocket, Y(0.402), 0.03),
    well(HOLES.rear, Y(0.415), 0.04, (x, z) => (x < C.rear + 0.001 ? NOTCH.y : deckAt(x, z))),
    // the handbrake slot is open below; the skirt under the hood closes it (brake.ts)
    well(HOLES.slot, Y(0.4605), 0.02, undefined, true),
  ])
  const fix: THREE.BufferGeometry[] = [], RX = X(-0.098), RY = Y(0.375), side = (x: number, y: number) => halfTop(x) + (deckX(x) - y) * 0.09
  for (const s of [-1, 1]) {
    fix.push(latheZ([[0.009, -0.001], [0.0085, 0.0005], [0.0062, 0.0012], [0.0045, 0.0026], [0, 0.0022]], 20).rotateY(s > 0 ? 0 : PI).translate(RX, RY, s * (side(RX, RY) + 0.0005))) // DRAWING: one screw each side at the rear
    const cx = X(0.6), cy = Y(0.49); fix.push(latheZ([[0.009, -0.001], [0.0088, 0.0008], [0.006, 0.0024], [0, 0.0028]], 20).rotateY(s > 0 ? PI : 0).translate(cx, cy, s * (halfTop(cx) + (lowX(cx) - cy) * lean(cx) - 0.0036))) // DRAWING: one clip each side at the front. Behind the wall, since photos A6 and A9 show a plain side; place EST
  }
  const cross = merge([-1, 1].flatMap(s => [0, PI / 2].map(r => rbox(0.007, 0.0013, 0.0012, 0.0003).rotateZ(r + 0.3).translate(RX, RY, s * (side(RX, RY) + 0.0029)))))
  return {
    shell: clean(merge([toGeometry(flange(m, 0.0026)), toGeometry(flange(cut(w, (x, y, z) => scoop(y, z)).outside, 0.0026))])), wells: shade(clean(wells)),
    lips: clean(merge([lip(HOLES.tray), lip(HOLES.cups), lip(HOLES.pocket), lip(HOLES.slot), lip(HOLES.rear, (x, z) => (x < C.rear + 0.001 ? NOTCH.y : deckAt(x, z)))])),
    lid: clean(toGeometry(flange(lidM, 0.0026))), fix: merge(fix), cross, ...podGeo(),
  }
}

/** Old rubber sags: the folds sit lower to the rear left, where the two lowest are pinched together, and none is quite level. PHOTO A6; the amounts are EST */
function slump(g: THREE.BufferGeometry, row: number) {
  const p = g.attributes.position, n = g.attributes.normal, bell = (y: number, m: number, w: number) => Math.exp(-(((y - m) / w) ** 2))
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), to = Math.cos(a + 2.45), pinch = Math.exp(-(((1 - to) / 0.09) ** 2))
    const dy = -0.0024 * to * bell(y, 0.03, 0.017) + 0.0009 * Math.sin(2 * a + y * 90) * bell(y, 0.028, 0.02) - 0.004 * pinch * bell(y, 0.017, 0.007)
    const k = 1 - 0.13 * pinch * bell(y, 0.013, 0.006) + 0.012 * Math.sin(3 * a + y * 160) * bell(y, 0.028, 0.018)
    p.setXYZ(i, x * k, y + dy, z * k)
  }
  g.computeVertexNormals()
  // `row` points to a column; the first and last columns are the same line
  for (let j = 0; j < row; j++) { const e = p.count - row + j, v = new THREE.Vector3(n.getX(j) + n.getX(e), n.getY(j) + n.getY(e), n.getZ(j) + n.getZ(e)).normalize(); n.setXYZ(j, v.x, v.y, v.z); n.setXYZ(e, v.x, v.y, v.z) }
  return g
}
/** Texture coordinates by distance along the knob's outline, so that rows of dimples run round it evenly. */
function wrap(g: THREE.BufferGeometry) {
  const p = g.attributes.position, uv = g.attributes.uv, rows = new Map<number, V2>()
  for (let i = 0; i < p.count; i++) rows.set(Math.round(uv.getY(i) * 1e4), [Math.hypot(p.getX(i), p.getZ(i)), p.getY(i)])
  const at = new Map<number, number>(); let d = 0, last: V2 | undefined
  for (const k of [...rows.keys()].sort((a, b) => a - b)) { const q = rows.get(k)!; if (last) d += Math.hypot(q[0] - last[0], q[1] - last[1]); at.set(k, d); last = q }
  for (let i = 0; i < p.count; i++) uv.setY(i, at.get(Math.round(uv.getY(i) * 1e4))!)
  return g
}
export function leverGeo() {
  // PHOTO A6 and A3, widths scaled on the ring: flat flange, three folds that get narrower upwards, a straight cup with a flared rim, and a narrow collar with a rounded lip
  const bp: V2[] = [[0.0505, 0.0012], [0.0482, 0.0024], [0.0462, 0.0034], [0.0428, 0.005], [0.0412, 0.0055], [0.0402, 0.006], [0.0398, 0.0072], [0.0404, 0.0086]]
  // each fold: rounded edge [radius, height of the edge], then a sloping top that runs in to the foot of the next [radius, height]
  for (const [r, y, r2, y2] of [[0.0452, 0.0125, 0.0345, 0.0235], [0.0392, 0.029, 0.0282, 0.0395], [0.0322, 0.0445, 0.0208, 0.0532]]) bp.push([r - 0.0022, y - 0.0027], [r - 0.0008, y - 0.0024], [r - 0.0001, y - 0.0012], [r, y + 0.0002], [r - 0.0004, y + 0.0015], [r - 0.0014, y + 0.0025], [r - 0.0028, y + 0.0032], [(r + r2) / 2, (y + y2) / 2 + 0.0006], [r2 + 0.0002, y2 - 0.0022], [r2 - 0.0012, y2 - 0.0012], [r2 - 0.0014, y2 + 0.0002], [r2 - 0.0008, y2 + 0.0014])
  bp.push([0.0222, 0.0549], [0.0236, 0.0554], [0.0244, 0.0566], [0.0245, 0.0582], [0.0239, 0.0595], [0.0226, 0.0603], [0.0202, 0.0607], [0.0184, 0.0613], [0.0175, 0.0628], [0.0171, 0.0665], [0.0166, 0.0735], // flared rim and cup
    [0.0163, 0.0745], [0.0151, 0.0751], [0.015, 0.0758], [0.0161, 0.0766], [0.0165, 0.0785], [0.0163, 0.0812], [0.0154, 0.0834], [0.0139, 0.0849], [0.0118, 0.0856], [0.0085, 0.0857]) // groove and collar
  const y0 = 0.0865
  return {
    boot: slump(new THREE.LatheGeometry(bp.map(q => new THREE.Vector2(...q)), 72), bp.length),
    ring: turn([[0.0588, -0.004], [0.0588, 0.0022], [0.0578, 0.0042], [0.0552, 0.0052], [0.0515, 0.0042], [0.0498, 0.0018], [0.0496, -0.002]], [0, 0, 0], [0, 1, 0], 80), // PHOTO
    stick: cyl(0.0055, 0.164, 16), // down into the housing's socket
    // PHOTO A6, scaled on the cup holders beside it: 47 mm dimpled ball on a tapered neck, cut off for a 33 mm smoked cap
    knob: wrap(turn([[0.0092, 0], [0.0102, 0.0012], [0.0113, 0.008], [0.013, 0.0175], [0.0139, 0.0215], [0.0156, 0.0245], [0.0186, 0.0282], [0.0214, 0.033], [0.023, 0.0388], [0.0235, 0.045], [0.023, 0.0515], [0.0214, 0.0575], [0.019, 0.0624], [0.0165, 0.0648]], [0, y0, 0], [0, 1, 0], 72)),
    cap: turn([[0.0166, 0.0642], [0.0163, 0.0656], [0.0135, 0.0672], [0.007, 0.0683], [0, 0.0686]], [0, y0, 0], [0, 1, 0], 48), capY: y0 + 0.0689,
  }
}

/** Handbrake; the origin is its pivot and it points forwards. PHOTO, with the hood's hidden lower part EST. */
export function handGeo() {
  const L = C.handR, J = C.handJoint, a0 = C.axis, x0 = -0.02, E1 = J + 0.0005
  // PHOTO: the sleeve narrows towards the bottom and has a rounded end, which curves down into the slot
  const top = line([[x0, 0.0028], [-0.012, 0.0075], [0.0, 0.0105], [0.04, 0.0116], [0.07, 0.0122], [E1, 0.0131]]), foot = line([[x0, -0.0205], [-0.0128, -0.0178], [0.066, -0.0178], [0.08, -0.0165], [0.0852, -0.009], [E1 - 0.0006, 0.004], [E1, a0 - 0.0131]]) // its lower edge stands on the skirt
  const wide = (x: number) => line([[-0.003, 0.0119], [0.014, 0.0122], [0.04, 0.0123], [E1, 0.0131]])(x) * (Math.sqrt(Math.max(0, 1 - (Math.max(0, -0.003 - x) / 0.017) ** 2)) - 0.02 * ss(-0.014, x0, x)), round = (x: number) => 1 - Math.sqrt(Math.max(0, 1 - (Math.max(0, -0.004 - x) / 0.016) ** 2)), drop = (x: number) => 0.026 * ss(0.045, -0.016, x) + 0.0225 * round(x), rise = (x: number) => a0 - drop(x) + 0.0006 * ss(-0.01, 0.03, x) * ss(E1, 0.066, x), low = (x: number) => rise(x) - foot(x)
  /** Outline of the hood at x, angle a from 0 to pi: very nearly round, a little wider than high: a flatter top catches the light in two lines that the real one does not show. PHOTO: 24.5 mm wide */
  const skin = (x: number, a: number): V3 => { const c = Math.cos(a), q = Math.max(0, Math.sin(a)); return [x, rise(x) + q * top(x), -c * wide(x)] }
  /** Its sides, straight down to the skirt and open between; in front they turn into the round end that takes the grip. */
  const side = (x: number, a: number, s: number): V3 => [x, rise(x) - Math.sin(a) * low(x), s * wide(x) * mix(1 - 0.02 * Math.sin(a), Math.cos(a), ss(0.066, 0.083, x))]
  const along = (v: number) => x0 + (E1 - x0) * (0.5 - 0.5 * Math.cos(PI * v)) ** 1.25
  const crown = grid(30, 44, (u, v) => skin(along(v), u * PI)), sides = [-1, 1].map(s => grid(14, 44, (u, v) => side(along(v), ((s > 0 ? u : 1 - u) * PI) / 2, s)))
  const A: V3 = [J, a0, 0], B: V3 = [L, a0, 0], G = L - J
  return {
    hood: clean(merge([crown, ...sides])),
    // PHOTO: 25.4 to 27.8 mm across in two pictures solved together, nearly even, with a slight waist two thirds of the way along
    grip: turn([[0.0122, -0.001], [0.0126, 0.0004], [0.0131, 0.0014], [0.0132, 0.015], [0.0134, 0.035], [0.0134, 0.05], [0.0132, 0.063], [0.0128, 0.077], [0.0126, 0.088], [0.0127, 0.096], [0.0129, 0.104], [0.0129, G - 0.0252], [0.012, G - 0.0246]], A, B, 36),
    collar: turn([[0.0118, G - 0.0246], [0.0127, G - 0.0242], [0.0129, G - 0.0228], [0.0129, G - 0.0165], [0.0124, G - 0.0152], [0.0083, G - 0.015]], A, B, 36),
    button: turn([[0.0086, G - 0.026], [0.0086, G - 0.003], [0.0075, G - 0.0008], [0, G]], A, B, 28),
  }
}

/** All of it, for src/perf/builders.ts: worked out off the page, so keep this file free of materials, textures and React. */
export const buildConsole = () => ({ con: consoleGeo(), lever: leverGeo(), hand: { ...handGeo(), skirt: skirt() } })

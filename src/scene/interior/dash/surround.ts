/**
 * The visible front of the dashboard: one grey sheet that runs from the centre stack, under the instrument hood, to the
 * right-hand vent, and the dimpled housings that carry the end vents. Car axes, metres.
 * PHOTO: outlines from a 2008 1.4 SE seen from the back seat, over the plane solved from the brochures. How far the sheet
 * stands off the glove box beside the vents is EST.
 */
import * as THREE from 'three'
import { cyl, merge, rbox, tube } from '../../chassis/geo'
import { ANCHORS, DRIVER_Z, plateOutline, type P2 } from './anchors'
import { grid } from './build'
import { PLATE } from './latch'
import { driver, endZ, faceX, HOOD_Z, hoodLip, hoodSpan, lerp, SEAM_Y, shade, ss, stack, TOP, under, type V3 } from './form'

/* Position across the sheet is z; position up it is s, which is the height y on the face and carries on as a length over the ledge, the vent pod and the pad. */
const END = TOP
/** Where the binnacle's front plate is, so the sheet can meet it. */
const plateX = (y: number) => ANCHORS.cluster.at[0] + (y - ANCHORS.cluster.at[1]) * Math.tan(ANCHORS.cluster.tilt) - 0.003

const curve = (p: P2[]) => new THREE.SplineCurve(p.map(([a, b]) => new THREE.Vector2(a, b))).getPoints(160).map(v => [v.x, v.y] as P2)
/** Outer edge beside the glove box, then up over the pad round the vent pod. PHOTO, about 3 mm across */
const LEFT = curve([[-0.1, 0.779], [-0.118, 0.7805], [-0.1325, 0.788], [-0.143, 0.802], [-0.149, 0.825], [-0.151, 0.86], [-0.1515, 0.905], [-0.1525, 0.94], [-0.1525, 0.965], [-0.151, 1.0], [-0.148, 1.034], [-0.142, 1.078], [-0.131, 1.105], [-0.111, 1.1215], [-0.086, 1.133], [-0.054, 1.1405], [-0.02, END]])
/** Right-hand edge. PHOTO: it sweeps in beside the vent, leaving a dark band 20 to 30 mm wide, then curls out under the switches to a rounded tip (2008 car from the driver's door, placed against the vent beside it, about 10 mm). */
export const RIGHT = curve([[0.535, 0.7165], [0.553, 0.7185], [0.563, 0.7245], [0.5655, 0.734], [0.561, 0.75], [0.5525, 0.77], [0.548, 0.795], [0.547, 0.83], [0.548, 0.875], [0.55, 0.92], [0.5535, 0.96], [0.555, 0.99], [0.549, 1.015], [0.533, 1.033], [0.508, 1.0465], [0.467, 1.061], [0.41, 1.08], [0.35, 1.1], [0.3, END]])
const at = (c: P2[], s: number) => { for (let i = 1; i < c.length; i++) if (c[i][1] >= s) { const [a, b] = [c[i - 1], c[i]]; return lerp(a[0], b[0], (s - a[1]) / Math.max(1e-6, b[1] - a[1])) } return c[c.length - 1][0] }
/** The grey panel's edge beside the glovebox at a height. */
export const leftEdge = (y: number) => at(LEFT, y)
/** Opening for the instruments: the dial plate's outline below, the hood's edge above, as [half width left, right] of the wheel centre. */
const LOW = 0.888, SHOULDER = 0.934
const table = (t: P2[]) => (s: number) => { for (let i = 1; i < t.length; i++) if (s <= t[i][0]) return lerp(t[i - 1][1], t[i][1], (s - t[i - 1][0]) / (t[i][0] - t[i - 1][0])); return t[t.length - 1][1] }
/** From the shoulder up the edge runs just inside the hood's skin, then well under it. */
const hoodL = table([[0.934, 0.173], [0.965, 0.183], [0.99, 0.181], [1.02, 0.17], [1.07, 0.12], [END, 0.05]]), hoodR = table([[0.934, 0.172], [0.965, 0.172], [0.985, 0.1735], [1.02, 0.1735], [END, 0.16]])
const opening = (s: number): P2 => {
  if (s > SHOULDER) {
    // from the ledge up, the edge follows the hood where it rises out of the panel, 12 mm inside it
    const k = ss(1.0, 1.03, s); if (!k) return [hoodL(s), hoodR(s)]
    const [x, y] = stack(s), [X, Y] = driver(s), l = hoodSpan(x, y + 0.002), r = hoodSpan(X, Y + 0.002)
    return [lerp(hoodL(s), l ? Math.max(0, DRIVER_Z - l[0] - 0.012) : 0, k), lerp(hoodR(s), r ? Math.max(0, r[1] - DRIVER_Z - 0.012) : 0, k)]
  }
  const t = Math.max(0, (s - LOW) / (SHOULDER - LOW)), w = 0.1 + 0.073 * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2)); return [w, w]
}
const rim = (): P2[] => {
  const l: P2[] = [], r: P2[] = []
  for (let i = 0; i <= 160; i++) { const s = LOW + (1.05 - LOW) * (i / 160) ** 2, [a, b] = opening(s); l.push([DRIVER_Z - a, s]); r.push([DRIVER_Z + b, s]) }
  return [...l.reverse(), ...r]
}
/** Distance from a polyline, exact up to `reach`; anything further off just reads as far. Called for every vertex, so it works on plain numbers. */
const distance = (line: P2[], reach: number) => {
  const n = line.length - 1, S = new Float64Array(n * 5), box = [9, 9, -9, -9], far = reach * reach
  for (let i = 0; i < n; i++) { const [a, b] = line[i], c = line[i + 1][0] - a, d = line[i + 1][1] - b; S.set([a, b, c, d, 1 / (c * c + d * d || 1)], i * 5) }
  for (const [a, b] of line) { box[0] = Math.min(box[0], a - reach); box[1] = Math.min(box[1], b - reach); box[2] = Math.max(box[2], a + reach); box[3] = Math.max(box[3], b + reach) }
  return (z: number, s: number) => {
    if (z < box[0] || s < box[1] || z > box[2] || s > box[3]) return 9
    let best = 81
    for (let k = 0; k < S.length; k += 5) {
      const u = z - S[k], v = s - S[k + 1]; let t = (u * S[k + 2] + v * S[k + 3]) * S[k + 4]; t = t < 0 ? 0 : t > 1 ? 1 : t
      const p = u - t * S[k + 2], q = v - t * S[k + 3], e = p * p + q * q; if (e < best) best = e
    }
    return best > far ? 9 : Math.sqrt(best)
  }
}
// both outlines are worked out when first needed: the page reads other things from this file and never needs them
let rimAt: ReturnType<typeof distance> | undefined, edgeAt: ReturnType<typeof distance> | undefined
const toRim = (z: number, s: number) => (rimAt ??= distance(rim(), 0.075))(z, s)
/** Lower edge: arched over each heater knob, dipping between them; a little lower round the column. PHOTO. Over a knob it ends 12 mm inside the tube, so the two meet in a clean line. */
const KNOB = ANCHORS.knobs.at[1]
const foot = (z: number) => { let y = 0.779; for (const c of [-0.0695, 0, 0.0695]) { const d = Math.abs(z - ANCHORS.knobs.at[2] - c); if (d < 0.0375) y = Math.max(y, KNOB - 0.013 + Math.sqrt(0.0375 ** 2 - d * d)) } return lerp(lerp(y, 0.784, ss(0.115, 0.15, z)), lerp(0.738, 0.717, ss(0.4, 0.53, z)), ss(0.35, 0.4, z)) }
/** The mesh is laid out from s = 0.762 everywhere; this raises its foot to the sheet's real lower edge. */
const lift = (z: number, s: number) => s + (foot(z) - 0.762) * ss(0.855, 0.762, s)
/** Point on the sheet before its edges are rounded: the raised centre, melting into the dark moulding 12 mm below it at the left and level with it at the right. */
function skin(z: number, s: number): P2 {
  const up0 = ss(0.99, 1.04, s), k = ss(lerp(0.128, 0.21, up0), lerp(0.215, 0.33, up0), z), a = k < 1 ? stack(s) : driver(s), b = k > 0 ? driver(s) : a, f: P2 = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]
  const l = z < 0.1 ? ss(-0.004, lerp(0.05, 0.062, ss(0.95, 1.05, s)), z - at(LEFT, s)) : 1, r = z > 0.4 ? ss(0, 0.1, at(RIGHT, s) - z) : 1, w = l * r
  if (w < 1) { const g = under(s, z), up = ss(0.93, 1.0, s), o = z < 0.1 ? 0.012 : 0.004, n: P2 = [g[0] - o * lerp(1, 0.4, up), g[1] + o * 0.8 * up]; f[0] = lerp(n[0], f[0], w); f[1] = lerp(n[1], f[1], w) }
  if (z < 0.1) return f
  // the face dips to meet the dials: a short wall beside the stack, a longer slope below and to the right
  const d = toRim(z, s), u = z - DRIVER_Z, reach = lerp(0.024, 0.055, ss(-0.2, -0.05, u)) + 0.018 * ss(0.05, 0.19, u)
  if (d > reach) return f
  const m = d < 1e-5 ? 0 : ss(0, reach, d); return [lerp(plateX(Math.min(f[1], 1.03)), f[0], m), f[1]]
}
const edge = (): P2[] => [...[...LEFT].reverse(), ...Array.from({ length: 200 }, (_, i) => { const z = lerp(-0.099, 0.535, i / 199); return [z, foot(z)] as P2 }), ...RIGHT, ...Array.from({ length: 40 }, (_, i) => [lerp(-0.02, 0.32, i / 39), END] as P2)]
const toEdge = (z: number, s: number) => (edgeAt ??= distance(edge(), 0.012))(z, s)
/** Behind the slats of the two centre vents the sheet drops back, so that it does not show between them. [z from, z to], and the slats' reach up the slope */
const V = ANCHORS.vents, VENTS = [-0.0575, 0.0225].map(c => [V.at[2] + (c - 0.0365) * V.scale[0], V.at[2] + (c + 0.0365) * V.scale[0]] as P2), REACH = 0.0215 * V.scale[1]
const behind = (z: number, p: P2) => {
  const u = Math.abs((p[0] - V.at[0]) * Math.sin(V.tilt) + (p[1] - V.at[1]) * Math.cos(V.tilt)); if (u > REACH || Math.abs(p[0] - V.at[0]) > 0.05) return 0
  const d = Math.max(...VENTS.map(([a, b]) => Math.min(z - a, b - z))); return 0.03 * ss(0, 0.004, Math.min(d, REACH - u))
}
/** The hollow above each knob, running down behind it. PHOTO (from low in front of them: a half round with a crisp upper edge, about 25 mm above the ring) and DRAWING; its depth is EST, and so is the soft edge: any steeper and the plate behind the heater's switches would show. */
const hollow = (z: number, y: number) => { if (y > 0.84 || Math.abs(z) > 0.12) return 0; const u = Math.min(...[-1, 0, 1].map(k => Math.abs(z - ANCHORS.knobs.at[2] - k * TUBE.pitch))) / 0.0355, v = Math.max(0, y - 0.782) / 0.047; return 0.017 * ss(1, 0.35, Math.hypot(u ** 1.6, v)) }
/** The sheet with rounded edges; `sink` pushes a point back along the surface normal, for the hidden returns. */
function point(z: number, s: number, sink = 0): V3 {
  const e = 0.002, a = skin(z, s - e), b = skin(z, s + e), p = skin(z, s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n: P2 = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  const r = lerp(0.011, 0.004, ss(0.4, 0.5, z)), d = toEdge(z, s), roll = d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0, h = -roll - sink - behind(z, p) - hollow(z, p[1])
  return [p[0] + n[0] * h, p[1] + n[1] * h, z]
}
/** Half opening for the steering column. */
const COLUMN = 0.863
function half(side: -1 | 1) {
  const outer = side < 0 ? LEFT : RIGHT, cols = 34, steps = (a: number, b: number, n: number, f = (u: number) => u) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, f(i / n)))
  const inner = { column: (s: number) => DRIVER_Z + side * lerp(0.066, 0.058, ss(COLUMN - 0.012, COLUMN, s)), middle: () => DRIVER_Z, dials: (s: number) => DRIVER_Z + side * opening(s)[side < 0 ? 0 : 1] }
  /* Rows of one band, between the outline and an inner edge. Bands meet along the top of the column notch and the foot of the dials.
     Normals come from the surface itself, so the uneven mesh around the openings does not show. */
  const band = (rows: number[], edge: (s: number) => number, back: number, first: boolean, last: boolean, split: number) => {
    const out: V3[][] = [], N: number[] = [], line = (s: number, sink: number) => {
      const a = at(outer, lift(side * 9, s)), b = split > 0 || side < 0 ? edge(s) : Math.min(a, edge(s)), v: V3[] = [], put = (z: number, k: number) => {
        const f = (dz: number, ds: number) => point(z + dz, lift(z + dz, s + ds)), h = 0.0022, u = f(h, 0), U = f(-h, 0), w = f(0, h), W = f(0, -h)
        const n = new THREE.Vector3(w[0] - W[0], w[1] - W[1], w[2] - W[2]).cross(new THREE.Vector3(u[0] - U[0], u[1] - U[1], u[2] - U[2])).normalize(); if (n.x * 0.9 - n.y * 0.45 > 0) n.negate()
        v.push(point(z, lift(z, s), k)); N.push(n.x, n.y, n.z)
      }
      const e = side < 0 ? lerp(0.075, 0.011, ss(0.95, 0.985, s)) : lerp(0.075, 0.012, ss(1.03, 1.06, s)) // hidden return: short at the top, over the ducts
      put(a, s > 1.1 ? Math.max(sink, e) : sink + e)
      // points crowd towards both edges, where the surface bends most; bands that meet share the same points along the joint
      const m = split > 0 && Math.abs(edge(s) - DRIVER_Z) < 0.1 ? DRIVER_Z + side * 0.1 : b
      if (side < 0) { // finest where the stack drops away to the dials
        for (let j = 0; j < 84; j++) put(lerp(a, 0.118, lerp(j / 84, 1 - Math.cos((j / 84) * Math.PI * 0.5), 0.2)), sink)
        for (let j = 0; j <= 26; j++) put(lerp(0.118, m, (j / 26) ** (1 + 0.5 * ss(0.155, 0.23, m))), sink)
      } else for (let j = 0; j <= cols; j++) { const t = j / cols; put(lerp(a, m, lerp(t, (1 - Math.cos(t * Math.PI)) / 2, 0.8)), sink) }
      if (split > 0) for (let j = 1; j <= 5; j++) put(lerp(m, DRIVER_Z + side * (s < COLUMN ? Math.abs(b - DRIVER_Z) : 0.058), j / 5), sink)
      if (split > 1) for (let j = 1; j <= 6; j++) put(lerp(DRIVER_Z + side * 0.058, DRIVER_Z, j / 6), sink)
      put(b, s > 1.1 ? Math.max(sink, back) : sink + back); return v
    }
    if (first) out.push(line(rows[0], 0.075)); rows.forEach(s => out.push(line(s, 0))); if (last) out.push(line(END, 0.012))
    const g = grid(out, side > 0); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g
  }
  return merge([
    band([...steps(0.762, 0.78, 9, u => 1 - Math.cos((u * Math.PI) / 2)), ...steps(0.784, 0.835, side < 0 ? 14 : 8), ...steps(0.841, COLUMN, 4)], inner.column, 0.012, true, false, 1),
    band(steps(COLUMN, LOW, 7), inner.middle, 0, false, false, 2),
    band([...steps(LOW, 0.91, 12, u => u * u), ...steps(0.914, 1.0, 30), ...steps(1.004, 1.12, 24), ...steps(1.123, END, 11, u => Math.sin((u * Math.PI) / 2))], inner.dials, 0.012, false, true, 0),
  ])
}

/** Vent housing for one side: a sheet with a rounded hole, lying in the curve of the dash. */
function housing(side: -1 | 1) {
  const { at: [vx, vy, vz], tilt, size } = ANCHORS.endVent, yaw = Math.tan(ANCHORS.endVent.yaw), face = (y: number, z: number) => faceX(y, z) - 0.0012, edge: P2[] = [], N = 140
  const wide = (y: number) => endZ(y) - 0.001
  if (side > 0) edge.push([PLATE.z0 - 0.0006, PLATE.y1 + 0.0008], [PLATE.z0 - 0.0006, SEAM_Y])
  else for (let i = 0; i <= 30; i++) edge.push([0.5665, lerp(0.8, SEAM_Y - 0.0025, i / 30)])
  const top = side > 0 ? SEAM_Y : SEAM_Y - 0.0025, foot = side > 0 ? PLATE.y1 + 0.0008 : 0.8
  for (let i = 0; i <= 30; i++) { const y = lerp(top, side > 0 ? foot : foot + 0.02, i / 30); edge.push([wide(y), y]) }
  if (side < 0) for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; edge.push([wide(foot + 0.02) - 0.02 * (1 - Math.cos(a)), foot + 0.02 - 0.02 * Math.sin(a)]) }
  if (side < 0) edge.push([0.59, foot]); edge.push(edge[0])
  const c = Math.cos(tilt), ray = (poly: P2[], a: number) => { let best = 0; const dz = Math.cos(a), dy = Math.sin(a); for (let i = 1; i < poly.length; i++) { const [p, q] = [poly[i - 1], poly[i]], ez = q[0] - p[0], ey = q[1] - p[1], D = dz * ey - dy * ez; if (Math.abs(D) < 1e-12) continue; const wz = p[0] - vz, wy = p[1] - vy, t = (wz * ey - wy * ez) / D, u = (wz * dy - wy * dz) / D; if (u >= -1e-6 && u <= 1 + 1e-6 && t > best) best = t } return best }
  const [hw, hh] = [size[0] / 2 + 0.0015, (size[1] / 2 + 0.0015) * c], hole: P2[] = [], R = 0.012
  for (const [sz, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= 8; i++) { const a = (a0 + i / 8) * Math.PI / 2; hole.push([vz + sz * (hw - R) + R * Math.cos(a), vy + sy * (hh - R) + R * Math.sin(a)]) }
  hole.push(hole[0])
  const f = [0, 0.02, 0.06, 0.12, 0.2, 0.3, 0.42, 0.54, 0.66, 0.76, 0.84, 0.9, 0.95, 0.98, 1], rows: V3[][] = [], ring = (k: number, sink: number) => {
    const row: V3[] = []
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2, r0 = ray(hole, a), r1 = ray(edge, a), r = lerp(r0, r1, k), z = vz + Math.cos(a) * r, y = vy + Math.sin(a) * r, din = r - r0, dout = r1 - r
      const roll = (d: number, q: number) => d < q ? q - Math.sqrt(Math.max(0, q * q - (q - d) ** 2)) : 0
      // flat where the vent sits, the dash's own curve further out
      const x = lerp(vx - 0.002 + (y - vy) * Math.tan(tilt) - (z - vz) * yaw, face(y, z), ss(0, 0.02, din)); row.push([x + roll(din, 0.003) + (side > 0 && z > PLATE.z1 && y < foot + 0.01 ? 0 : roll(dout, 0.0025)) + roll(Math.max(0, wide(y) - z), 0.012) + sink, y, z * side])
    }
    return row
  }
  rows.push(ring(0, 0.03)); f.forEach(k => rows.push(ring(k, 0))); rows.push(ring(1, 0.03)); return grid(rows, side > 0)
}

/** Mirror and headlamp-level switches under the driver's vent. PHOTO, scaled from a 24 mm mirror button (EST). Local axes: x across, y up, z out. */
function switches() {
  const plate = merge([rbox(0.066, 0.043, 0.008, 0.0035).translate(0, 0, -0.002)])
  // the first is a dark backing, so no light shows round the plate
  const frame = merge([rbox(0.076, 0.052, 0.002, 0.0005).translate(0, 0, -0.011), rbox(0.021, 0.0355, 0.002, 0.0009).translate(-0.0205, 0.0005, 0.0024), rbox(0.0335, 0.038, 0.002, 0.0009).translate(0.0115, 0.0005, 0.0024), rbox(0.02, 0.0105, 0.002, 0.0009).translate(0.0168, 0.0112, 0.0032)])
  const pad = (w: number, h: number, dish: number) => { const g = rbox(w, h, 0.006, 0.0025, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) > 0.002) { const r = Math.max(Math.abs(p.getX(i)) / (w / 2), Math.abs(p.getY(i)) / (h / 2)); p.setZ(i, p.getZ(i) - dish * ss(0.85, 0.5, r)) } g.computeVertexNormals(); return g }
  const keys = merge([pad(0.0235, 0.0205, 0.001).translate(0.0115, -0.0068, 0.0055), rbox(0.0072, 0.0102, 0.004, 0.0015).translate(0.0012, 0.0112, 0.0045), rbox(0.0135, 0.0058, 0.003, 0.0012).translate(0.0168, 0.0128, 0.0036), rbox(0.005, 0.0064, 0.005, 0.0013).translate(0.0158, 0.0128, 0.0056)])
  const wheel: THREE.BufferGeometry[] = [cyl(0.0095, 0.0085, 40).rotateZ(Math.PI / 2).translate(-0.0175, -0.0065, -0.0032), rbox(0.004, 0.0115, 0.004, 0.0012).translate(-0.0247, -0.0065, 0.004)]
  for (let i = -8; i <= 8; i++) wheel.push(new THREE.BoxGeometry(0.0044, 0.0005, 0.0008).translate(0, 0, 0.0096).rotateX(i * 0.13).translate(-0.0154, -0.0065, -0.0032))
  // the decal is cut up so each marking lies on its own surface: x range, y range, height
  const marks = merge(([[-33, 33, 5.5, 21.5, 4], [-33, -23.5, -21.5, 5.5, 6.2], [-23.5, -17.8, -21.5, 5.5, 6.5], [0, 23.3, -17, 3.2, 7.8]] as number[][]).map(([a, b, l, h, z]) => { const m = new THREE.PlaneGeometry((b - a) / 1000, (h - l) / 1000).translate((a + b) / 2000, (l + h) / 2000, z / 1000), p = m.attributes.position, uv = m.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, p.getX(i) / 0.066 + 0.5, p.getY(i) / 0.043 + 0.5); return m }))
  // PHOTO: 71 by 51 mm, measured against the vent above it
  return { plate: plate.scale(1.06, 1.19, 1), frame: frame.scale(1.06, 1.19, 1), keys: keys.scale(1.06, 1.19, 1), wheel: merge(wheel).scale(1.06, 1.19, 1), marks: marks.scale(1.06, 1.19, 1) }
}
/** White markings for the switches, as one decal the size of the plate. PHOTO */
export function switchDecal() {
  const c = document.createElement('canvas'); c.width = 792; c.height = 516; const g = c.getContext('2d')!, X = (mm: number) => (mm + 33) * 12, Y = (mm: number) => (21.5 - mm) * 12
  g.strokeStyle = g.fillStyle = '#e8e8e8'; g.lineWidth = 4.5; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'
  // headlamp with sloping beams and an arrow each way
  g.beginPath(); g.moveTo(X(-19.2), Y(12.2)); g.quadraticCurveTo(X(-14.4), Y(12), X(-14.4), Y(9.9)); g.quadraticCurveTo(X(-14.4), Y(7.8), X(-19.2), Y(7.6)); g.quadraticCurveTo(X(-18.2), Y(9.9), X(-19.2), Y(12.2)); g.stroke()
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(X(-20.4), Y(12 - i)); g.lineTo(X(-23.6), Y(11.2 - i)); g.stroke() }
  for (const s of [1, -1]) { const y = 9.6 + s * 4; g.beginPath(); g.moveTo(X(-22.6), Y(y - s)); g.lineTo(X(-22), Y(y + s * 0.6)); g.moveTo(X(-23), Y(y - s * 0.1)); g.lineTo(X(-22), Y(y + s * 0.7)); g.lineTo(X(-21.1), Y(y - s * 0.2)); g.stroke() }
  g.fillRect(X(-25.3), Y(-6.1), 16, 7); g.font = '600 27px Arial'; [2, 1, 0].forEach((n, i) => g.fillText(String(n), X(-20.3), Y(-2.6 - i * 3.2)))
  // folding mirror, left and right marks, joystick label
  g.beginPath(); g.moveTo(X(-0.6), Y(14.5)); g.lineTo(X(-0.6), Y(8.5)); g.lineTo(X(0.6), Y(8.5)); g.lineTo(X(0.6), Y(11)); g.lineTo(X(3.6), Y(10.8)); g.lineTo(X(3.6), Y(12.2)); g.closePath(); g.fill()
  g.beginPath(); g.arc(X(1.8), Y(10.2), 18, 0.3, 1.9); g.stroke()
  g.font = '700 32px Arial'; g.fillText('L', X(8.8), Y(8)); g.fillText('R', X(24.6), Y(8)); g.beginPath(); g.arc(X(16.8), Y(8), 5, 0, 7); g.fill()
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(10.5), Y(7.7)); g.quadraticCurveTo(X(16.8), Y(9.4), X(23), Y(7.7)); g.stroke(); g.font = '600 38px Arial'; g.fillText('MIRROR', X(11.5), Y(-6.8))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
}
/**
 * The rest of the driver's pod round the plate: a rounded band between the grey sheet and the plate, from the seam down to the pod's foot, and the strip outside the plate,
 * which slopes in to it. PHOTO: the same close view, and the driver's door.
 */
function podFoot() {
  const roll = (d: number, q: number) => (d < q ? q - Math.sqrt(Math.max(0, q * q - (q - Math.max(0, d)) ** 2)) : 0), foot = 0.779
  const band: V3[][] = [], strip: V3[][] = [], ys = [0, 0.0006, 0.002, 0.004, 0.007, 0.012].map(d => foot + d).concat(Array.from({ length: 22 }, (_, i) => lerp(foot + 0.02, SEAM_Y, i / 21)))
  const put = (rows: V3[][], y: number, a: number, b: number, n: number, x: (z: number) => number, back: [number, number]) => { const r: V3[] = [[x(a) + back[0], y, a]]; for (let j = 0; j <= n; j++) { const z = lerp(a, b, (1 - Math.cos((j / n) * PI)) / 2); r.push([x(z), y, z]) } r.push([x(b) + back[1], y, b]); rows.push(r) }
  const PI = Math.PI, each = (heights: number[], f: (y: number, sink: number) => void) => { f(foot, 0.05); heights.forEach(y => f(y, 0)) }
  // the band's outer bottom corner is rounded over 12 mm
  const corner = (z: number, y: number, b: number) => 0.012 - Math.hypot(Math.max(0, z - b + 0.012), Math.max(0, foot + 0.012 - y))
  each(ys, (y, sink) => { const a = at(RIGHT, y) + 0.0012, b = PLATE.z0 - 0.0014; put(band, y, a, b, 12, z => faceX(y, z) - 0.0012 - 0.0022 * Math.sin((PI * (z - a)) / (b - a)) + roll(z - a, 0.002) + roll(Math.min(b - z, y - foot, corner(z, y, b)), 0.006) + sink, [0.02, 0.02]) })
  each([...ys.filter(y => y < PLATE.y1), PLATE.y1 + 0.0008], (y, sink) => { const a = PLATE.z1 + 0.0004, b = endZ(y) - 0.001; put(strip, y, a, b, 12, z => faceX(y, z) - 0.0012 + 0.0042 * ss(a + 0.007, a, z) * ss(PLATE.y1 + 0.004, PLATE.y1 - 0.003, y) + roll(b - z, 0.012) + roll(y - foot, 0.007) + sink, [0.02, 0.02]) })
  return merge([grid(band, true), grid(strip, true)])
}
/** The joint round the radio's faceplate: across under the vents from the panel's edge, then down the right side. PHOTO: a fine tonal line. */
const joint = () => tube(([[-0.15, 0.968], [-0.1, 0.9685], [0, 0.9685], [0.09, 0.968], [0.108, 0.9645], [0.118, 0.956], [0.1235, 0.94], [0.1255, 0.915], [0.1245, 0.88], [0.122, 0.85], [0.117, 0.825], [0.111, 0.812]] as P2[]).map(([z, y]) => point(z, y, -0.0006)), 0.0007, 140, 6)
/**
 * The three tubes the heater knobs stand on, as one lobed skin in the panel's own grey, running on down under the dash. DRAWING (European Jazz manual, centre panel removal) and
 * PHOTO (from the passenger's door): the tubes belong to the centre panel, and a cover of the same shape, 77290-SAA-000, closes them below. EST: how fast they widen and how far they reach.
 */
const TUBE = { back: [Math.cos(ANCHORS.knobs.tilt), -Math.sin(ANCHORS.knobs.tilt)] as P2, pitch: 0.0695 }
function tubes(depths: number[], grow = 0): V3[][] {
  const { at: [ax, ay, az] } = ANCHORS.knobs, [bx, by] = TUBE.back, n = 34
  return depths.map(d => {
    const R = lerp(0.0366, 0.0425, ss(0, 0.13, d)) + grow, U = TUBE.pitch + R, half = (up: boolean) => Array.from({ length: n + 1 }, (_, i) => {
      const u = -U * Math.cos((i / n) * Math.PI), h = [-1, 0, 1].reduce((a, k) => Math.max(a, Math.sqrt(Math.max(0, R * R - (u - k * TUBE.pitch) ** 2))), 0), fill = Math.abs(u) < TUBE.pitch ? (up ? 0.026 : 0.0225) : 0
      return [u, (h ** 8 + fill ** 8) ** 0.125 * (up ? 1 : -1)] as P2
    })
    return [...half(false), ...half(true).reverse().slice(1)].map(([u, v]) => [ax + bx * d - by * v, ay + by * d + bx * v, az + u] as V3)
  })
}
const knobBase = () => { const r = tubes([0.004, 0.02, 0.04, 0.06, 0.08, 0.1, 0.12, 0.138]), end = r[r.length - 1], c = end.reduce((a, p) => [a[0] + p[0] / end.length, a[1] + p[1] / end.length, 0.001] as V3, [0, 0, 0] as V3); return merge([grid(r), grid([end, end.map(p => [c[0], c[1], p[2]] as V3)])]) }
/** Where the lower cover meets the tubes. PHOTO: a fine line across them */
const coverLine = () => tube(tubes([0.066], 0.0001)[0].filter((_, i) => i <= 34), 0.0005, 48, 3)
/**
 * The dark tunnel round the dials: one skin from inside the hood's edge to the edge of the dial plate, carried on down behind the grey panel's rim beside the outer dials,
 * so that nothing behind it shows. PHOTO for the look (a smooth black tunnel); its curve is EST.
 */
function tunnel() {
  const { at: [ax, ay, az], tilt } = ANCHORS.cluster, sn = Math.sin(tilt), cs = Math.cos(tilt), shape = new THREE.Shape(); plateOutline(shape)
  const line = shape.getPoints(60), n = line.length - 1, c = [0, -0.03]
  // where a ray from the plate's middle leaves its outline
  const exit = (a: number): P2 => { const dx = Math.cos(a), dy = Math.sin(a); for (let i = 0; i < n; i++) { const p = line[i], q = line[i + 1], ex = q.x - p.x, ey = q.y - p.y, D = dx * ey - dy * ex; if (Math.abs(D) < 1e-12) continue; const wx = p.x - c[0], wy = p.y - c[1], t = (wx * ey - wy * ex) / D, u = (wx * dy - wy * dx) / D; if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) return [c[0] + dx * t, c[1] + dy * t] } return [0, 0.076] }
  const S = Array.from({ length: 13 }, (_, i) => lerp(0.93, 0.978, i / 12)), beside = (k: 0 | 1) => S.map((s): V3 => { const w = opening(s)[k] + 0.005; return point(DRIVER_Z + (k ? w : -w), s, 0.007) })
  const hood = hoodLip().filter(q => q.y > 0.99).map((q): V3 => { const a = Math.atan2((q.y - 0.97) * 1.5, q.x - HOOD_Z); return [q.z + 0.012, q.y - 0.0115 * Math.max(0.1, Math.sin(a)), q.x - 0.0115 * Math.cos(a)] })
  const start = [...beside(0), ...hood, ...beside(1).reverse()], end = start.map(([, y, z]) => { const [u, v] = exit(Math.atan2((y - ay) / cs - c[1], z - az - c[0])), k = 1 - 0.0025 / Math.hypot(u - c[0], v - c[1]), U = c[0] + (u - c[0]) * k, V = c[1] + (v - c[1]) * k; return [ax + V * sn + 0.002 * cs, ay + V * cs - 0.002 * sn, az + U] as V3 })
  const steps = Array.from({ length: 7 }, (_, i) => i / 6), g = grid(steps.map(t => start.map((p, i): V3 => { const q = end[i], b = 0.004 * Math.sin(Math.PI * t); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t) + b * 0.5, lerp(p[2], q[2], t) + b * Math.sign(p[2] - DRIVER_Z) * 0.5] })), true)
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(0.14), 3)); return g
}
/** Dark panel let into the grey to the right of the steering column. PHOTO: its outline, from the driver's door; it is taken as flush. */
function inset() {
  const z0 = 0.392, C: P2 = [0.4, 0.8175], rows: V3[][] = [], N = 20, M = 16, w = 0.113, h = 0.053
  for (let i = 0; i <= N; i++) { const t = -1 + (2 * i) / N, y = C[1] + h * Math.sin((t * Math.PI) / 2), z1 = C[0] + w * Math.pow(Math.max(0, 1 - Math.abs(Math.sin((t * Math.PI) / 2)) ** 2.4), 1 / 2.4) + 0.0001; rows.push(Array.from({ length: M + 1 }, (_, j) => { const z = lerp(z0, Math.max(z0 + 0.001, z1), Math.min(1, j / (M - 1))); return point(z, y, j === M ? 0.003 : -0.0016) })) }
  return grid(rows)
}
export const buildSurround = () => ({ tunnel: tunnel(), inset: shade(inset()), joint: merge([joint(), coverLine()]), knobBase: shade(knobBase(), 1, 1), sheet: shade(merge([half(-1), half(1)]), 1), housings: shade(merge([housing(-1), housing(1), podFoot()])), switches: switches() })

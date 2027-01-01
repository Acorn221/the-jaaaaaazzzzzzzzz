/**
 * What holds the headlamp, and the edge of its housing beside the bonnet.
 * DRAWING = Honda workshop manual, "Headlight Replacement" (SAA2E00J32133100000KBAD02): three bolts and one screw, the corner upper beam and its own bolt.
 * PHOTO   = redriven r54 and kolesa m_10 (both facelift), Wikimedia "Honda Jazz 1-2 i-DSI -1": glossy side of the lens, clear rim with small clips, black flange, ribbed arm to the bolt.
 * PARTS   = UK list 85384: bolt-washer 6x16 (3), special tapping screw 5x18, its grommet, adjuster unit, adjuster guide.
 * Widths and places are JUDGED from these. Heights keep clear of the shut bonnet, whose underside hangs 28 to 32 mm under the skin here.
 */
import * as THREE from 'three'
import { FIELDS, topY } from '../../../geo/body'
import { loft, merge } from '../geom'

type V3 = [number, number, number]
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d)
const cyl = (r: number, h: number, n = 16, r2 = r) => new THREE.CylinderGeometry(r2, r, h, n)

/** Half width of the bonnet at x, beside the lamp. */
function edgeZ(x: number) { let lo = 0.4, hi = 0.7; for (let i = 0; i < 14; i++) { const z = (lo + hi) / 2; FIELDS.bonnet(x, topY(x, z), z) < 0 ? (lo = z) : (hi = z) } return lo }
const X0 = 1.436, X1 = 1.784
const EDGE = () => { const n = 34, e = Array.from({ length: n + 1 }, (_, i) => { const x = lerp(X0, X1, i / n); return [x, edgeZ(x)] as const }); return e.map(([x, z], i) => { const a = e[Math.max(0, i - 2)], b = e[Math.min(n, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x, z, ix: (b[1] - a[1]) / l, iz: -(b[0] - a[0]) / l } }) }

/** Fixings of the right-hand lamp: place of the head's seat and the way it comes out. The left ones are mirrored. */
export const LAMP_FIXINGS = {
  arm: { at: [1.615, 0.7695, 0.4965] as V3, out: [0, 1, 0] as V3 },
  rear: { at: [1.402, 0.8585, 0.61] as V3, out: [0, 1, 0] as V3 },
  under: { at: [1.802, 0.6055, 0.478] as V3, out: [0, -1, 0] as V3 },
  side: { at: [1.64, 0.638, 0.7125] as V3, out: [0, 0, 1] as V3 },
  beam: { at: [1.7943, 0.594, 0.405] as V3, out: [1, 0, 0] as V3 },
}
/** Bolt with its washer, seated at the origin and coming out along +y. 6 mm thread, 10 mm across the flats. */
const bolt = () => merge([cyl(0.0078, 0.0014, 12).translate(0, 0.0007, 0), cyl(0.0057, 0.0046, 6).translate(0, 0.0037, 0)])
/** Tapping screw: round head with a cross slot. */
const screw = () => merge([cyl(0.0062, 0.0012, 12).translate(0, 0.0006, 0), cyl(0.0046, 0.0026, 12, 0.0036).translate(0, 0.0025, 0)])
const seat = (g: THREE.BufferGeometry, f: { at: V3; out: V3 }) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...f.out))).translate(...f.at)

/** Aim adjusters: they set where the beam points and hold nothing. ESTIMATED places. */
export const ADJUSTER = { motor: [1.515, 0.668, 0.545] as V3, guide: [1.585, 0.783, 0.5275] as V3 }
export function mounts() {
  const E = EDGE(), at = (e: (typeof E)[number], d: number, h: number): V3 => { const x = e.x + e.ix * d, z = e.z + e.iz * d; return [x, topY(x, z) - h, z] }
  const band = (from: number, to: number, pts: [number, number][]) => loft(E.slice(from, to + 1).map(e => pts.map(([d, h]) => at(e, d, h))), false), N = E.length - 1
  const F = LAMP_FIXINGS, near = (x: number, z: number) => E.reduce((b, e, i) => (Math.hypot(e.x - x, e.z - z) < Math.hypot(E[b].x - x, E[b].z - z) ? i : b), 0)
  // the lens turns down over the housing: glossy, with the black plastic showing through it, then its clear rim standing in the housing's channel
  const side = band(0, N, [[0.0005, 0.006], [0.003, 0.012], [0.0065, 0.024], [0.009, 0.0325]])
  const rim = band(0, N, [[0.009, 0.0345], [0.0092, 0.0318], [0.0112, 0.0316], [0.0114, 0.0345]])
  // ahead of x 1.715 it stays outside the front panel's corner and has no turned-down edge; it stops short of the tip
  // the bonnet's underside hangs deeper towards the front, and the flange with it
  const drop = (x: number) => 0.0075 * clamp((x - 1.53) / 0.15)
  const F1 = E.filter(e => e.x < 1.768).length - 1, flange = loft(E.slice(0, F1 + 1).map(e => (([[0.0085, 0.035], [0.0115, 0.0375], [0.014, 0.0375], [0.0155, 0.0345], [0.0172, 0.0345], [0.018, 0.0365], [0.0235, 0.0372], [0.0242, 0.039], [0.0242, 0.053]]) as [number, number][]).map(([d, h]) => at(e, Math.min(d, (e.z - 0.4465) / Math.abs(e.iz)), (e.x > 1.715 ? Math.min(h, 0.039) : h) + (d > 0.012 ? drop(e.x) : 0)))), false)
  // seven clips over the rim (PHOTO m_10: about every 50 mm)
  const clips = Array.from({ length: 7 }, (_, k) => { const e = E[Math.round(lerp(4, N - 4, k / 6))], p = at(e, 0.0128, 0.0338 + 0.6 * drop(e.x)); return box(0.012, 0.0036, 0.007).rotateY(Math.atan2(e.ix, e.iz)).translate(...p) })
  // the ribbed arm that reaches over the gap to the bolt on the lamp rail
  const A = F.arm.at, i = near(A[0], A[2]), e = E[i], root = at(e, 0.017, 0.037 + drop(e.x)), long = Math.hypot(root[0] - A[0], root[2] - A[2])
  const arm = (w: number, y: number, t: number) => loft(Array.from({ length: 8 }, (_, k) => { const u = k / 7, s = u * (long + 0.011), end = clamp((s - long) / 0.011), half = (w * lerp(1.25, 1, clamp(u * 2))) * Math.sqrt(Math.max(0.0004, 1 - end * end)), h = lerp(root[1], A[1], clamp(u * 1.25)) + y
    const c = new THREE.Vector3(root[0] + (A[0] - root[0]) * (s / long), h, root[2] + (A[2] - root[2]) * (s / long)), q = new THREE.Vector3(-(A[2] - root[2]) / long, 0, (A[0] - root[0]) / long)
    return [[-half, 0], [half, 0], [half, -t], [-half, -t]].map(([a, b]): V3 => [c.x + q.x * a, c.y + b, c.z + q.z * a]) }))
  const ribs = [-0.0085, -0.0028, 0.0028, 0.0085].map(o => { const q = [-(A[2] - root[2]) / long, (A[0] - root[0]) / long]; return loft(Array.from({ length: 5 }, (_, k) => { const u = (k / 4) * 0.66, h = lerp(root[1], A[1], clamp(u * 1.25)), x = root[0] + (A[0] - root[0]) * u + q[0] * o, z = root[2] + (A[2] - root[2]) * u + q[1] * o, up = 0.0024 * Math.min(1, (4 - k) / 1); return [[-0.0009, -0.001], [-0.0009, up], [0.0009, up], [0.0009, -0.001]].map(([a, b]): V3 => [x + q[0] * a, h + b, z + q[1] * a]) })) })
  // tab at the rear top corner
  const R = F.rear.at, rear = merge([box(0.05, 0.003, 0.024).translate(R[0] + 0.012, R[1] - 0.0015, R[2]), box(0.022, 0.014, 0.0025).translate(R[0] + 0.024, R[1] - 0.009, R[2] + 0.011), box(0.022, 0.014, 0.0025).translate(R[0] + 0.024, R[1] - 0.009, R[2] - 0.011)])
  // the two lower tabs, from the housing down to the beam
  const C = F.under.at, S = F.side.at, lower = merge([box(0.022, 0.003, 0.024).translate(C[0], C[1] + 0.0035, C[2]), box(0.0025, 0.018, 0.02).translate(C[0] - 0.012, C[1] + 0.011, C[2]), box(0.024, 0.026, 0.003).translate(S[0], S[1] + 0.001, S[2] - 0.0035)])
  // corner upper beam: a pressed channel 36 mm or more behind the bumper's skin, from the radiator frame to the lamp's lower outer corner. PHOTO (ameblo m_08, bumper off) and DRAWING for its place
  const curve = new THREE.CatmullRomCurve3(([[1.807, 0.601, 0.411], [1.808, 0.603, 0.44], [1.803, 0.606, 0.48], [1.802, 0.611, 0.55], [1.766, 0.616, 0.603], [1.734, 0.621, 0.641], [1.688, 0.629, 0.678], [1.655, 0.6355, 0.6995]] as V3[]).map(q => new THREE.Vector3(...q)), false, 'centripetal')
  const beam = loft(Array.from({ length: 25 }, (_, k) => { const c = curve.getPointAt(k / 24), t = curve.getTangentAt(k / 24), l = Math.hypot(t.x, t.z), nx = t.z / l, nz = -t.x / l; return ([[0.013, -0.016], [0.013, -0.002], [0.011, 0], [-0.013, 0], [-0.015, -0.002], [-0.015, -0.014]] as const).map(([d, h]): V3 => [c.x + nx * d, c.y + h, c.z + nz * d]) }), false)
  const I = F.beam.at, ears = merge([box(0.003, 0.026, 0.014).translate(I[0] - 0.0015, I[1], I[2]), box(0.034, 0.022, 0.002).translate(S[0] + 0.004, S[1], S[2] - 0.001)])
  // DRAWING gives no view of the adjusters; PARTS name one height motor, one guide and a special screw for each lamp. Shapes and places are ESTIMATED: motor low behind the bowl, guide beside the flange, where a screwdriver reaches it from above
  const J = ADJUSTER.motor, G = ADJUSTER.guide, motor = merge([cyl(0.021, 0.03, 24).rotateZ(Math.PI / 2).translate(...J), box(0.026, 0.024, 0.03).translate(J[0] - 0.006, J[1] - 0.022, J[2]), cyl(0.006, 0.03, 12).rotateZ(Math.PI / 2).translate(J[0] + 0.024, J[1], J[2])])
  const guide = merge([new THREE.CylinderGeometry(0.006, 0.005, 0.03, 16, 1, true).translate(G[0], G[1] - 0.015, G[2]), new THREE.TorusGeometry(0.0055, 0.001, 6, 18).rotateX(Math.PI / 2).translate(...G)]), gear = merge([cyl(0.0042, 0.022, 12).translate(G[0], G[1] - 0.018, G[2]), box(0.0014, 0.0012, 0.0062).translate(G[0], G[1] - 0.0068, G[2]), box(0.0062, 0.0012, 0.0014).translate(G[0], G[1] - 0.0068, G[2])])
  return {
    lensSide: side, lensRim: rim,
    frame: merge([flange, ...clips, arm(0.0125, 0, 0.0035), ...ribs, rear, lower, guide]), motor, gear,
    beam: merge([beam, ears]),
    bolts: merge([seat(bolt(), F.arm), seat(bolt(), F.rear), seat(bolt(), F.under), seat(bolt(), F.beam), seat(screw(), F.side)]),
  }
}

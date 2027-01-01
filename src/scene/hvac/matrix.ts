/**
 * Heater matrix with its two water pipes. Metres, car axes.
 * MEASURED: Nissens' drawing of matrix 707287, three views to scale, read at 2.514 px per mm: finned core 138 x 179.5 x 26, tanks 35 deep, 180 over both,
 * pipes 17 with a bead of 18.4 near the end. That is the matrix of the left-hand-drive car (79110-SAA-G02). This car's is 79110-SAA-J01, so it is drawn
 * as the mirror image, as Honda's manual says of the whole heater.
 * HOW IT LIES: Honda's manual slides it into the driver's side of the casing with the pipe stubs outwards, and its engine bay drawing has the outlet
 * upper and nearer the driver and the inlet lower and nearer the middle. Only one way round fits both.
 * EST: where the whole matrix sits (CORE), to about 25 mm.
 */
import * as THREE from 'three'
import { done, type V3 } from './shapes'
import { bar, box, lathe, rbox } from '../../geo/mech'
type G = THREE.BufferGeometry

/** The pipes run on through the bulkhead to the hoses (hoses.ts). Set false to stop them at the pad on the cabin side. */
export const THROUGH = true
/** Where the inlet stops when the pipes do not run through */
const INLET_END = 1.046
/** A pipe's corners up to the bulkhead */
export const upTo = (p: V3[], WALL = 1.097): V3[] => { if (THROUGH) return p; const i = p.findIndex(q => q[0] > WALL); if (i < 1) return p; const a = p[i - 1], b = p[i], t = (WALL - a[0]) / (b[0] - a[0]); return [...p.slice(0, i), a.map((v, k) => v + (b[k] - v) * t) as V3] }
/** Middle of the core fore and aft and in height, and its end nearest the driver. */
export const CORE = { x: 0.862, y: 0.655, z: 0.055, w: 0.138, l: 0.1795, d: 0.026, tank: 0.035, over: 0.18, cap: 0.19 }
/** Drawing (across the tanks, out of the stub end, forward) in mm to car axes. Right-hand drive: "across" points down, "out" towards the driver. */
export const at = (a: number, h: number, f: number): V3 => [CORE.x + f / 1000, CORE.y - a / 1000, CORE.z + h / 1000]
const R = 0.0085
/** Bends of each pipe, read off the three views: outlet (upper), inlet (lower). */
const OUT: V3[] = [at(-80, 4, 0), at(-80, 33, 0), at(-60, 33, 151), at(-75, 33, 194), at(-55, 40, 286)]
const IN: V3[] = [at(80, 4, 0), at(80, 33, 0), at(2.4, 31, 67), at(35.5, 26, 211), at(35.5, -34, 212), at(22, -78, 221), at(53, -89, 308)]
/** Where the hoses push on, and the way each pipe points there. */
export const STUBS = { outlet: { at: OUT[4], from: OUT[3] }, inlet: { at: IN[6], from: IN[5] } }

/** Pipe through the given corners, each bend turned on a radius. */
export function bent(p: V3[], r: number, bend: number, rad = 16): G {
  const P = p.map(q => new THREE.Vector3(...q)), path = new THREE.CurvePath<THREE.Vector3>(); let from = P[0]
  for (let i = 1; i < P.length - 1; i++) {
    const a = P[i - 1].clone().sub(P[i]), b = P[i + 1].clone().sub(P[i]), la = a.length(), lb = b.length(), half = a.angleTo(b) / 2
    const d = Math.min(bend / Math.tan(half), la * 0.45, lb * 0.45), s = P[i].clone().addScaledVector(a, d / la), e = P[i].clone().addScaledVector(b, d / lb)
    if (from.distanceTo(s) > 1e-5) path.add(new THREE.LineCurve3(from, s))
    path.add(new THREE.QuadraticBezierCurve3(s, P[i], e)); from = e
  }
  path.add(new THREE.LineCurve3(from, P[P.length - 1]))
  // one ring at each end of a straight run, six round a bend
  const g: number[] = [], n: number[] = [], ix: number[] = [], c = new THREE.Vector3(), t = new THREE.Vector3(), t0 = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(), q = new THREE.Quaternion(); let k = 0
  path.curves.forEach((s, i) => { const m = s instanceof THREE.LineCurve3 ? 1 : 6; for (let j = i ? 1 : 0; j <= m; j++) {
    s.getPoint(j / m, c); s.getTangent(j / m, t).normalize()
    if (!k) { u.set(0, 0, 1); if (Math.abs(t.z) > 0.9) u.set(0, 1, 0); u.addScaledVector(t, -u.dot(t)).normalize() } else u.applyQuaternion(q.setFromUnitVectors(t0, t)).addScaledVector(t, -u.dot(t)).normalize()
    t0.copy(t); v.crossVectors(t, u)
    for (let w = 0; w < rad; w++) { const A = (w / rad) * 2 * Math.PI, C = Math.cos(A), S = Math.sin(A), N = [u.x * C + v.x * S, u.y * C + v.y * S, u.z * C + v.z * S]; n.push(...N); g.push(c.x + N[0] * r, c.y + N[1] * r, c.z + N[2] * r) }
    if (k) for (let w = 0; w < rad; w++) { const a = (k - 1) * rad + w, b = (k - 1) * rad + ((w + 1) % rad); ix.push(a, b, a + rad, b, b + rad, a + rad) }
    k++
  } })
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(g, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setIndex(ix); return o
}
/** Ring round a pipe near its end, square to the pipe. `back` is how far from the end. */
export function ring(end: V3, from: V3, back: number, len: number, r: number, inner = 0): G {
  const e = new THREE.Vector3(...end), d = e.clone().sub(new THREE.Vector3(...from)).normalize(), g = lathe([[inner || r - 0.002, 0], [r - 0.0006, 0], [r, len * 0.25], [r, len * 0.75], [r - 0.0006, len], [inner || r - 0.002, len], [inner || r - 0.002, 0]], 'y', [0, 0, 0], 24)
  return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(...e.addScaledVector(d, -back).toArray())
}
/** Fin block with texture coordinates in metres: u along the tubes, v across them, so the fins can be a picture. */
export function finBlock(sx: number, sy: number, sz: number, c: V3, along: 'y' | 'z'): G {
  const g = box(sx, sy, sz, c), p = g.attributes.position, uv = g.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) along === 'y' ? uv.setXY(i, p.getY(i), p.getZ(i)) : uv.setXY(i, p.getZ(i), p.getY(i))
  return g
}
export function buildMatrix() {
  const { x, y, z, w, l, d, tank, over, cap } = CORE, zc = z - cap / 2, g: G[] = [], p: G[] = []
  // tubes run between the two tanks, so up and down in the car
  const fins = finBlock(d - 0.003, w + 0.004, l, [x, y, zc], 'y')
  for (let i = 0; i < 29; i++) g.push(box(d, w + 0.004, 0.0016, [x, y, zc + (i - 14) * 0.0061]))
  for (const s of [1, -1]) {
    const yc = y + s * (over / 2 - 0.0097)
    // the tank is pinched twice along its length, as drawn and as in the photos
    g.push(rbox(tank, 0.0194, 0.0424, 0.004, [x, yc, z - 0.0215]), rbox(tank, 0.0194, 0.0954, 0.004, [x, yc, z - 0.094]), rbox(tank, 0.0194, 0.0444, 0.004, [x, yc, z - 0.1675]), box(tank - 0.0024, 0.0172, 0.18, [x, yc - s * 0.0006, zc]))
    // side plates
    g.push(box(d + 0.002, w + 0.006, 0.0014, [x, y, s > 0 ? z - 0.0022 : z - cap + 0.0022]))
    // stub and its brazed collar
    g.push(lathe([[0.0001, 0], [0.0065, 0], [0.0065, 0.004], [0.0118, 0.0065], [0.0128, 0.009], [0.0128, 0.0125], [0.0115, 0.0135], [0.0135, 0.0145], [0.0135, 0.0185], [0.0095, 0.0195], [0.0001, 0.0195]], 'y', [0, 0, 0], 24).rotateX(Math.PI / 2).translate(x, y + s * 0.08, z - 0.001))
  }
  for (const q of [OUT, IN]) if (!THROUGH) p.push(bent(upTo(q, q === IN ? INLET_END : undefined), R, 0.017)); else { const e = q[q.length - 1], f = q[q.length - 2]; p.push(bent(q, R, 0.017), ring(e, f, 0.0035, 0.0035, 0.0092), ring(e, f, 0.0305, 0.0035, 0.00925), bar(e, new THREE.Vector3(...e).lerp(new THREE.Vector3(...f), 0.02).toArray() as V3, 0.0068, 0.0068, 16)) }
  return { fins, metal: done(g), pipes: done(p) }
}

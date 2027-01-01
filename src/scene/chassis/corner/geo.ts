/**
 * Shapes for the four corners, built for the right side. MANUAL = printed in the workshop manual, DRAWING = proportioned from its
 * exploded views (knuckle page 36401, damper 19101, lower arm 37701, bar 56851, link 56861, caliper 14711, rear beam 13601,
 * rear hub 32511, rear damper 19102, rear spring 56301), EST = judged. The rear disc brake is not in the manual, so its shape is EST.
 */
import * as THREE from 'three'
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CAR } from '../../../data/spec'
import { bevelled, cyl, floorAt, merge, rbox, tube, type V3 } from '../geo'
import { HOSE_OUT, UNION } from './hose'
import { away, curve, pressing, ring, smooth, type P2 } from './press'
import { RAIL } from '../../frame/rail'
import { cut, refine, toGeometry } from '../../../geo/body'
import { RIM } from '../wheel/geo'
import { ARM, ARM_REAR, BALL, BAR, CUSHION, DAMPER_LOW, DAMPER_TOP, LINK_L, LINK_LOW, LINK_TOP, PIVOT, RACK, ROD, RW, SPRING, SPRING_LOW, STRUT_L, TIE, W } from './kin'
import { SHEATH, SHEATH_END } from '../cable'

type G = THREE.BufferGeometry
/** Shade a cast or pressed shape smoothly, keeping only edges sharper than about 40 degrees. */
const soft = (g: G, angle = 0.7) => toCreasedNormals(g.index ? g.toNonIndexed() : g, angle)
const PI = Math.PI, sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const len = (a: V3, b: V3) => Math.hypot(...sub(a, b))
const mv = (g: G, [x, y, z]: V3) => g.translate(x, y, z)
/** Lathe around y; points are [radius, y] in either direction, the outside is worked out here. */
const lathe = (p: [number, number][], seg = 32, from = 0, arc = 2 * PI) => {
  const loop: [number, number][] = [...p, [0, p[p.length - 1][1]], [0, p[0][1]]]
  const area = loop.reduce((a, q, i) => { const n = loop[(i + 1) % loop.length]; return a + q[0] * n[1] - n[0] * q[1] }, 0)
  return new THREE.LatheGeometry((area < 0 ? [...p].reverse() : p).map(q => new THREE.Vector2(...q)), seg, from, arc)
}
/** The same around z; points are [radius, z]. */
const latheZ = (p: [number, number][], seg = 48) => lathe(p, seg).rotateX(PI / 2)
/** Mirror in z and keep the faces the right way out. */
const mirror = (g: G) => { const n = g.index ? g.toNonIndexed() : g; n.scale(1, 1, -1); for (const a of Object.values(n.attributes) as THREE.BufferAttribute[]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const t = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, t) } return n }
/** Turn a shape made along +y to point along an axis. */
const aim = (g: G, d: V3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize()))
/** Flanged bolt head on y = 0 with its shank below; r is the thread radius. */
const bolt = (r: number, shank = 0, thread = 0) => merge([cyl(r * 1.75, r * 0.35, 20, r * 1.9).translate(0, r * 0.17, 0), cyl(r * 1.2, r * 1.3, 6).translate(0, r * 0.95, 0), ...(shank ? [cyl(r * 0.95, shank, 14).translate(0, -shank / 2, 0)] : []), ...(thread ? [cyl(r, thread, 14).translate(0, r * 1.6 + thread / 2, 0)] : [])])
const place = (g: G, at: V3, d: V3 = [0, 1, 0]) => mv(aim(g, d), at)
/** Bellows along +y from y = 0 to h. */
const bellows = (r0: number, r1: number, h: number, folds: number, depth = 0.003, seg = 24) => { const p: [number, number][] = [[r0 * 0.6, 0]]; for (let i = 0; i <= folds * 2; i++) { const t = i / (folds * 2); p.push([r0 + (r1 - r0) * t + (i % 2 ? depth : 0), t * h]) } p.push([r1 * 0.6, h]); return lathe(p, seg) }
/** Rubber bush with a steel sleeve inside, along y, centred. */
const bush = (ro: number, ri: number, h: number) => ({ rubber: lathe([[ri + 0.004, -h / 2 + 0.002], [ro - 0.003, -h / 2 + 0.002], [ro - 0.003, h / 2 - 0.002], [ri + 0.004, h / 2 - 0.002]], 28), steel: merge([lathe([[ro - 0.003, -h / 2], [ro, -h / 2], [ro, h / 2], [ro - 0.003, h / 2], [ro - 0.003, -h / 2]], 32), lathe([[ri, -h / 2 - 0.004], [ri + 0.004, -h / 2 - 0.004], [ri + 0.004, h / 2 + 0.004], [ri, h / 2 + 0.004], [ri, -h / 2 - 0.004]], 24)]) })
/** Coil with closed, flattened ends, standing on y = 0. The pitch opens up towards the middle. */
function spring(r: number, wire: number, turns: number, h: number, bulge = 0, sides = 9, tail = 1) {
  const n = Math.round(turns * 30), p: THREE.Vector3[] = []
  const f = (t: number) => { const a = turns * t, e = 0.75; const g = (x: number) => (x < e ? (x * x) / (2 * e) : x - e / 2); return a < turns / 2 ? g(a) : 2 * g(turns / 2) - g(turns - a) }
  const top = f(1)
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * 2 * PI, q = (r + bulge * Math.sin(PI * t)) * (tail + (1 - tail) * Math.min(1, (t * turns) / 1.3)); p.push(new THREE.Vector3(Math.cos(a) * q, wire + (f(t) / top) * (h - 2 * wire), Math.sin(a) * q)) }
  const c = new THREE.CatmullRomCurve3(p), ends = [0, 1].map(t => new THREE.SphereGeometry(wire, sides, 6).translate(...c.getPoint(t).toArray()))
  return merge([new THREE.TubeGeometry(c, n, wire, sides), ...ends])
}
/** True if the first face of a swept tube looks towards its own middle. */
function inward(p: number[], idx: number[], K: number) {
  const v = (i: number) => new THREE.Vector3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]), c = new THREE.Vector3(); for (let k = 0; k < K; k++) c.add(v(k)); c.divideScalar(K)
  const [a, b, d] = [v(idx[0]), v(idx[1]), v(idx[2])], n = b.clone().sub(a).cross(d.sub(a)); return n.dot(a.sub(c)) < 0
}
/** Box section with rounded corners swept along a path; size(t) gives [across, tall]. */
function sweep(path: V3[], size: (t: number) => [number, number], seg = 36, round = 0.012) {
  const c = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p))), pos: number[] = [], idx: number[] = [], K = 24, up = new THREE.Vector3(0, 1, 0), s = new THREE.Vector3(), u = new THREE.Vector3(), p = new THREE.Vector3(), t = new THREE.Vector3()
  for (let i = 0; i <= seg; i++) {
    c.getPoint(i / seg, p); c.getTangent(i / seg, t); s.crossVectors(t, up).normalize(); u.crossVectors(s, t); const [w, h] = size(i / seg)
    for (let k = 0; k < K; k++) { const q = Math.floor(k / 6), a = (q + (k % 6) / 5) * (PI / 2), x = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - round) + Math.cos(a) * round, y = (q < 2 ? 1 : -1) * (h / 2 - round) + Math.sin(a) * round; pos.push(p.x + s.x * x + u.x * y, p.y + s.y * x + u.y * y, p.z + s.z * x + u.z * y) }
    if (i < seg) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + ((k + 1) % K); idx.push(a, b, a + K, b, b + K, a + K) }
  }
  if (inward(pos, idx, K)) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]]
  for (const [i, f] of [[0, -1], [seg, 1]]) for (let k = 1; k < K - 1; k++) idx.push(i * K, i * K + (f > 0 ? k + 1 : k), i * K + (f > 0 ? k : k + 1))
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}
/** Plate drawn as [z, y] with its thickness along x. */
const plateX = (pts: [number, number][], t: number, x: number, b = 0.003) => bevelled(pts, t, b).translate(0, 0, -t / 2).rotateY(-PI / 2).translate(x, 0, 0)
/** Plate drawn as [x, z] lying flat, thickness t centred on y. */
const plateY = (pts: [number, number][], t: number, y: number, b = 0.004) => bevelled(pts, t, b).translate(0, 0, -t / 2).rotateX(PI / 2).translate(0, y, 0)

// ---------- shared figures ----------
/** Wheel mounting face, outboard of the tyre centre plane: the wheel's offset (wheel/geo.ts, RIM.mount) */
const FACE = RIM.mount, STUD = 0.05
/**
 * Disc centre planes in wheel axes, from the discs' listed heights. LISTING: front 39 mm (Brembo 09.A357.10; Blue Print ADH24392 says 40), rear 48 mm (Brembo 08.A920.10,
 * their only entry for the Jazz II 1.4 iDSI; WEAK, another maker's 239 mm disc has 33). Brembo's legend measures the height from the hub's face to the inner rubbing face.
 * PHOTO (front disc edge-on, Japanese car): the hat stands out a little less than the disc is thick, which fits 18 mm.
 */
export const DF = FACE - 0.039 + CAR.frontDiscT / 2, DR = FACE - 0.048 + CAR.rearDiscT / 2
/** The brakes below are drawn about older disc planes, D0, and moved out as a whole. */
const D0F = -0.012, D0R = -0.005, OUT_F = DF - D0F, OUT_R = DR - D0R
export const PAD = { lining: 0.009, back: 0.005, gap: 0.0008 } // MANUAL lining; EST backing and running clearance
const studs = (z0: number) => Array.from({ length: 4 }, (_, i) => cyl(0.006, 0.068 - z0, 14).rotateX(PI / 2).translate(STUD, 0, (0.068 + z0) / 2).rotateZ(PI / 4 + (i * PI) / 2))
/** Disc with hat. Vented: two faces joined by vanes (vane count EST). */
function disc(R: number, t: number, z: number, vented: boolean, k = 1) {
  const f = vented ? 0.0062 : t, ri = 0.079, h = 0.006, ring = (c: number) => latheZ([[ri - 0.006, c - f / 2], [ri + 0.003, c - f / 2 - 0.0002], [R - 0.0012, c - f / 2], [R, c - f / 2 + 0.0012], [R, c + f / 2 - 0.0012], [R - 0.0012, c + f / 2], [ri + 0.003, c + f / 2 + 0.0002], [ri - 0.006, c + f / 2], [ri - 0.006, c - f / 2]], 96)
  const o = z + t / 2, hat = latheZ([[0.0285, FACE - h], [0.0285, FACE], [0.068 * k, FACE], [0.0735 * k, FACE - 0.004], [0.077 * k, o + 0.002], [0.081, o], [0.073 * k, o - f], [0.0705 * k, FACE - h - 0.002], [0.0285, FACE - h]], 64)
  if (!vented) return { disc: ring(z), hat }
  const g = t - 2 * f, vanes = Array.from({ length: 40 }, (_, i) => new THREE.BoxGeometry(R - ri - 0.001, 0.0042, g + 0.001).translate((R + ri) / 2 - 0.001, 0, z).rotateZ((i / 40) * 2 * PI))
  return { disc: merge([ring(z - (g + f) / 2), ring(z + (g + f) / 2), ...vanes]), hat }
}
const flatScrews = [1, -1].map(s => merge([lathe([[0, 0], [0.0055, 0], [0.0035, -0.003]], 16).rotateX(PI / 2).translate(0.046 * s, 0.012 * s, FACE + 0.0003), ...[0, 1].map(k => rbox(0.0065, 0.0012, 0.0012, 0.0002, 1).rotateZ((k * PI) / 2).translate(0.046 * s, 0.012 * s, FACE + 0.0004))]))

/**
 * Splash guard: a pressed sheet round the axle that stops short of the caliper on both sides. `p` is its section, closed, as [radius, z]; `mid` the caliper's direction
 * from the axle, `half` how far the sheet keeps from it, both as angles in wheel axes (x forward, y up).
 */
const guard = (p: P2[], mid: number, half: number, seg: number) => {
  const s = new THREE.Shape(p.map(q => new THREE.Vector2(...q))), a = mid + half, b = mid - half + 2 * PI
  // sheet, and its two cut edges; lathe() starts at -y, its points turn into x, -z
  const edge = (t: number, back: boolean) => { const g = new THREE.ShapeGeometry(s); g.deleteAttribute('uv'); const i = g.index!; if (back) for (let k = 0; k < i.count; k += 3) { const v = i.getX(k); i.setX(k, i.getX(k + 1)); i.setX(k + 1, v) } return g.rotateX(PI / 2).rotateZ(t) }
  const sheet = lathe(p, seg, 0, b - a).rotateX(PI / 2).rotateZ(a + PI / 2)
  return [sheet, edge(a, false), edge(b, true)]
}
/** Pad outline in caliper axes: x along the disc, y outwards. */
const padShape = (w: number, y0: number, y1: number, ear: number): [number, number][] => [[-w * 0.82, y0], [w * 0.82, y0], [w, y0 + 0.012], [w + ear, y0 + 0.014], [w + ear, y1 - 0.016], [w, y1 - 0.014], [w * 0.86, y1 - 0.004], [0, y1], [-w * 0.86, y1 - 0.004], [-w, y1 - 0.014], [-w - ear, y1 - 0.016], [-w - ear, y0 + 0.014], [-w, y0 + 0.012]]

/** Clip on the strut that holds the front brake hose, in wheel axes (from the wheel centre, not the ball joint); the flexible part from there to the body is hose.ts */
export const HOSE_END: V3 = [-0.05, 0.124, -0.078]

/** Length of the front bump stop, and height of the strut tube's top above its foot */
export const STOP = 0.092, TUBE_TOP = 0.2795
export function buildFront() {
  // ----- knuckle, in wheel axes (page 36401) -----
  const ball = sub(BALL, W), tie = sub(TIE, W), TURN = -1.45 // caliper sits ahead of the axle (DRAWING)
  const calEars = merge([-1, 1].map(s => merge([bevelled([[s * 0.034 - 0.014, 0.057], [s * 0.034 + 0.014, 0.057], [s * 0.052 + 0.013, 0.096], [s * 0.052 - 0.013, 0.096]], 0.018, 0.004).translate(0, 0, -0.064), cyl(0.0135, 0.02, 24).rotateX(PI / 2).translate(s * 0.052, 0.09, -0.055)]))).rotateZ(TURN).translate(0, 0, OUT_F)
  const knuckle = merge([
    // bearing barrel inside the disc's hat, and a skirt round the driveshaft's outer joint, whose shoulder meets the bearing 8 mm inboard of the wheel's centre plane
    latheZ([[0.0365, -0.0115], [0.0365, 0.0315], [0.0445, 0.0315], [0.047, 0.029], [0.0485, 0.02], [0.0575, 0.013], [0.0575, 0.0025], [0.0645, 0.002], [0.0645, -0.003], [0.0575, -0.0035], [0.0575, -0.0355], [0.066, -0.0362], [0.066, -0.0405], [0.0585, -0.041], [0.0558, -0.0395], [0.0535, -0.028], [0.0515, -0.02], [0.044, -0.0125], [0.0365, -0.0115]], 64),
    plateX([[-0.03, 0.0555], [-0.047, 0.0555], [-0.066, 0.068], [-0.086, 0.09], [-0.085, 0.156], [-0.079, 0.162], [-0.066, 0.162], [-0.06, 0.155], [-0.059, 0.096], [-0.049, 0.077], [-0.041, 0.066], [-0.03, 0.058]], 0.024, 0, 0.003),
    plateX([[-0.0385, 0.056], [-0.045, 0.056], [-0.07, 0.081], [-0.064, 0.086]], 0.034, 0, 0.0015),
    ...[0.1, 0.148].map(y => cyl(0.0125, 0.027, 24).rotateZ(PI / 2).translate(0, y, -0.0725)),
    plateX([[-0.018, -0.0545], [-0.036, -0.0545], [-0.0385, -0.0705], [-0.07, -0.0715], [-0.07, -0.086], [-0.04, -0.086], [-0.022, -0.07]], 0.034, ball[0], 0.002), cyl(0.0165, 0.018, 28).translate(ball[0], -0.0785, ball[2]),
    sweep([[-0.056, 0.001, -0.026], [-0.08, -0.003, -0.034], [-0.108, -0.007, -0.055], [tie[0], tie[1] - 0.022, tie[2]]], t => [0.019 - 0.001 * t, 0.026 - 0.01 * t], 16, 0.0065), cyl(0.0125, 0.014, 24).translate(tie[0], tie[1] - 0.022, tie[2]), calEars,
  ])
  const bearing = merge([latheZ([[0.0205, -0.0665], [0.025, -0.0665], [0.0255, -0.064], [0.033, -0.064], [0.0335, -0.067], [0.0365, -0.067]], 40), latheZ([[0.0365, -0.029], [0.0335, -0.029], [0.033, -0.031], [0.0255, -0.031], [0.0205, -0.0295]], 40), new THREE.TorusGeometry(0.0352, 0.0012, 6, 40, PI * 1.86).translate(0, 0, -0.0285)]).translate(0, 0, 0.0585) /* 40 mm wide, LISTING: SKF VKBA 6825 */
  // DRAWING (our manual's knuckle page 36401, Honda 2008 US manual G05455887, 893, 897): a whole flange round the bearing with three 5 mm screws, one of them on top, and a sheet
  // with a turned-in rim round the rest, open towards the caliper: about 80 degrees wide, measured on the slanted picture
  const shield = merge([...guard([[0.0585, -0.0345], [0.064, -0.034], [0.07, -0.0295], [0.121, -0.0285], [0.128, -0.0305], [0.1285, -0.035], [0.1275, -0.035], [0.1265, -0.0313], [0.12, -0.0297], [0.071, -0.0307], [0.0645, -0.0352], [0.0585, -0.0357]], PI / 2 + TURN, 0.72, 60),
    latheZ([[0.0585, -0.0357], [0.0665, -0.0353], [0.0665, -0.0341], [0.0585, -0.0345], [0.0585, -0.0357]], 48), ...[PI / 2, PI / 2 + 2.09, PI / 2 - 2.09].map(a => cyl(0.0042, 0.004, 14).rotateX(PI / 2).translate(0.0622, 0, -0.0325).rotateZ(a))]).translate(0, 0, OUT_F)
  const strutBolts = merge([...[0.1, 0.148].flatMap(y => [place(bolt(0.006), [-0.0195, y, -0.0725], [-1, 0, 0]), place(bolt(0.006, 0, 0.006), [0.0195, y, -0.0725], [1, 0, 0])])]) // two 12 x 1.25 mm (MANUAL)
  // ball joint stud, castle nut and clip
  const castle = (r: number) => merge([cyl(r * 1.95, r * 0.5, 24).translate(0, r * 0.25, 0), cyl(r * 1.65, r * 1.1, 6).translate(0, r, 0), ...[0, 1, 2, 3, 4, 5].map(i => new THREE.BoxGeometry(r * 0.5, r * 0.7, r * 0.5).translate(r * 1.12, r * 1.9, 0).rotateY((i / 6) * 2 * PI)), cyl(r, r * 2.6, 14).translate(0, r * 1.3, 0), cyl(r * 0.14, r * 3.8, 6).rotateZ(PI / 2).translate(0, r * 1.95, 0), new THREE.TorusGeometry(r * 1.55, r * 0.14, 5, 20, PI).rotateX(PI / 2).translate(0, r * 1.95, 0)])
  const ballJoint = { boot: bellows(0.0165, 0.0095, 0.017, 2, 0.002).translate(ball[0], ball[1] + 0.006, ball[2]), nut: merge([mv(castle(0.0062), [ball[0], -0.0695, ball[2]]), cyl(0.0068, 0.04, 16).translate(ball[0], ball[1] + 0.02, ball[2])]) }
  const tieJoint = { boot: bellows(0.0115, 0.0075, 0.012, 2, 0.0016).rotateX(PI).translate(tie[0], tie[1] - 0.003, tie[2]), nut: merge([mv(castle(0.0048).rotateX(PI), [tie[0], tie[1] - 0.029, tie[2]]), cyl(0.005, 0.03, 14).translate(tie[0], tie[1] - 0.014, tie[2])]) }
  // ----- turning with the wheel -----
  const hub = merge([latheZ([[0.0136, -0.0078], [0.0205, -0.0078], [0.0205, 0.026], [0.03, 0.032], [0.066, 0.037], [0.0685, 0.039], [0.0685, FACE - 0.0065], [0.0275, FACE - 0.0062], [0.0275, FACE + 0.009], [0.0235, FACE + 0.01], [0.0225, FACE + 0.005], [0.0136, FACE + 0.004]], 56), ...studs(0.038)])
  const spindleNut = merge([cyl(0.0195, 0.003, 28).rotateX(PI / 2).translate(0, 0, 0.0505), cyl(0.0184, 0.012, 6).rotateX(PI / 2).translate(0, 0, 0.0575), latheZ([[0.0112, 0.066], [0.013, 0.066], [0.0135, 0.0625]], 24), cyl(0.0108, 0.02, 24).rotateX(PI / 2).translate(0, 0, 0.0555)]).translate(0, 0, FACE - 0.045) // 22 x 1.5 mm (MANUAL)
  // wheel sensors, their magnetic rings and leads: sensors.ts

  // ----- caliper, y outwards from the axle, then turned to its place (page 14711) -----
  const zi = D0F - CAR.frontDiscT / 2, zo = D0F + CAR.frontDiscT / 2, bi = zi - PAD.lining - PAD.back, bo = zo + PAD.lining + PAD.back
  const spin = (g: G) => g.rotateZ(TURN).translate(0, 0, OUT_F)
  const bracket = spin(merge([
    bevelled([[-0.066, 0.078], [-0.04, 0.078], [-0.032, 0.09], [0.032, 0.09], [0.04, 0.078], [0.066, 0.078], [0.07, 0.112], [0.069, 0.14], [0.05, 0.142], [0.05, 0.106], [-0.05, 0.106], [-0.05, 0.142], [-0.069, 0.14], [-0.07, 0.112]], 0.01, 0.0025).translate(0, 0, -0.054),
    ...[-1, 1].flatMap(s => [rbox(0.017, 0.022, bo - bi + 0.022, 0.004).translate(s * 0.061, 0.139, (bi + bo) / 2 - 0.004), bevelled([[s * 0.061 - 0.0085, 0.092], [s * 0.061 + 0.0085, 0.092], [s * 0.061 + 0.0085, 0.146], [s * 0.061 - 0.0085, 0.146]], 0.011, 0.0025).translate(0, 0, bo - 0.006), cyl(0.0095, 0.04, 22).rotateX(PI / 2).translate(s * 0.063, 0.127, -0.054)]),
    rbox(0.112, 0.011, 0.01, 0.003).translate(0, 0.096, bo + 0.001),
  ]))
  const bracketBolts = spin(merge([-1, 1].map(s => place(bolt(0.006), [s * 0.052, 0.09, -0.066], [0, 0, -1])))) // 12 x 1.25 mm (MANUAL)
  const pins = spin(merge([-1, 1].flatMap(s => [cyl(0.0048, 0.05, 16).rotateX(PI / 2).translate(s * 0.063, 0.127, -0.092), place(bolt(0.004), [s * 0.063, 0.127, -0.1235], [0, 0, -1])])))
  const pinBoots = spin(merge([-1, 1].map(s => place(bellows(0.0082, 0.0072, 0.024, 4, 0.0018), [s * 0.063, 0.127, -0.074], [0, 0, -1]))))
  const window: [number, number][] = [[-0.019, 0.0], [-0.004, 0.0], [-0.004, 0.017], [-0.019, 0.017]]
  const bridge = (() => { // curved bridge over the disc with two windows, as drawn
    const row = (a: number, b: number, z: number) => Array.from({ length: 13 }, (_, i): [number, number] => [a + ((b - a) * i) / 12, z]), s = new THREE.Shape(([...row(-0.048, 0.048, -0.046), [0.05, 0.017], ...row(0.044, -0.044, 0.0212), [-0.05, 0.017]] as [number, number][]).map(p => new THREE.Vector2(...p)))
    for (const m of [0, 0.023]) s.holes.push(new THREE.Path([...window].reverse().map(([x, z]) => new THREE.Vector2(x + m, z - 0.02))))
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.009, bevelSize: 0.0025, bevelThickness: 0.0025, bevelSegments: 2, curveSegments: 6 }).rotateX(PI / 2).translate(0, 0.1555, 0), p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 2.3 * p.getX(i) ** 2); g.computeVertexNormals(); return g
  })()
  const body = spin(soft(merge([bridge,
    lathe([[0, 0], [0.026, 0], [0.031, 0.005], [0.034, 0.012], [0.034, 0.043], [0.0315, 0.044], [0.0285, 0.044]], 48).rotateX(PI / 2).translate(0, 0.111, bi - 0.047), bevelled([[-0.046, 0.12], [0.046, 0.12], [0.046, 0.143], [0.02, 0.149], [-0.02, 0.149], [-0.046, 0.143]], 0.026, 0.004).translate(0, 0, bi - 0.028),
    ...[-0.026, 0.026].map(x => bevelled([[x - 0.019, 0.096], [x + 0.014, 0.096], [x + 0.019, 0.104], [x + 0.019, 0.152], [x - 0.019, 0.152]], 0.0105, 0.003).translate(0, 0, bo + 0.0008)),
    ...[-1, 1].map(s => bevelled([[s * 0.045 - 0.006, 0.117], [s * 0.066 + 0.009, 0.117], [s * 0.066 + 0.009, 0.137], [s * 0.045 - 0.006, 0.14]].map(p => p as [number, number]).sort((a, b) => Math.atan2(a[1] - 0.128, a[0] - s * 0.055) - Math.atan2(b[1] - 0.128, b[0] - s * 0.055)), 0.009, 0.002).translate(0, 0, -0.1215)),
    rbox(0.026, 0.02, 0.018, 0.004).translate(0.018, 0.127, bi - 0.05), cyl(0.0075, 0.012, 16).rotateX(PI / 2).translate(-0.02, 0.135, bi - 0.034),
  ])))
  // piston 51 mm: LISTING (45018-SAA-900, 49 of 49 brands)
  const piston = spin(merge([latheZ([[0.0195, 0.0], [0.0253, 0], [0.0255, -0.002], [0.0255, -0.02], [0.0195, -0.02], [0.0195, 0]], 40)]).translate(0, 0.111, bi - 0.0012)), dust = spin(place(bellows(0.031, 0.027, 0.008, 2, 0.0015, 36), [0, 0.111, bi - 0.0115], [0, 0, 1]))
  const pad = (z: number, d: number) => { const lin = spin(bevelled(padShape(0.047, 0.081, 0.1265, 0), PAD.lining, 0.0012).translate(0, 0, d > 0 ? z : z - PAD.lining)), back = spin(bevelled(padShape(0.049, 0.08, 0.1285, 0.0055), PAD.back, 0.0006).translate(0, 0, d > 0 ? z + PAD.lining : z - PAD.lining - PAD.back)), shim = spin(bevelled(padShape(0.045, 0.083, 0.127, 0), 0.001, 0.0002).translate(0, 0, d > 0 ? bo : bi - 0.001)); return { lin, back, shim } }
  const wear = spin(merge([rbox(0.007, 0.018, 0.0012, 0.0004, 1).translate(0.05, 0.1235, bi - 0.0006), rbox(0.006, 0.0012, 0.011, 0.0004, 1).translate(0.05, 0.1325, bi + 0.005)]))
  const clips = spin(merge([-1, 1].flatMap(s => [bi, bo].map(z => merge([rbox(0.0014, 0.03, 0.011, 0.0004, 1).translate(s * 0.0518, 0.111, z), rbox(0.011, 0.0014, 0.011, 0.0004, 1).translate(s * 0.0565, 0.1275, z)])))))
  const bleed = spin(merge([cyl(0.0048, 0.008, 6).translate(0, 0.004, 0), cyl(0.0032, 0.014, 12).translate(0, 0.013, 0)]).rotateX(-PI / 2).translate(-0.02, 0.135, bi - 0.039)), bleedCap = spin(cyl(0.0052, 0.012, 16).rotateX(-PI / 2).translate(-0.02, 0.135, bi - 0.059))
  const NECK = 2.222, banjoAt = new THREE.Vector3(0.018, 0.127, bi - 0.0665), banjo = spin(merge([cyl(0.0105, 0.009, 24).rotateX(PI / 2).translate(...banjoAt.toArray()), place(bolt(0.005), [0.018, 0.127, bi - 0.0725], [0, 0, -1]), ...[0.0052, -0.0052].map(z => cyl(0.0092, 0.0014, 24).rotateX(PI / 2).translate(0.018, 0.127, banjoAt.z + z)), cyl(0.0055, 0.022, 16).translate(0, 0.019, 0).rotateZ(NECK - PI / 2 - TURN).translate(0.018, 0.127, banjoAt.z)]))
  const nx = Math.cos(NECK), ny = Math.sin(NECK), bj = banjoAt.clone().applyAxisAngle(new THREE.Vector3(0, 0, 1), TURN).add(new THREE.Vector3(0.028 * nx, 0.028 * ny, OUT_F)), into = HOSE_OUT.clone().multiplyScalar(-0.018).add(new THREE.Vector3(...HOSE_END))
  // DRAWING (SAA2E00D143...KBAD04, 05; SAA2E06D106...KBAD01): up from the banjo, over the knuckle outboard of the strut clamp, and down into a tab behind the
  // clamp's two bolts, held by one 8 mm bolt. Route between those points found by search; the rest of the hose, from the tab to the body, is hose.ts.
  const hose = tube([bj.toArray() as V3, [bj.x + 0.018 * nx, bj.y + 0.018 * ny, bj.z], [0.068, 0.084, -0.082], [0.03, 0.138, -0.042], [-0.024, 0.142, -0.044], into.toArray() as V3, HOSE_END], 0.0052, 64, 9)
  const along = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), HOSE_OUT), [hx, hy, hz] = HOSE_END
  const hoseClip = merge([
    rbox(0.003, 0.021, 0.04, 0.001, 1).translate(-0.0195, hy, -0.098), place(bolt(0.004), [-0.021, hy, -0.105], [-1, 0, 0]),
    rbox(0.038, 0.021, 0.003, 0.001, 1).translate(-0.038, hy, hz - 0.0015), cyl(0.0078, 0.024, 18).applyQuaternion(along).translate(hx, hy, hz), ...[-1, 1].map(q => cyl(0.0086, 0.003, 18).translate(0, q * 0.0085, 0).applyQuaternion(along).translate(hx, hy, hz)),
  ])

  // ----- strut, y along the damper, origin at the foot (page 19101; diameters DRAWING; tube 45 mm LISTING: TRW JGM1053T, Magneti Marelli 357099070200) -----
  const SEAT = 0.228, RT = 0.0225
  const strutTube = merge([lathe([[0, -0.012], [RT - 0.003, -0.012], [RT, -0.008], [RT, 0.272], [RT - 0.004, 0.278], [0.0105, 0.279]], 36), lathe([[RT, SEAT - 0.022], [0.034, SEAT - 0.016], [0.05, SEAT - 0.004], [0.079, SEAT - 0.002], [0.082, SEAT + 0.005], [0.0805, SEAT + 0.005], [0.077, SEAT], [0.05, SEAT - 0.001], [RT, SEAT - 0.006]], 48), lathe([[RT + 0.003, 0.25], [RT + 0.004, 0.252], [RT + 0.004, 0.276], [0.0105, 0.2795]], 32)])
  // two pressed ears that clamp the knuckle, and the bracket for the anti-roll bar link; in wheel axes
  const ears = merge([-1, 1].flatMap(s => [plateX([[-0.112, 0.082], [-0.066, 0.086], [-0.06, 0.1], [-0.06, 0.15], [-0.066, 0.164], [-0.118, 0.17]], 0.0032, s * 0.0162, 0.0008)]))
  const lt = sub(LINK_TOP, W), linkBracket = merge([plateX([[-0.012, -0.03], [0.012, -0.026], [0.012, 0.016], [-0.012, 0.018]], 0.0035, 0, 0.0008).rotateY(PI / 2).translate(lt[0] - 0.012, lt[1], lt[2] + 0.014), rbox(0.05, 0.036, 0.0035, 0.001, 1).rotateY(-0.1).translate(lt[0] - 0.034, lt[1] - 0.004, lt[2] + 0.017)])
  const coil = spring(0.07, 0.0061, 4.6, 0.166, 0) // DRAWING: wire to coil ratio and turns counted; loaded height EST
  const rod = lathe([[0, 0], [0.01, 0], [0.01, -0.03], [0.01, -1], [0, -1]], 24)
  // LISTING (51722-SAA-G01): 92 mm long, 50 across; folds EST
  const stop = lathe([[0.0105, 0], [0.0235, -0.003], [0.025, -0.016], [0.0205, -0.026], [0.024, -0.037], [0.0195, -0.048], [0.0225, -0.058], [0.0175, -0.069], [0.0195, -0.08], [0.016, -0.09], [0.0105, -STOP]], 28)
  const gaiter = lathe(Array.from({ length: 27 }, (_, i): [number, number] => [i % 2 ? 0.034 : 0.0295, -i / 26]), 32)
  // hangs from the bearing and turns with the spring
  const upperSeat = lathe([[0.017, -0.01], [0.03, -0.012], [0.05, -0.022], [0.066, -0.026], [0.079, -0.027], [0.0795, -0.0225], [0.066, -0.0215], [0.05, -0.017], [0.03, -0.007], [0.017, -0.005], [0.017, -0.01]], 48)
  const seatRubber = merge([lathe([[0.056, -0.0275], [0.081, -0.0285], [0.082, -0.032], [0.058, -0.034], [0.056, -0.0275]], 48), ...[0, 1, 2, 3].map(i => rbox(0.004, 0.014, 0.016, 0.001, 1).translate(0.081, -0.036, 0).rotateY((i * PI) / 2 + 0.5))])
  const spindle = merge([cyl(0.0098, 0.026, 6).translate(0, 0.027, 0), cyl(0.006, 0.05, 18).translate(0, 0.024, 0), cyl(0.0175, 0.0025, 28).translate(0, 0.0125, 0)]) // 12 x 1.25 mm (MANUAL)
  const mountBearing = lathe([[0.011, -0.004], [0.022, -0.005], [0.026, 0], [0.024, 0.006], [0.011, 0.007]], 36)
  const cushion = merge([lathe([[0.012, 0.004], [0.052, -0.004], [0.057, 0.002], [0.047, 0.026], [0.04, 0.03], [0.024, 0.031], [0.02, 0.024], [0.012, 0.024]], 48), ...Array.from({ length: 26 }, (_, i) => rbox(0.005, 0.027, 0.0042, 0.0012, 1).rotateZ(0.36).translate(0.0535, 0.0125, 0).rotateY((i / 26) * 2 * PI))])
  // damper mounting base: a dark stepped pressing with one centre nut (PHOTO: two engine bay photos; MANUAL: a single nut and a cap); profile EST
  const mountBase = merge([lathe([[0, 0.0555], [0.0075, 0.055], [0.0112, 0.0525], [0.012, 0.0495], [0.0125, 0.0425]].reverse() as [number, number][], 32), lathe([[0.0065, 0.0425], [0.0155, 0.0425], [0.0175, 0.041], [0.019, 0.0375], [0.0225, 0.0365], [0.026, 0.0375], [0.0285, 0.0405], [0.0365, 0.0405], [0.0395, 0.0393], [0.041, 0.0365], [0.0405, 0.0335], [0.0385, 0.0325], [0.0365, 0.0335], [0.0065, 0.0335], [0.0065, 0.0425]], 56)])

  // ----- lower arm, origin at the front bush, x fore-aft -----
  // PHOTO: outline, large hole and small holes traced on both arms of a 2007 US car from below (NHTSA test 5664, photo 26, camera fitted on the frame chart), on the plane of the
  // hanging arm; left and right agree within about 8 mm. The large hole lies under the subframe's body bolt, for the socket. LISTING: 290 mm from bush to ball; the photo gives 285.
  // The photo has the ball 36 mm further forward than kin.ts, whose place follows from the manual's caster, so the tip is bent back to meet it. EST: depth of the pressing.
  const b = sub(BALL, ARM), [rx, ry, rz] = sub(ARM_REAR, ARM), SEEN = [0.046, 0.281], bend = ([x, r]: P2): P2 => [x + (b[0] - SEEN[0]) * smooth((r - 0.1) / 0.17), r > 0 ? r * (1 + (b[2] / SEEN[1] - 1) * smooth(r / 0.2)) : r]
  const outline = curve(([[0.015, 0.03], [0.019, 0.05], [0.03, 0.07], [0.051, 0.101], [0.069, 0.14], [0.078, 0.185], [0.08, 0.237], [0.078, 0.272], [0.066, 0.299], [0.045, 0.306], [0.024, 0.299], [0.008, 0.28], [0.002, 0.245], [-0.012, 0.21], [-0.021, 0.185], [-0.036, 0.152], [-0.057, 0.123], [-0.085, 0.1], [-0.119, 0.073], [-0.15, 0.049], [-0.175, 0.026],
    [-0.2, 0.005], [-0.214, -0.007], [-0.231, -0.012], [-0.231, -0.052], [-0.206, -0.054], [-0.182, -0.052], [-0.154, -0.043], [-0.129, -0.023], [-0.099, 0.003], [-0.073, 0.023], [-0.05, 0.034], [-0.032, 0.036], [-0.02, 0.028], [-0.016, 0.012], [0.012, 0.012]] as P2[]).map(bend), 130)
  const spine = ([[-0.225, -0.031], [-0.18, -0.02], [-0.13, 0.025], [-0.08, 0.062], [-0.01, 0.1], [0.025, 0.15], [0.038, 0.2], [0.044, 0.25]] as P2[]).map(bend), mid = (r: number) => b[1] * Math.max(0, Math.min(1.05, r / b[2])) + (r < 0 ? 0 : 0.002 * smooth(r / 0.1))
  const crown = (x: number, r: number, d: number) => 0.0115 * smooth((d - 0.003) / 0.014) + 0.0045 * (1 - smooth((away(x, r, spine) - 0.004) / 0.018)) * smooth((d - 0.01) / 0.014) // a flat rim, a rounded wall and a raised middle
  const at = (x: number, z: number, r: number) => ring(...bend([x, z]), r, r, 12), big = ring(...bend([-0.039, 0.088]), 0.0145, 0.021, 28)
  const armPlate = merge([pressing(outline, [big, at(-0.133, 0.0165, 0.0042), at(0.0325, 0.195, 0.0042)], 0.0065, (x, r, d) => mid(r) - 0.0015 - crown(x, r, d), (x, r, d) => mid(r) + 0.0015 + 0.9 * crown(x, r, d)),
    cyl(0.0225, 0.022, 36).translate(b[0], b[1] - 0.002, b[2]), cyl(0.0195, 0.006, 32).translate(b[0], b[1] - 0.0155, b[2]), cyl(0.0235, 0.044, 40).rotateZ(PI / 2), cyl(0.0085, 0.05, 20).rotateZ(PI / 2).translate(rx + 0.02, ry, rz), cyl(0.024, 0.004, 32).rotateZ(PI / 2).translate(rx + 0.034, ry, rz)])
  const f = bush(0.02, 0.0062, 0.046), rb = bush(0.0305, 0.0088, 0.05) /* LISTING: 61 x 50 mm */, armRubber = merge([f.rubber.rotateZ(PI / 2), rb.rubber.rotateZ(PI / 2).translate(rx, ry, rz)]), armSteel = merge([f.steel.rotateZ(PI / 2), rb.steel.rotateZ(PI / 2).translate(rx, ry, rz), cyl(0.0086, 0.003, 24).rotateZ(PI / 2).translate(rx - 0.019, ry, rz) /* PHOTO: a plain sunk centre, no bolt */, place(bolt(0.006, 0.06), [0.034, 0, 0], [1, 0, 0])])

  // ----- track rod, from the rack joint (y = 0) to the knuckle joint -----
  // Track rod. LISTING: inner rod 210 mm from its ball to its tip, outer end 179 mm from its ball to its open end; so 43 mm of thread is hidden here. DRAWING for the
  // layout, sizes EST: plain 13.6 mm rod where the rack's bellows grips it (42 to 55 mm), spanner hex, thread, lock nut, then the thicker outer end, which cranks down to the ball joint. Local -z is up. Both joints stay on the solver's line.
  const L = len(RACK, TIE), OPEN = L - 0.179, N = OPEN - 0.0045, HEX = N - 0.036, threads: [number, number][] = [[0.0068, HEX + 0.01]]
  for (let y = HEX + 0.012; y < N; y += 0.0015) threads.push([0.0068, y], [0.0061, y + 0.00075])
  threads.push([0.0061, OPEN + 0.01])
  const trackRod = merge([new THREE.SphereGeometry(0.0115, 20, 14), cyl(0.0068, HEX - 0.007, 18).translate(0, (HEX - 0.007) / 2, 0), cyl(0.0078, 0.016, 6).translate(0, HEX, 0), lathe([[0, HEX + 0.007], ...threads], 18), cyl(0.0112, 0.009, 6).translate(0, N, 0)])
  const rodEnd = merge([cyl(0.0098, 0.03, 20).translate(0, OPEN + 0.015, 0), tube([[0, OPEN + 0.025, 0], [0, L - 0.1, 0], [0, L - 0.068, -0.0015], [0, L - 0.046, -0.007], [0, L - 0.026, -0.006], [0, L - 0.008, -0.001]], 0.0088, 48, 16), new THREE.SphereGeometry(0.0145, 24, 16).translate(0, L, 0)])
  // ----- anti-roll bar link and bar (pages 56861, 56851); bar diameter EST -----
  const ll = LINK_L, link = merge([cyl(0.0048, ll - 0.02, 16).translate(0, ll / 2, 0), ...[0, ll].map(y => cyl(0.0105, 0.016, 22).rotateX(PI / 2).translate(0, y, 0))]), linkBoot = merge([0, ll].map((y, i) => place(bellows(0.0108, 0.0062, 0.011, 2, 0.0014, 18), [0, y, i ? 0.007 : -0.007], [0, 0, i ? 1 : -1])))
  const lo = sub(LINK_LOW, BAR), barArm = merge([tube([[0, 0, 0.3], [0.001, -0.002, 0.342], [0.013, -0.019, 0.371], [0.036, -0.024, 0.425], [0.07, -0.026, 0.449], [0.114, -0.04, 0.455], [0.157, -0.021, 0.484], [0.188, 0.053, 0.533], [0.219, 0.09, 0.525], [0.25, 0.096, 0.512], [lo[0] - 0.012, lo[1] - 0.001, lo[2] - 0.0215]], 0.0105, 60, 14), rbox(0.034, 0.026, 0.007, 0.003).translate(lo[0], lo[1], lo[2] - 0.0205), place(bolt(0.005, 0.012), [lo[0], lo[1], lo[2] - 0.0255], [0, 0, -1])])
  return { knuckle, bearing, shield, strutBolts, ballJoint, tieJoint, ...disc(CAR.frontDiscD / 2, CAR.frontDiscT, DF, true), screws: merge(flatScrews.map(g => g.clone())), hub, spindleNut, bracket, bracketBolts, pins, pinBoots, body, piston, dust, inner: pad(zi, -1), outer: pad(zo, 1), wear, clips, bleed, bleedCap, banjo, hose, hoseClip,
    strutTube, ears, linkBracket, coil, rod, stop, gaiter, upperSeat, seatRubber, spindle, mountBearing, cushion, mountBase, armPlate, armRubber, armSteel, trackRod, rodEnd, link, linkBoot, barArm, SEAT }
}

/** Where the body's flexible brake hose (chassis/Pipes.tsx) meets the pipe on the arm, in arm axes from the pivot (EST) */
export const LINE_START: V3 = [-0.072, 0.036, -0.03]

/** Bellows and eye of the handbrake cable, sheath's ferrule to the lever's pin, released; and the eye's share of it */
export const BOOT_L = 0.075, EYE = 0.02
/**
 * Rear cross beam, in axes from the arms' pivot line with the arms level: a pressed channel, open at the top, that flares at each end into a plate welded to the arm.
 * PHOTO (NHTSA test 5664, photos 28 and 30; a 2007 US Fit; left and right agree within 4 mm): the outline from below. Height from two holes and the front edge seen in both photos, with the axle hanging about 13 degrees below level: 2 degrees either way move it 3 mm.
 * DRAWING 22501: open at the top, narrower there than below, with the weight inside it. The rear wall leans forward at least this much, or photo 30 would show it behind the floor's edge. EST: the height of the two walls and the sheet's 3 mm.
 */
const SEC = { floor: -0.0565, rim: 0, t: 0.003, middle: 0.25, end: 0.572 }
const along = (t: [number, number][], v: number) => { let i = 1; while (i < t.length - 1 && v > t[i][0]) i++; const f = Math.min(1, Math.max(0, (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]))); return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * f * f * (3 - 2 * f) }
function section(z: number): P2[] {
  const f = along([[0.25, -0.0135], [0.31, -0.005], [0.4, -0.0065], [0.45, -0.0095], [0.475, -0.0125], [0.572, -0.009]], z), r = along([[0.25, -0.1185], [0.33, -0.1195], [0.375, -0.127], [0.41, -0.137], [0.446, -0.148], [0.5, -0.14], [0.572, -0.112]], z)
  const y = along([[0.46, SEC.floor], [0.572, -0.032]], z), up = (y - SEC.floor) * 0.65
  return [[f + 0.0105, SEC.rim], [f + 0.001, -0.044 + up], [f - 0.002, -0.0478 + up], [-0.0577, y], [r + 0.009, y], [r + 0.0012, y + 0.0045], [r + 0.0028, y + 0.011], [r + 0.0275, SEC.rim]]
}
function channel(zs: number[]) {
  const pos: number[] = [], idx: number[] = []; let K = 0
  zs.forEach((z, i) => {
    const o = section(z), n = o.map((_, k) => { const a = o[Math.max(0, k - 1)], b = o[Math.min(o.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }), sign = n[4][1] > 0 ? 1 : -1
    const ring = [...o, ...o.map((q, k): P2 => [q[0] + n[k][0] * SEC.t * sign, k === 0 || k === o.length - 1 ? q[1] : q[1] + n[k][1] * SEC.t * sign]).reverse()]; K = ring.length
    for (const [x, y] of ring) pos.push(x, y, z)
    if (i) for (let k = 0; k < K; k++) { const a = (i - 1) * K + k, b = (i - 1) * K + ((k + 1) % K); idx.push(a, a + K, b, b, a + K, b + K) }
  })
  const M = K / 2, last = (zs.length - 1) * K
  for (let k = 0; k < M - 1; k++) { const a = k, b = k + 1, c = K - 2 - k, d = K - 1 - k; idx.push(a, b, c, a, c, d, last + a, last + c, last + b, last + a, last + d, last + c) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}
const beamMiddle = () => { const n = 10, g = soft(channel(Array.from({ length: n + 1 }, (_, i) => SEC.middle * ((2 * i) / n - 1))), 0.5); g.userData.fixed = true; return g }
/** Twist the middle part from `a` at its right-hand end to minus `a` at the other, about the pivot line. `rest` holds its corners without twist. */
export function twistBeam(at: THREE.BufferAttribute, rest: ArrayLike<number>, a: number) {
  for (let i = 0; i < at.count; i++) { const k = i * 3, w = (a * rest[k + 2]) / SEC.middle, c = Math.cos(w), s = Math.sin(w); at.setXY(i, c * rest[k] - s * rest[k + 1], s * rest[k] + c * rest[k + 1]) }
  at.needsUpdate = true
}
/** Where the weight stands along the beam (EST), and its share of the twist there */
export const WEIGHT_Z = -0.12, WEIGHT_TWIST = WEIGHT_Z / SEC.middle
/** The flared end on the right-hand arm, in the arm's axes, with its two holes and the weld where the beam's edge laps the plate. */
function beamEnd(clear: (g: G, R?: number, half?: number) => G) {
  const n = 56, D = PIVOT[2], g = channel(Array.from({ length: n + 1 }, (_, i) => SEC.middle + ((SEC.end - SEC.middle) * i) / n)).translate(0, 0, -D), m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  const holes = [[-0.106, 0.485, 0.0066], [-0.0285, 0.468, 0.0034]], drill = (x: number, y: number, z: number) => (y > -0.025 ? 1 : Math.min(...holes.map(([a, b, r]) => Math.hypot(x - a, z + D - b) - r)))
  const plate = clear(soft(toGeometry(cut(refine(m, (x, y, z) => y < -0.025 && holes.some(([a, b, r]) => Math.abs(Math.hypot(x - a, z + D - b) - r) < 0.007), 3), drill).outside), 0.5), 0.043, 0.047)
  const low = (x: number, z: number) => { const o = section(z); for (let k = 2; k < 5; k++) if (x <= o[k][0] && x >= o[k + 1][0]) return o[k][1] + ((o[k + 1][1] - o[k][1]) * (x - o[k][0])) / (o[k + 1][0] - o[k][0]); return o[3][1] }
  const weld = tube([[-0.104, 0.3], [-0.098, 0.34], [-0.0885, 0.39], [-0.0755, 0.43], [-0.06, 0.475], [-0.048, 0.512]].map(([x, z]): V3 => [x, low(x, z), z - D]), 0.0022, 40, 6)
  return merge([plate, weld])
}
export function buildRear() {
  const low = sub(DAMPER_LOW, PIVOT), pan = sub(SPRING_LOW, PIVOT), hubZ = CAR.trackR / 2 - PIVOT[2], hx = CAR.rearX - PIVOT[0], hy = 0, tilt = 0.41
  // The drawing shows two curved box-section trailing arms welded to a folded cross beam near their pivots.
  const slant = (g: G) => g.rotateX(PI / 2).rotateY(-tilt) // bush axis is slanted in plan, 81 mm across its bracket (CHART section BB; 16 mm further back outside)
  /** What is left of a shape outside the bush's sleeve, whose axis lies slanted in plan */
  const onSleeve = (g: G, R = 0.0335, half = 1) => { const n = g.index ? g : mergeVertices(g), c = Math.cos(tilt), t = Math.sin(tilt); return toGeometry(cut({ p: [...n.attributes.position.array], n: [...n.attributes.normal.array], i: [...n.index!.array] }, (x, y, z) => Math.max(Math.hypot(x * c + z * t, y) - R, Math.abs(z * c - x * t) - half)).outside) }
  const bu = bush(0.0315, 0.0062, 0.062), arm = merge([
    onSleeve(sweep([[-0.021, 0, -0.0091], [-0.05, 0.003, -0.0165], [-0.09, 0.014, -0.005], [-0.15, 0.022, 0.018], [-0.25, 0.013, 0.035], [-0.32, 0.002, 0.043], [hx + 0.012, hy, 0.045]], t => [0.036 + 0.008 * Math.min(1, t * 5), 0.05 + 0.028 * Math.sin(PI * Math.min(1, t * 1.15))], 44, 0.013)),
    beamEnd(onSleeve),
    slant(lathe([[0.031, -0.03], [0.0348, -0.03], [0.0348, 0.03], [0.031, 0.03], [0.031, -0.03]], 40)), // EST: as wide as leaves 3 mm to the rail's front end
    // five-lobed hub plate (DRAWING)
    bevelled([[hx + 0.052, 0.046], [hx + 0.02, 0.03], [hx - 0.012, 0.034], [hx - 0.045, 0.058], [hx - 0.06, 0.046], [hx - 0.055, 0.005], [hx - 0.045, -0.04], [hx - 0.02, -0.062], [hx + 0.02, -0.06], [hx + 0.046, -0.042], [hx + 0.058, 0.005]], 0.008, 0.0015).translate(0, 0, hubZ - 0.078),
    // damper clevis and its gusset
    ...[-0.022, 0.022].map(z => bevelled([[low[0] - 0.022, low[1] - 0.02], [low[0] + 0.02, low[1] - 0.02], [low[0] + 0.07, -0.035], [low[0] + 0.07, 0.02], [low[0] + 0.012, low[1] + 0.024], [low[0] - 0.018, low[1] + 0.02]], 0.004, 0.001).translate(0, 0, low[2] + z - 0.002)),
    rbox(0.05, 0.05, 0.048, 0.008).translate(low[0] + 0.067, -0.008, low[2] + 0.002),
    // dished spring seat with a raised rim, hung from the arm's inner side and braced to the cross beam
    lathe([[0, 0], [0.024, 0], [0.028, 0.007], [0.036, 0.007], [0.04, 0.0005], [0.06, 0.0005], [0.0665, 0.005], [0.069, 0.02], [0.0735, 0.0215], [0.0735, 0.0235], [0.0672, 0.0225], [0.0645, 0.0065], [0.059, 0.003], [0.041, 0.003], [0.037, 0.0095], [0.027, 0.0095], [0.023, 0.0025], [0, 0.0025]], 56).translate(pan[0], pan[1] - 0.003, pan[2]),
    soft((() => { const s = new THREE.Shape(), e = 0.011 - pan[2]; s.absarc(0, 0, 0.062, PI * 0.92, PI * 2.08, false); s.bezierCurveTo(0.066, 0.05, 0.074, e - 0.03, 0.084, e); s.lineTo(-0.074, e); s.bezierCurveTo(-0.068, e - 0.03, -0.066, 0.05, -0.0605, 0.0155); return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 24 }).rotateX(PI / 2).translate(pan[0], pan[1] - 0.0035, pan[2]) })()),
    soft((() => { const s = new THREE.Shape(); s.moveTo(-0.074, pan[1] - 0.008); s.lineTo(0.084, pan[1] - 0.008); s.bezierCurveTo(0.09, pan[1] + 0.03, 0.105, -0.02, 0.13, 0.0); s.lineTo(-0.1, 0.0); s.bezierCurveTo(-0.085, -0.02, -0.078, pan[1] + 0.03, -0.074, pan[1] - 0.008); const o = new THREE.Path(); o.absellipse(0.005, (pan[1] - 0.02) / 2, 0.026, 0.014, 0, 2 * PI, true); s.holes.push(o); return new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2, curveSegments: 18 }).translate(pan[0], 0, 0.009) })()),
    soft((() => { const s = new THREE.Shape(); s.moveTo(0.058, pan[1] - 0.004); s.lineTo(0.074, pan[1] + 0.014); s.bezierCurveTo(0.08, pan[1] + 0.04, 0.09, -0.03, 0.1, -0.026); s.lineTo(0.15, -0.026); s.bezierCurveTo(0.14, pan[1] + 0.03, 0.12, pan[1], 0.058, pan[1] - 0.008); return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 14 }).translate(pan[0], 0, pan[2] - 0.02) })()),
  ])
  const armBushRubber = slant(bu.rubber), armBushSteel = merge([slant(bu.steel), slant(merge([place(bolt(0.006, 0.08), [0, 0.038, 0]), place(bolt(0.006), [0, -0.038, 0], [0, -1, 0])]))])
  // body bracket: two cheeks either side of the bush, a low web between them in front, under the rail's end, open to the rear for the arm, and a flange up against the rear rail's underside (DRAWING 13601-04; sizes EST; rail heights from its builder)
  const under = (x: number) => (x > -0.85 ? 0.35 - ((x + 0.85) / 0.03) * 0.028 : x > -0.911 ? 0.35 + ((-0.85 - x) / 0.061) * 0.013 : 0.363), foot = (x: number) => under(PIVOT[0] + x * Math.cos(tilt)) - PIVOT[1] - 0.0035, F0 = -0.05, F1 = 0.034, FEET = [F1, 0.0185, -0.02, F0] // the rail falls away forwards, so the feet reach back
  const bracket = slant(merge([
    ...[-1, 1].map(s => bevelled([[-0.0285, -0.02], [-0.02, -0.032], [0.028, -0.032], [0.0405, -0.02], [0.0405, 0.004], ...FEET.map((x): [number, number] => [x, foot(x)])], 0.004, 0.001).rotateX(-PI / 2).translate(0, s * 0.0385 - 0.002, 0)),
    (() => { const s = new THREE.Shape([[0.0405, -0.02], [0.0405, 0.004], [0.0375, 0.004], [0.0375, -0.02]].map(p => new THREE.Vector2(...(p as [number, number])))); return new THREE.ExtrudeGeometry(s, { depth: 0.077, bevelEnabled: false }).rotateX(-PI / 2).translate(0, -0.0385, 0) })(),
    (() => { const s = new THREE.Shape([...FEET.map((x): [number, number] => [x, foot(x)]), ...[...FEET].reverse().map((x): [number, number] => [x, foot(x) + 0.0035])].map(p => new THREE.Vector2(...p))); return new THREE.ExtrudeGeometry(s, { depth: 0.086, bevelEnabled: false }).rotateX(-PI / 2).translate(0, -0.043, 0) })(),
  ])), bracketBolts = slant(merge([-0.028, 0.028].map(z => place(bolt(0.005), [F0 + 0.012, z, -foot(F0 + 0.012) + 0.003], [0, 0, 1]))))
  const hubBolts = merge(([[0.036, 0.036], [-0.046, 0.044], [0.036, -0.036], [-0.03, -0.045]] as [number, number][]).map(([x, y]) => place(bolt(0.005), [hx + x, y, hubZ - 0.079], [0, 0, -1]))) // four 10 x 1.25 mm (MANUAL)
  const damperBolt = merge([place(bolt(0.005, 0.05), [low[0], low[1], low[2] - 0.0255], [0, 0, -1]), place(bolt(0.005), [low[0], low[1], low[2] + 0.0255], [0, 0, 1])])
  // ----- hub unit on its spindle, wheel axes (page 32511) -----
  const spindle = merge([bevelled([[-0.05, 0.046], [-0.052, -0.02], [-0.03, -0.05], [0.03, -0.05], [0.046, -0.03], [0.044, 0.042], [0.0, 0.05]], 0.01, 0.002).translate(0, 0, -0.07), latheZ([[0.034, -0.06], [0.034, -0.054], [0.0205, -0.05], [0.0165, -0.045], [0.0145, 0.02], [0, 0.02]], 36)])
  const hub = merge([latheZ([[0.0175, -0.046], [0.0355, -0.046], [0.0365, -0.043], [0.0365, 0.0], [0.034, 0.026], [0.04, 0.034], [0.064, 0.038], [0.066, 0.04], [0.066, FACE - 0.0065], [0.028, FACE - 0.0062], [0.028, FACE + 0.008], [0.024, FACE + 0.009]], 52), ...studs(0.038)])
  const cap = latheZ([[0, 0.0625], [0.012, 0.0622], [0.021, 0.059], [0.024, 0.053], [0.0252, 0.052], [0.0252, 0.05]], 36).translate(0, 0, FACE - 0.045)
  // EST, all of it: the disc car's guard is in none of our drawings. Like the front one it leaves the caliper free, whose carrier is drawn below
  const TURN = 1.62
  const shield = merge([...guard([[0.036, -0.056], [0.06, -0.055], [0.074, -0.024 + OUT_R], [0.112, -0.021 + OUT_R], [0.1185, -0.0225 + OUT_R], [0.119, -0.027 + OUT_R], [0.118, -0.027 + OUT_R], [0.1172, -0.0235 + OUT_R], [0.112, -0.0222 + OUT_R], [0.0732, -0.0252 + OUT_R], [0.0592, -0.0562], [0.036, -0.0572]], PI / 2 + TURN, 0.82, 56), latheZ([[0.036, -0.0572], [0.06, -0.0562], [0.06, -0.055], [0.036, -0.056], [0.036, -0.0572]], 40)])

  // ----- rear caliper (EST; behind the axle) -----
  const spin = (g: G) => g.rotateZ(TURN).translate(0, 0, OUT_R), zi = D0R - CAR.rearDiscT / 2, zo = D0R + CAR.rearDiscT / 2, lin = 0.0085, bi = zi - lin - 0.005, bo = zo + lin + 0.005
  const carrier = spin(merge([bevelled([[-0.052, 0.062], [0.052, 0.062], [0.057, 0.1], [0.056, 0.13], [0.041, 0.132], [0.04, 0.096], [-0.04, 0.096], [-0.041, 0.132], [-0.056, 0.13], [-0.057, 0.1]], 0.01, 0.002).translate(0, 0, bi - 0.013), ...[-1, 1].flatMap(s => [rbox(0.014, 0.018, bo - bi + 0.02, 0.0035).translate(s * 0.0495, 0.1295, (bi + bo) / 2 - 0.002), rbox(0.014, 0.042, 0.009, 0.003).translate(s * 0.0495, 0.113, bo), cyl(0.0078, 0.03, 20).rotateX(PI / 2).translate(s * 0.05, 0.117, bi - 0.022)]), rbox(0.092, 0.01, 0.008, 0.0025).translate(0, 0.0925, bo + 0.001)]))
  const body = spin(soft(merge([(() => { const g = bevelled([[-0.036, -0.036], [0.036, -0.036], [0.038, 0.02], [-0.038, 0.02]], 0.009, 0.0022).rotateX(PI / 2).translate(0, 0.146, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - 2.6 * p.getX(i) ** 2); g.computeVertexNormals(); return g })(),
    lathe([[0, 0], [0.018, 0], [0.022, 0.005], [0.0235, 0.012], [0.0235, 0.041], [0.0205, 0.042]], 40).rotateX(PI / 2).translate(0, 0.104, bi - 0.0445), bevelled([[-0.034, 0.108], [0.034, 0.108], [0.034, 0.138], [-0.034, 0.138]], 0.02, 0.003).translate(0, 0, bi - 0.022), bevelled([[-0.034, 0.088], [0.034, 0.088], [0.036, 0.142], [-0.036, 0.142]], 0.009, 0.0025).translate(0, 0, bo + 0.0006), ...[-1, 1].map(s => rbox(0.026, 0.016, 0.008, 0.003).translate(s * 0.045, 0.117, bi - 0.047)), cyl(0.012, 0.016, 24).rotateX(PI / 2).translate(0, 0.104, bi - 0.051), rbox(0.012, 0.03, 0.02, 0.003).translate(-0.027, 0.118, bi - 0.045)])))
  const pins = spin(merge([-1, 1].map(s => place(bolt(0.004, 0.03), [s * 0.05, 0.117, bi - 0.0515], [0, 0, -1])))), pinBoots = spin(merge([-1, 1].map(s => place(bellows(0.007, 0.0064, 0.01, 2, 0.0015, 18), [s * 0.05, 0.117, bi - 0.036], [0, 0, -1]))))
  const pad = (d: number) => ({ lin: spin(bevelled(padShape(0.035, 0.083, 0.117, 0), lin, 0.001).translate(0, 0, d > 0 ? zo : zi - lin)), back: spin(bevelled(padShape(0.037, 0.082, 0.1185, 0.004), 0.005, 0.0006).translate(0, 0, d > 0 ? zo + lin : bi)) })
  // bleed screw and its cap: the UK parts list has one of each a side (43352-SM4-951, 43353-SD5-003). Place EST: near the highest point of the bore, where air gathers, beside the lever
  const bleed = spin(merge([cyl(0.0048, 0.009, 6).translate(0, 0.0045, 0), cyl(0.0032, 0.014, 12).translate(0, 0.0155, 0)]).rotateX(-PI / 2).translate(0.021, 0.1295, bi - 0.0195)), bleedCap = spin(cyl(0.005, 0.01, 16).rotateX(-PI / 2).translate(0.021, 0.1295, bi - 0.038))
  // handbrake lever, turning on the back of the caliper; local origin on its shaft
  const LEVER: V3 = [0, 0.104, bi - 0.062 + OUT_R], lever = merge([bevelled([[-0.011, -0.012], [0.01, -0.012], [0.012, 0.008], [0.048, 0.018], [0.05, 0.028], [0.04, 0.03], [-0.006, 0.013]], 0.005, 0.001).translate(0, 0, -0.0025), place(bolt(0.004), [0, 0, -0.0035], [0, 0, -1])])
  const leverSpring = spin(spring(0.0135, 0.0013, 3.5, 0.011, 0, 6).rotateX(PI / 2).translate(0, 0.104, bi - 0.0595))
  const CABLE: V3 = [0.044, 0.022, -0.005]
  // Handbrake cable's rear end. PHOTO (ABS K17262, K17263, the rear-disc cables): sheath, plated ferrule with a hexagon, rubber bellows, then a flat steel eye; from the sheath to the eye's far end about nine times the sheath's width.
  // `cableEnd` is fixed, +y from chassis/cable.ts SHEATH_END towards the released lever; `cableEye` starts at the lever's pin and runs back along the cable; `cableBoot` is 1 long and stretched between them.
  const at0 = new THREE.Vector3(...CABLE).add(new THREE.Vector3(LEVER[0], LEVER[1], 0)).applyAxisAngle(new THREE.Vector3(0, 0, 1), TURN).setZ(LEVER[2] + CABLE[2]), cableRest = at0.distanceTo(new THREE.Vector3(...SHEATH_END)), stiff = cableRest - BOOT_L
  const cableEnd = merge([cyl(SHEATH, stiff - 0.03, 14).translate(0, (stiff - 0.03) / 2, 0)]), cableFerrule = merge([lathe([[0.0056, stiff - 0.042], [0.0056, stiff - 0.02], [0.0075, stiff - 0.0195], [0.0075, stiff - 0.018], [0.0052, stiff - 0.0175], [0.0052, stiff + 0.001], [0.002, stiff + 0.001]], 18), cyl(0.0082, 0.008, 6).translate(0, stiff - 0.012, 0),
    // spring clip that holds the ferrule, UK parts list 42514-SEL-T01, one a side; place EST
    ...[-1, 1].map(s => rbox(0.0016, 0.0022, 0.019, 0.0005, 1).translate(s * 0.0062, stiff - 0.031, 0)), rbox(0.014, 0.0022, 0.0016, 0.0005, 1).translate(0, stiff - 0.031, 0.0095)])
  const cableEye = (() => { // flat eye on the lever's pin, beside the lever
    const R0 = 0.0066, s = new THREE.Shape(); s.moveTo(0.0032, 0.022); s.lineTo(-0.0032, 0.022); s.lineTo(-R0, 0.011); s.lineTo(-R0, 0); s.absarc(0, 0, R0, PI, 2 * PI, false); s.lineTo(R0, 0.011); s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, 0.0034, 0, 2 * PI, true) as THREE.Path)
    return new THREE.ExtrudeGeometry(s, { depth: 0.0026, bevelSize: 0.0004, bevelThickness: 0.0004, bevelOffset: -0.0004, bevelSegments: 1, curveSegments: 8 }).translate(0, 0, -0.0013) })()
  const cableBoot = lathe([[0.0022, 0], [0.0058, 0.005], [0.0066, 0.06], [0.0066, 0.13], [0.0052, 0.17], ...Array.from({ length: 7 }, (_, i): P2[] => [[0.0048, 0.2 + i * 0.09], [0.0074, 0.245 + i * 0.09]]).flat(), [0.0048, 0.83], [0.0062, 0.86], [0.0062, 1], [0.0045, 1]], 20), leverPin = merge([cyl(0.0032, 0.0085, 14).translate(0, 0.0012, 0), cyl(0.0052, 0.0014, 16).translate(0, -0.0029, 0)]).rotateX(PI / 2).translate(...CABLE)
  // ----- damper (page 19102) and spring (page 56301) -----
  const DL = len(DAMPER_LOW, DAMPER_TOP), eye = bush(0.0175, 0.0055, 0.034), damperBody = merge([lathe([[0, 0.016], [0.016, 0.018], [0.0205, 0.026], [0.0205, 0.262], [0.017, 0.266], [0.0066, 0.267]], 32), lathe([[0.0148, -0.015], [0.0178, -0.015], [0.0178, 0.015], [0.0148, 0.015], [0.0148, -0.015]], 32).rotateX(PI / 2), eye.steel.rotateX(PI / 2)]), damperEye = eye.rubber.rotateX(PI / 2)
  const damperRod = cyl(0.0062, ROD.rear, 18).translate(0, -ROD.rear / 2, 0), cover = lathe([[0.007, -0.03], [0.021, -0.031], [0.025, -0.036], [0.0252, -0.072], [0.0272, -0.076], [0.0272, -0.185], [0.0258, -0.185], [0.0258, -0.078], [0.007, -0.034]], 36)
  const damperCushion = merge([lathe([[0.007, -0.024], [0.024, -0.024], [0.026, -0.018], [0.0235, -0.012], [0.026, -0.006], [0.007, -0.002]], 32), lathe([[0.007, 0.003], [0.029, 0.003], [0.03, 0.01], [0.025, 0.017], [0.013, 0.02], [0.007, 0.02]], 32)]), damperNut = merge([cyl(0.025, 0.002, 32).translate(0, 0.0215, 0), cyl(0.0125, 0.003, 24).translate(0, 0.024, 0), cyl(0.0088, 0.009, 6).translate(0, 0.03, 0), cyl(0.005, 0.05, 16).translate(0, 0.016, 0), cyl(0.02, 0.0025, 28).translate(0, -0.026, 0)])
  const { outer, wire, turns, length: SH } = SPRING, coil = spring((outer - wire) / 2, wire / 2, turns, SH, 0, 10, 0.76), cushLow = lathe([[0.029, 0], [0.058, 0], [0.0605, 0.004], [0.059, CUSHION + 0.004], [0.054, CUSHION + 0.0035], [0.05, CUSHION], [0.031, CUSHION], [0.029, 0]], 48)
  // rubber seat with a shoulder that locates the top coil, stepped as drawn
  const cushTop = lathe([[0.036, 0.002], [0.06, 0.002], [0.0635, -0.002], [0.0635, -0.008], [0.06, -CUSHION], [0.0465, -CUSHION], [0.0455, -0.017], [0.0425, -0.017], [0.036, -0.004], [0.036, 0.002]], 48) // a ring in the body's cup, round its boss for hole s
  // ----- brake pipe on the arm, in arm axes. Clips and route follow the drum car's drawing (13601-03); the flexible end to the sliding caliper is EST -----
  const wa = (x: number, y: number, z: number): V3 => [hx + x, RW[1] - PIVOT[1] + y, hubZ + z], port = wa(-0.117, -0.033, bi - 0.058 + OUT_R)
  const pipe = tube([LINE_START, [-0.09, 0.0445, -0.029], [-0.12, 0.058, -0.017], [-0.17, 0.063, -0.008], [-0.25, 0.054, 0.007], [-0.3, 0.047, 0.014], [-0.318, 0.056, 0.017]], 0.0028, 70, 8, 0.3)
  const lineHose = tube([[-0.318, 0.056, 0.017], [-0.336, 0.078, 0.02], [-0.375, 0.094, 0.028], [-0.43, 0.092, 0.044], [-0.482, 0.08, port[2] - 0.006], [-0.505, 0.046, port[2]], [-0.51, 0.005, port[2]], [-0.504, -0.02, port[2]], [port[0] - 0.016, port[1], port[2]]], 0.0048, 72, 10) // round behind the handbrake lever, clear of its whole swing, into the union from the rear
  const lineFit = merge([place(cyl(0.0052, 0.013, 6), [LINE_START[0] - 0.003, LINE_START[1] + 0.001, LINE_START[2]], [-0.9, 0.4, 0]), rbox(0.004, 0.026, 0.022, 0.001, 1).translate(LINE_START[0] + 0.004, LINE_START[1], LINE_START[2] + 0.004), place(cyl(0.0068, 0.014, 6), [-0.32, 0.058, 0.0172], [-0.6, 0.75, 0.1]), rbox(0.022, 0.003, 0.03, 0.001, 1).translate(-0.316, 0.05, 0.026), rbox(0.003, 0.016, 0.016, 0.001, 1).translate(-0.306, 0.042, 0.036),
    ...[[-0.13, 0.0575, -0.012], [-0.23, 0.055, 0.004]].map(p => rbox(0.012, 0.009, 0.02, 0.002, 1).translate(p[0], p[1], p[2] + 0.006))])
  // the hose's end is bolted to the caliper and slides with it: in wheel axes, without the wheel's 1 degree of camber
  const union = merge([cyl(0.0095, 0.008, 22).rotateX(PI / 2).translate(...port), place(bolt(0.005, 0.02), [port[0], port[1], port[2] - 0.0045], [0, 0, -1]), cyl(0.0052, 0.016, 14).rotateZ(PI / 2).translate(port[0] - 0.014, port[1], port[2])]).translate(-hx, PIVOT[1] - RW[1], -hubZ).rotateX(PI / 180)
  // ----- cross beam's middle part and its weight, in axes from the middle of the pivot line, arms level -----
  const beam = beamMiddle()
  // DRAWING 22501: the weight hangs between two hooks inside the channel; two 6 mm studs go down through its floor, nuts underneath. EST: sizes, and its place 120 mm left of the middle
  const WX = -0.074, WY = SEC.floor + SEC.t, massDamper = rbox(0.05, 0.034, 0.118, 0.005).translate(WX + 0.0085, WY + 0.026, 0)
  const massBracket = merge([-1, 1].flatMap(s => [rbox(0.032, 0.046, 0.003, 0.001, 1).translate(WX, WY + 0.023, s * 0.063), rbox(0.032, 0.003, 0.02, 0.001, 1).translate(WX, WY + 0.0445, s * 0.0545), rbox(0.032, 0.003, 0.03, 0.001, 1).translate(WX, WY + 0.0017, s * 0.078), place(bolt(0.003, 0.014), [WX - 0.004, WY + 0.0032, s * 0.081]), place(bolt(0.003), [WX - 0.004, WY - 0.0032, s * 0.081], [0, -1, 0])]))
  return { pipe, lineHose, lineFit, union, bracketBolts, arm, armBushRubber, armBushSteel, bracket, hubBolts, damperBolt, spindle, hub, cap, shield, ...disc(CAR.rearDiscD / 2, CAR.rearDiscT, DR, false, 0.92), screws: merge(flatScrews.map(g => g.clone())), carrier, body, bleed, bleedCap, pins, pinBoots, inner: pad(-1), outer: pad(1), lever: merge([lever, leverPin]), leverSpring, cableEnd, cableFerrule, cableEye, cableBoot, EYE, LEVER, CABLE, TURN, damperBody, damperEye, damperRod, cover, damperCushion, damperNut, coil, cushLow, cushTop, beam, massDamper, massBracket, DL, SH }
}

/**
 * Body end of the front brake hose, right side, body axes: metal block on a three-hole plate. DRAWING (SAA2E00D143...KBAD01 to 03, 07): layout, slope of the plate and one
 * 8 mm and two 6 mm bolts. PHOTO of the replacement hose (ABS SL 5972), scaled on its 547 mm: block about 27 x 31 mm, crimped collar 20 mm. Depths and the stand-off from the wall EST.
 */
export function buildHoseEnd() {
  const { x, y, z } = UNION, cy = y + 0.0175, face = z - 0.01, [cx, ch] = [x - 0.004, cy + 0.004], F: [number, number] = [cx + 0.034, ch + 0.019], B: [number, number] = [cx - 0.023, ch - 0.021]
  const block = merge([
    rbox(0.031, 0.027, 0.02, 0.0012).translate(x, cy, z), cyl(0.0062, 0.005, 16).translate(x, y + 0.002, z), cyl(0.0072, 0.02, 20).translate(x, y - 0.01, z), ...[0.003, 0.0095, 0.016].map(d => cyl(0.008, 0.0032, 20).translate(x, y - d, z)),
    cyl(0.0042, 0.0012, 18).rotateX(PI / 2).translate(cx, ch, z + 0.0102), cyl(0.0032, 0.0012, 14).rotateX(PI / 2).translate(cx + 0.013, ch, z + 0.0102), // end of the 8 mm bolt, and the locating pin
  ])
  const sh = new THREE.Shape(), a = Math.atan2(F[1] - B[1], F[0] - B[0]), R = 0.0105, nx = -Math.sin(a), ny = Math.cos(a)
  sh.absarc(F[0], F[1], R, a - PI / 2, a + PI / 2, false); sh.lineTo(cx + nx * 0.013, ch + ny * 0.013); sh.absarc(B[0], B[1], R, a + PI / 2, a + PI * 1.5, false); sh.lineTo(cx - nx * 0.02, ch - ny * 0.02); sh.closePath()
  const plate = new THREE.ExtrudeGeometry(sh, { depth: 0.0026, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, face - 0.0026)
  const bolts = merge([F, B].map(p => place(bolt(0.003), [p[0], p[1], face], [0, 0, 1])))
  // body bracket: a pad under each bolt with legs back to the wheel well's wall at z 0.456
  const pad = face - 0.0028, bracket = merge([F, B].flatMap(p => [rbox(0.022, 0.022, 0.0024, 0.001, 1).translate(p[0], p[1], pad - 0.0012), rbox(0.022, 0.0024, pad - 0.455, 0.001, 1).translate(p[0], p[1] + (p === F ? 0.0098 : -0.0098), (pad + 0.455) / 2)]))
  return { block, plate, bolts, bracket }
}

/** Rear subframe bolts: point e of the frame chart, 316 behind the front line and 738 apart (CHART), 11 mm holes so 10 mm bolts; height EST */
/** Bracket of the arm's rear bush: its bolt into the body, the frame chart's unnamed point f2 (246 behind the line, 22 below the base line), and the locating hole behind it (chart point e). */
const SUB_REAR = (s: number): V3 => [0.979, 0.2065, s * 0.385]
/**
 * Tray in the subframe that the rear engine mount hangs into (engine/bolton/mountsShape). DRAWING (page J201707): tray with one rounded end ahead of the rack's posts, and a slot in its floor
 * for the mount's bolt from below. Floor height: 0.165 +-0.02 off the side of a rack post; 0.19 suits the depth of the mount's housing in its own drawing (KAAD17). Outline EST.
 */
export const TRAY = { x0: 1.045, x1: 1.118, z0: -0.138, z1: -0.042, floor: 0.19, slot: [1.08, -0.092] } as const
const trayLine = (d: number) => { const s = new THREE.Shape(), { x0, x1, z0, z1 } = TRAY, a = x0 - d, b = x1 + d, c = -z1 - d, e = -z0 + d, r = 0.028 + d, q = 0.006 + d; s.moveTo(a + q, c); s.lineTo(b - q, c); s.absarc(b - q, c + q, q, -PI / 2, 0, false); s.lineTo(b, e - r); s.absarc(b - r, e - r, r, 0, PI / 2, false); s.lineTo(a + r, e); s.absarc(a + r, e - r, r, PI / 2, PI, false); s.lineTo(a, c + q); s.absarc(a + q, c + q, q, PI, 1.5 * PI, false); return s } // x forward, y to the car's left
function tray(): G[] {
  const T = 0.003, wall = trayLine(T), floor = trayLine(T), sl = new THREE.Path(), [sx, sz] = TRAY.slot, w = 0.009, ex = (s: THREE.Shape, y: number, h: number) => new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 12 }).rotateX(-PI / 2).translate(0, y, 0)
  wall.holes.push(new THREE.Path(trayLine(0).getPoints(12).reverse())); sl.absarc(sx + w, -sz, 0.008, -PI / 2, PI / 2, false); sl.absarc(sx - w, -sz, 0.008, PI / 2, 1.5 * PI, false); floor.holes.push(sl)
  return [ex(wall, TRAY.floor, 0.2405 - TRAY.floor), ex(floor, TRAY.floor - T, T)]
}
/** Right half of the subframe's outline, from the rear edge's middle round to the front edge's. PHOTO as for the arm: both sides traced at y 0.2 and averaged; they agree within about 8 mm. */
const REAR_EDGE: P2[] = [[0.945, 0], [0.945, 0.081], [0.939, 0.11], [0.926, 0.151], [0.91, 0.202], [0.899, 0.241], [0.8955, 0.2715]], FRONT_EDGE: P2[] = [[1.263, 0.25], [1.251, 0.246], [1.2175, 0.21], [1.183, 0.1775], [1.1605, 0.148], [1.153, 0.122], [1.1495, 0.1], [1.156, 0.072], [1.162, 0.05], [1.157, 0.028], [1.15, 0]]
/** Raised shoulder from the rear corner to the front bush's mounting, PHOTO */
const SHOULDER: P2[] = [[0.965, 0.236], [1.0, 0.247], [1.05, 0.252], [1.095, 0.268], [1.125, 0.29], [1.16, 0.3]]
const SIDE: P2[] = [[0.935, 0.272], [0.985, 0.264], [1.04, 0.272], [1.072, 0.284], [1.0905, 0.317], [1.123, 0.331], [1.146, 0.35], [1.15, 0.376], [1.179, 0.382], [1.1815, 0.35], [1.183, 0.32], [1.235, 0.32], [1.239, 0.35], [1.24, 0.388], [1.262, 0.391], [1.267, 0.355], [1.269, 0.315], [1.2705, 0.28]]
/** Front subframe with the bar clamps. Car axes, whole width. Outline, slots and holes PHOTO, as above; clamps, rack bed and tray DRAWING (page J201707); heights EST, set by the rack above, the gearbox casing over the front edge and the ground. Front bolts 14 x 1.5 mm (MANUAL) at the chart's unnamed point f1. */
export function buildSubframe() {
  const [ax, ay, az] = ARM, [rx, ry, rz] = ARM_REAR, both = (f: (s: number) => G[]) => [-1, 1].flatMap(f), half = [...REAR_EDGE, ...SIDE, ...FRONT_EDGE], outline = curve([...half, ...half.slice(1, -1).reverse().map(([x, z]): P2 => [x, -z])], 300, 0.4)
  const slot = (s: number): P2[] => { const o: P2[] = [], r = 0.0105; for (let i = 0; i <= 8; i++) { const q = (i / 8) * PI; o.push([1.052 + r * Math.cos(q), s * (0.226 + r * Math.sin(q))]) } for (let i = 0; i <= 8; i++) { const q = PI + (i / 8) * PI; o.push([1.052 + r * Math.cos(q), s * (0.158 + r * Math.sin(q))]) } return o }
  const { x0, x1, z0, z1 } = TRAY, sunk = (x: number, z: number) => Math.min(x - x0, x1 - x, z - z0, z1 - z), T = trayLine(0.0025).getPoints(12).map((p): P2 => [p.x, -p.y]), [tx, tz] = TRAY.slot
  const holes = [slot(1), slot(-1), ring(1.07, 0, 0.009, 0.009, 16) /* PHOTO: in the middle, where a trolley jack goes (data/jacking.ts) */, ...[1, -1].flatMap(s => [ring(1.139, s * 0.2475, 0.0155, 0.0155, 24), ring(1.0035, s * 0.214, 0.0068, 0.0068, 12), ring(1.01, s * 0.181, 0.0055, 0.0055, 12)])]
  const rear = (x: number, z: number) => 1 - smooth((away(x, Math.abs(z), REAR_EDGE) - 0.026) / 0.013), front = (x: number, z: number) => 1 - smooth((away(x, Math.abs(z), FRONT_EDGE) - 0.021) / 0.01), arms = (x: number, z: number) => smooth((x - 1.15) / 0.02) * smooth((Math.abs(z) - 0.262) / 0.02)
  const low = (x: number, z: number, d: number) => {
    const a = Math.abs(z), r = rear(x, z), f = front(x, z), step = smooth((x - 1.08 - 0.035 * smooth((a - 0.19) / 0.05)) / 0.016) // the front part of the pan lies lower, behind a curved step
    const rib = 0.007 * (1 - smooth((Math.abs(x - 1.018) - 0.003) / 0.013)) * (1 - smooth((a - 0.17) / 0.04)) + 0.0065 * (1 - smooth((away(x, a, SHOULDER) - 0.004) / 0.016)) * smooth((d - 0.004) / 0.012), rim = 0.007 * (1 - smooth(d / 0.009)), round = 0.004 * (1 - smooth((Math.hypot(x - 1.139, a - 0.2475) - 0.016) / 0.008)), seat = 0.004 * (1 - smooth((Math.hypot(x - 1.2455, a - 0.2925) - 0.017) / 0.007))
    return (0.196 - 0.0095 * step - rib) * (1 - r) * (1 - f) + 0.212 * r + 0.1885 * f * (1 - r) + rim * (1 - r) * (1 - f) + round - seat
  }
  const high = (x: number, z: number, d: number) => {
    const r = rear(x, z), f = front(x, z), nose = smooth((x - 1.127) / 0.016) * (1 - arms(x, z)) // it drops ahead of the rack, under the gearbox
    const h = 0.241 * (1 - nose) + 0.194 * nose, k = Math.max(r, f * (1 - 0)), e = 0.216 * r + 0.194 * (1 - r), flat = h * (1 - k) + e * k
    return Math.max(low(x, z, d) + 0.003, flat - 0.012 * (1 - smooth(d / 0.012)) * (1 - k))
  }
  const spots = (l: P2[], inset: number, y: number) => new THREE.CatmullRomCurve3(l.map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(9).slice(1, -1).flatMap(p => [-1, 1].map(s => cyl(0.0048, 0.0012, 10, 0.0036).translate(p.x + inset, y, s * p.z))) // spot welds of the two halves
  const sheet = pressing(outline, [...holes, T], 0.007, low, high)
  const body = merge([
    sheet, ...tray(), ...spots(REAR_EDGE, 0.013, 0.2114), ...spots(FRONT_EDGE.slice(2), -0.011, 0.1879),
    ...both(s => [
      // horns up to the front bolts
      sweep([[1.1, 0.222, s * 0.29], [1.13, 0.236, s * 0.37], [1.155, 0.262, s * 0.425], [1.166, 0.288, s * 0.452]], t => [0.052 - 0.012 * t, 0.032 - 0.012 * t], 18, 0.0075), cyl(0.021, 0.012, 28).translate(1.166, 0.294, s * 0.4565),
      // clevis for the lower arm's front bush
      ...[-1, 1].map(k => { const g = bevelled([[-0.055, -0.014], [-0.03, -0.022], [0.02, -0.026], [0.029, 0.004], [0.012, 0.03], [-0.055, 0.03]], 0.0045, 0.001).translate(0, 0, -0.00225).rotateY(-PI / 2); return (s < 0 ? mirror(g) : g).translate(ax + k * 0.0275, ay, s * az) }), rbox(0.056, 0.036, 0.005, 0.002).translate(ax, ay + 0.004, s * 0.317),
      cyl(0.0165, 0.004, 28).translate(1.2455, 0.183, s * 0.2925)]),
  ])
  // aluminium bracket of each arm's rear bush, bolted to the body and to the subframe (PHOTO for its plan; heights and thickness EST)
  const flat = (pts: P2[], hs: [number, number, number][], y0: number, y1: number) => { const g = new THREE.Shape(curve(pts, 60).map(([x, z]) => new THREE.Vector2(x, -z))), e = 0.002; for (const [x, z, r] of hs) g.holes.push(new THREE.Path().absarc(x, -z, r, 0, 2 * PI, true) as THREE.Path); return new THREE.ExtrudeGeometry(g, { depth: y1 - y0 - 2 * e, bevelSize: e, bevelThickness: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 14 }).rotateX(-PI / 2).translate(0, y0 + e, 0) }
  const ear: P2[] = [[0.93, 0.345], [0.905, 0.352], [0.895, 0.368], [0.902, 0.388], [0.939, 0.402], [0.985, 0.402], [0.997, 0.39], [0.991, 0.374], [0.971, 0.368], [0.961, 0.352]], leg: P2[] = [[0.918, 0.318], [0.922, 0.28], [0.936, 0.245], [0.955, 0.236], [0.97, 0.248], [0.982, 0.268], [1.02, 0.27], [1.072, 0.268], [1.091, 0.28], [1.09, 0.298], [1.073, 0.304], [1.02, 0.297], [0.985, 0.296], [0.965, 0.308]]
  // the outer part's top meets the body at 22 below the chart's base line, y 0.218 (CHART, f2); its bolt goes through 2 mm of sheet and a 12 mm nut (EST).
  // the hole in its tail is point e of the frame chart, "for sub-frame", 316 behind the line and 738 apart. The tip gives way where the rail's underside comes down behind it (EST)
  const tail = (g: G) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.min(0, RAIL.low(p.getX(i)) - 0.0015 - 0.218)); g.computeVertexNormals(); return g }
  const oneBrace = merge([lathe([[0.0305, -0.025], [0.0355, -0.025], [0.037, -0.022], [0.037, 0.022], [0.0355, 0.025], [0.0305, 0.025], [0.0305, -0.025]], 44).rotateZ(PI / 2).translate(rx, ry, rz), tail(flat(ear, [[0.909, 0.369, 0.0055]], 0.2065, 0.218)), flat(leg, [], 0.18, 0.1905),
    cyl(0.0125, 0.02, 24).translate(0.952, 0.2, 0.253), cyl(0.0125, 0.008, 24).translate(1.075, 0.192, 0.287)])
  const brace = merge([oneBrace, mirror(oneBrace.clone())])
  const bolts = merge(both(s => [place(bolt(0.007, 0.05), [1.166, 0.287, s * 0.4565], [0, -1, 0]), place(bolt(0.007, 0.03), SUB_REAR(s), [0, -1, 0]), place(bolt(0.006, 0.02), [0.952, 0.18, s * 0.253], [0, -1, 0]), place(bolt(0.006, 0.02), [1.075, 0.18, s * 0.287], [0, -1, 0]), place(bolt(0.007, 0.03), [1.2455, 0.181, s * 0.2925], [0, -1, 0]), ...[-0.023, 0.023].map(x => bolt(0.004).translate(BAR[0] + x + 0.001 * Math.sign(x), BAR[1] - 0.0175, s * 0.298))]))
  const bushes = merge(both(s => [new THREE.ExtrudeGeometry(new THREE.Shape().absarc(0, 0, 0.0165, 0, PI, false).lineTo(-0.0165, -0.022).lineTo(0.0165, -0.022) as THREE.Shape, { depth: 0.034, bevelEnabled: false, curveSegments: 16 }).translate(BAR[0], BAR[1], s * 0.298 - 0.017)]))
  const straps = merge(both(s => { const g = new THREE.Shape(); g.moveTo(0.0335, -0.018); g.lineTo(0.0195, -0.018); g.lineTo(0.0195, 0); g.absarc(0, 0, 0.0195, 0, PI, false); g.lineTo(-0.0195, -0.018); g.lineTo(-0.0335, -0.018); g.lineTo(-0.0335, -0.0205); g.lineTo(-0.017, -0.0205); g.lineTo(-0.017, 0); g.absarc(0, 0, 0.017, PI, 0, true); g.lineTo(0.017, -0.0205); g.lineTo(0.0335, -0.0205); g.closePath(); return [new THREE.ExtrudeGeometry(g, { depth: 0.022, bevelEnabled: false, curveSegments: 16 }).translate(BAR[0], BAR[1] + 0.0005, s * 0.298 - 0.011)] }))
  const bar = cyl(0.0105, 0.62, 16).rotateX(PI / 2).translate(...BAR), marks = merge(both(s => [cyl(0.0109, 0.008, 16).rotateX(PI / 2).translate(BAR[0], BAR[1], s * 0.3225)]))
  return { body, brace, bolts, bushes, straps, bar, marks }
}
export { STRUT_L }

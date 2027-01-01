import { use } from 'react'
import * as THREE from 'three'
import { built } from '../../perf/build'
import { ENGINE_AT } from '../../data/layout'
import { M } from '../mats'
import { Part } from '../Part'
import { CHART_BASE } from './ride'
import { heatPlates } from './heatPlates'
import { SENSORS } from './sensors'
import { floorTop, cyl, latheZ, merge, rbox, tube, type V3 } from './geo'

/**
 * Exhaust from the manifold's lower flange back, and the rear towing eye.
 * ROUTE, plan: solved from three photos of a real car from below (NHTSA test 5664, photos 26, 28 and 30; a 2007 US Fit 1.5), good to about 10 mm.
 * The catalyst lies lengthways in the middle just behind the subframe, the pipe crosses to the right ahead of the tank, runs back beside the sill and
 * passes BELOW the rear beam. Not used in the solve, but in agreement: LISTED front pipe 625 mm and centre section 1650 x 700 x 135 mm.
 * ROUTE, heights: ESTIMATED, good to about 25 mm; behind x -0.83 they rest on one photo. The middle silencer is set about 30 mm higher than solved,
 * a choice made to keep Honda's 140 mm ground clearance. The side run stays at its solved height, because the right floor rail is close above it.
 * Front pipe, catalyst and the engine's flange: Fig. 24 of the i-DSI engine paper, side view, 0.777 mm per pixel on the 134.5 mm rod. The photos move the
 * catalyst 85 mm forward of that drawing, so the front pipe's S-bend is that much shorter here.
 * The front pipe passes over the subframe and the steering rack: photos of a 1.4 i-DSI, left-hand drive, with the subframe on and off. There it crosses about 0.11 to the
 * right of the middle. On our right-hand-drive car the steering motor lies in that place, so its crossing (z about 0.01) and the sideways place of the engine's flange are
 * INFERRED from the free space left of the motor. No photo of a right-hand-drive crossing was found.
 * Pieces: photos of replacement parts for the GD 1.4 i-DSI (centre Walker 22920 and Polmo, rear Walker 22923 and Bosal 163-395); silencer sizes are scaled on
 * their listed lengths, not on the US car's, whose silencers are longer. Rear silencer 170 high instead of 190 to 205: there is no more room under the boot floor.
 * Catalyst shield: two pieces with five narrow bands and four lugs [16116201MAAD01]; its seam lies level, as on the US car in photo 26. The US car's shield also has slots, but it is a different part. Rear joint: two sprung 8 mm bolts [Honda AII 37490].
 * Tail: lift-point drawing K0041BAAD13 and two rear photos with solved cameras, which put the end of the tip at (-1.773, 0.295, 0.394) and
 * the bottom of the towing eye at (-1.752, 0.278, -0.011), within 12 mm of each other.
 */
const DIM = {
  joint: [ENGINE_AT[0] - 0.273, ENGINE_AT[1] + 0.069, ENGINE_AT[2] - 0.11] as V3, // the manifold's lower flange, moves with the engine; 11 mm ahead of Fig. 24, to clear the steering motor; z INFERRED, see above
  pipeR: 0.0195, tipR: 0.019, // 38 to 40 mm across in the part photos
  cat: { rear: [0.68, 0.195, 0] as V3, front: [0.877, 0.195, 0] as V3, r: 0.0475, shield: 0.0535, inlet: [0.9, 0.234, 0] as V3 },
  flange1: [0.571, 0.185, 0.0243] as V3, turn1: 0.56 /* radians to the right, PHOTO */, flange2: [-0.9897, 0.19, 0.3199] as V3,
  mid: { at: [0.1775, 0.19, 0.5735] as V3, len: 0.245, r: 0.0475 }, // PHOTO: front end at x 0.300
  box: { at: [-1.466, 0.33, 0.365] as V3, len: 0.312, half: [0.095, 0.082], inlet: [0, -0.05], outlet: [-0.023, 0.014] }, // inlet and outlet: height and z from its centre [Bosal end views]
  tip: [[-1.6, 0.307, 0.379], [-1.655, 0.308, 0.383], [-1.69, 0.309, 0.388], [-1.738, 0.311, 0.393], [-1.764, 0.303, 0.394], [-1.775, 0.284, 0.394]] as V3[], // PHOTO fl_rear and SE07_rear: 38 mm, end turned down so that the opening faces the road
  eye: [-1.746, 0.3115, -0.012] as V3,
}
const PI = Math.PI
/** Weathered exhaust steel: dull and slightly brown in both rear photos */
const worn = new THREE.MeshStandardMaterial({ color: '#6b655d', roughness: 0.78, metalness: 0.4 }), wornCat = new THREE.MeshStandardMaterial({ color: '#7f7a72', roughness: 0.62, metalness: 0.55, side: THREE.DoubleSide })
const weld = new THREE.MeshStandardMaterial({ color: '#4d4238', roughness: 0.7, metalness: 0.5 })
const thin = new THREE.MeshStandardMaterial({ color: '#aeb4b8', roughness: 0.42, metalness: 0.85, side: THREE.DoubleSide })

const X = new THREE.Vector3(1, 0, 0), vec = (p: V3) => new THREE.Vector3(...p)
/** Turn a piece built along +x so that it points along `d`, then put it at `at`. */
const aim = (g: THREE.BufferGeometry, d: THREE.Vector3, at: V3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(X, d.clone().normalize())).translate(...at)
/** Silencer body along x: rolled seams at both ends, dished ends, and the lengthwise lock seam on its skin. */
function can(len: number, r: number, ry: number, rz: number, seam: number) {
  const h = len / 2, k = 0.0045, m = r - 0.0035
  const body = latheZ([[0.001, -h + 0.005], [r * 0.55, -h + 0.003], [r * 0.86, -h + 0.008], [r - 0.006, -h + 0.009], [r - 0.003, -h], [r, -h + 0.0015], [r, -h + k], [m, -h + k + 0.003], [m, h - k - 0.003], [r, h - k], [r, h - 0.0015], [r - 0.003, h], [r - 0.006, h - 0.009], [r * 0.86, h - 0.008], [r * 0.55, h - 0.003], [0.001, h - 0.005]], 96).rotateY(PI / 2)
  const strip = rbox(len - 0.022, 0.0022, 0.011, 0.001).translate(0, m + 0.0003, 0).rotateX(seam)
  return merge([body, strip]).scale(1, ry / r, rz / r)
}
/** Flange plate with rounded lugs and bolt holes, facing along x. `lugs` are the angles of its bolts. */
function flange(lugs: number[], bolt: number, bore: number, t: number) {
  const s = new THREE.Shape(), n = 120, lug = 0.0115, hull = (a: number) => { // support function of the rounded outline, so the sides are straight tangents
    let q = bore + 0.0085; for (const l of lugs) q = Math.max(q, bolt * Math.cos(a - l) + lug); return q
  }
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * PI * 2, e = 1e-3, p = hull(a), d = (hull(a + e) - hull(a - e)) / (2 * e); return new THREE.Vector2(p * Math.cos(a) - d * Math.sin(a), p * Math.sin(a) + d * Math.cos(a)) })
  s.setFromPoints(pts); const hole = (x: number, y: number, r: number) => { const h = new THREE.Path(); h.absarc(x, y, r, 0, PI * 2, true); s.holes.push(h) }
  hole(0, 0, bore); for (const l of lugs) hole(bolt * Math.cos(l), bolt * Math.sin(l), 0.0052)
  return new THREE.ExtrudeGeometry(s, { depth: t - 0.0016, bevelSize: 0.0008, bevelThickness: 0.0008, bevelOffset: -0.0008, bevelSegments: 2, curveSegments: 16 }).translate(0, 0, -t / 2 + 0.0008).rotateY(PI / 2)
}
/** Bolted joint along x: two plates, the gasket between them, bolts with nuts, and coil springs where asked. */
function joint(lugs: number[], bolt: number, bore: number, sprung: boolean) {
  // after rotateY(PI / 2) a point (x, y) of the plate lies at (y, -x) in (y, z)
  const at = (g: THREE.BufferGeometry, l: number) => g.translate(0, bolt * Math.sin(l), -bolt * Math.cos(l)), lie = (g: THREE.BufferGeometry, x: number) => g.rotateZ(PI / 2).translate(x, 0, 0), gap = sprung ? 0.0065 : 0.0022, fit = DIM.pipeR + 0.0004
  const plates = merge([flange(lugs, bolt, fit, 0.008).translate(gap / 2 + 0.004, 0, 0), flange(lugs, bolt, fit, 0.008).translate(-gap / 2 - 0.004, 0, 0)])
  const gasket = latheZ([[bore - 0.001, -gap / 2], [bore + 0.0065, -gap / 2], [bore + (sprung ? 0.004 : 0.0065), gap / 2], [bore - 0.001, gap / 2], [bore - 0.001, -gap / 2]], 48).rotateY(PI / 2)
  const f = gap / 2 + 0.008, L = sprung ? 0.024 : 0
  const bolts = merge(lugs.flatMap(l => [at(lie(cyl(0.004, 2 * f + L + 0.017, 14), -L / 2), l), at(lie(cyl(0.0075, 0.007, 6), f + 0.0036), l), at(lie(cyl(0.0088, 0.0016, 24), f + 0.0008), l), at(lie(cyl(0.0075, 0.007, 6), -f - L - 0.0045), l), at(lie(cyl(0.0092, 0.0016, 24), -f - L - 0.0004), l)]))
  const springs = sprung ? merge(lugs.map(l => { const n = 90, p = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * PI * 2 * 5; return new THREE.Vector3(-f - 0.0012 - (i / n) * (L - 0.0026), 0.0066 * Math.cos(a), 0.0066 * Math.sin(a)) }); return at(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 160, 0.0012, 8), l) })) : null
  return { plates, gasket, bolts, springs }
}
/** Weld bead round a pipe that runs along x. */
const bead = (r: number, seed: number) => { const g = new THREE.TorusGeometry(r, 0.0021, 8, 72).rotateY(PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getY(i)), k = 1 + 0.018 * Math.sin(a * 23 + seed) + 0.012 * Math.sin(a * 11 + seed * 2); p.setY(i, p.getY(i) * k); p.setZ(i, p.getZ(i) * k) } g.computeVertexNormals(); return g }

/** Centre section, front to back. Plan from the photos, heights ESTIMATED (see above). */
const [f1x, f1y, f1z] = DIM.flange1, [f2x, f2y, f2z] = DIM.flange2, [mx, my, mz] = DIM.mid.at, MF = mx + DIM.mid.len / 2, MR = mx - DIM.mid.len / 2
const D1 = new THREE.Vector3(Math.cos(DIM.turn1), 0.12, -Math.sin(DIM.turn1)).normalize(), off1 = (d: number): V3 => [f1x + D1.x * d, f1y + D1.y * d, f1z + D1.z * d]
export const ROUTE = {
  front: [off1(-0.004), off1(-0.028), [0.5261, 0.17, 0.0534], [0.5019, 0.157, 0.0851], [0.4898, 0.151, 0.1564], [0.4853, 0.15, 0.2482], [0.476, 0.15, 0.3401], [0.4467, 0.15, 0.431], [0.4305, 0.151, 0.4763], [0.3836, 0.16, 0.5379], [0.3532, 0.17, 0.5581], [0.325, 0.182, 0.5685], [MF - 0.006, my, mz]] as V3[],
  rear: [[MR + 0.006, my, mz], [0.02, 0.19, 0.574], [-0.0224, 0.19, 0.5746], [-0.1312, 0.188, 0.587], [-0.2305, 0.186, 0.5866], [-0.3277, 0.184, 0.5827], [-0.3917, 0.183, 0.5678], [-0.4699, 0.182, 0.5393], [-0.5166, 0.182, 0.5347], [-0.609, 0.182, 0.5343], [-0.6701, 0.181, 0.5302], [-0.7063, 0.18, 0.5212], [-0.7384, 0.179, 0.4947], [-0.7762, 0.18, 0.4553], [-0.8095, 0.182, 0.4195], [-0.8931, 0.187, 0.3633], [-0.9321, 0.189, 0.3401], [f2x + 0.004, f2y, f2z]] as V3[],
}
const [bx, by, bz] = DIM.box.at, L = DIM.box.len, [hw, hh] = DIM.box.half, BF = bx + L / 2, BR = bx - L / 2
/** S-bend into the rear silencer: level at the joint, which has to clear the rear beam on full droop, then climbing [Walker 22923 from the side]. */
export const INLET: V3[] = [[f2x - 0.004, f2y, f2z], [-1.0304, 0.192, 0.3077], [-1.0825, 0.201, 0.3055], [-1.1478, 0.233, 0.3075], [-1.2003, 0.278, 0.311], [-1.245, 0.314, 0.3138], [-1.28, 0.328, bz - 0.0505], [BF - 0.004, by + DIM.box.inlet[0], bz + DIM.box.inlet[1]]]

export const build = () => ({ G: shapes(), P: heatPlates() })
function shapes() {
  const R = DIM.pipeR, rubber = (x: number, y: number, z: number) => new THREE.TorusGeometry(0.0125, 0.0065, 10, 24).scale(1, 1.35, 1.2).translate(x, y, z)
  const rod = (pts: V3[]) => tube(pts, 0.005, 36, 10), knob = (x: number, y: number, z: number) => new THREE.SphereGeometry(0.0068, 14, 10).translate(x, y, z)
  const J1 = joint([PI / 2, (7 * PI) / 6, (11 * PI) / 6], 0.041, 0.022, false), J2 = joint([0, PI], 0.0425, 0.024, true), J0 = joint([0, PI], 0.0425, 0.024, true)
  // J0: sprung [photo of a Brazilian 1.4 i-DSI from below, where one bolt sits lower]; laid level with its springs on the engine's side to clear the motor and the bulkhead, ESTIMATED. J1: one bolt up, the other two low on each side as photo 26 shows them. J2: long side level [photo 30].
  const d2 = vec(ROUTE.rear[ROUTE.rear.length - 2]).sub(vec(INLET[1]))
  const put1 = (g: THREE.BufferGeometry) => aim(g, D1, DIM.flange1), put2 = (g: THREE.BufferGeometry) => aim(g, d2, DIM.flange2)
  const [ex, ey, ez] = DIM.eye
  // catalyst, built along +x from its rear end: outlet cone, barrel, then a skewed cone from the barrel to the incoming pipe
  const C = DIM.cat, axis = vec(C.front).sub(vec(C.rear)), CL = axis.length(), turn = new THREE.Quaternion().setFromUnitVectors(X, axis.clone().normalize()), putC = (g: THREE.BufferGeometry) => g.applyQuaternion(turn).translate(...C.rear)
  const [jx, jy, jz] = DIM.joint, front: V3[] = [DIM.joint, [jx - 0.019, jy - 0.024, jz - 0.0005], [1.07, 0.38, 0.0085], [1.035, 0.352, 0.0075], [0.995, 0.322, 0.006], [0.96, 0.293, 0.004], [0.93, 0.266, 0.002], C.inlet, [0.8885, 0.218, 0]], NF = front.length, face = vec(front[NF - 1]).sub(vec(front[NF - 2])).normalize()
  const put0 = (g: THREE.BufferGeometry) => aim(g, vec(front[1]).sub(vec(front[0])), DIM.joint)
  const cone = (() => {
    const n = 48, m = 12, p: number[] = [], uv: number[] = [], idx: number[] = [], q0 = new THREE.Quaternion().setFromUnitVectors(X, face.clone().negate()), a = new THREE.Vector3(), b = new THREE.Vector3(), r = R + 0.0014
    for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) { const t = i / m, k = t * t * (3 - 2 * t), w = (j / n) * PI * 2, c = Math.cos(w), d = Math.sin(w)
      a.set(0, d * r, c * r).applyQuaternion(q0).add(b.set(...C.inlet)); b.set(CL, d * C.r, c * C.r).applyQuaternion(turn).add(new THREE.Vector3(...C.rear)); const e = Math.sqrt(t); p.push(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * e, a.z + (b.z - a.z) * e); uv.push(t, j / n)
      if (i && j) { const g = i * (n + 1) + j; idx.push(g, g - n - 2, g - 1, g, g - n - 1, g - n - 2) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
  })()
  const cat = merge([cone, putC(latheZ([[R + 0.0014, -0.03], [R + 0.0025, -0.024], [0.03, -0.014], [0.043, -0.002], [C.r - 0.0012, 0.004], [C.r, 0.006], [C.r, 0.022], [C.r - 0.0015, 0.024], [C.r - 0.0015, CL - 0.022], [C.r, CL - 0.02], [C.r + 0.0012, CL - 0.008], [C.r + 0.0012, CL - 0.001], [C.r, CL]], 64).rotateY(PI / 2))])
  const boss = merge(Object.values(SENSORS).map(({ at, dir }) => aim(cyl(0.0125, 0.016, 28).rotateZ(PI / 2).translate(-0.006, 0, 0), vec(dir), at)))
  // two pressed halves round the barrel, short of the rear oxygen sensor, ribbed, joined by a rim on each side with two lugs [16116201MAAD01]
  const S = C.shield, half = (s: 1 | -1) => {
    const n = 150, m = 36, p: number[] = [], uv: number[] = [], idx: number[] = [], x0 = 0.022, x1 = CL - 0.006
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      const t = i / n, x = x0 + (x1 - x0) * t, u = (j / m) * 2 - 1, rim = Math.max(0, Math.abs(u) - 0.88) / 0.12, end = Math.min(1, Math.min(t, 1 - t) / 0.06), a = Math.min(1, Math.abs(u) / 0.88) * Math.sign(u) * (PI / 2)
      const wave = 0.0016 * [0.2, 0.34, 0.48, 0.62, 0.76].reduce((q, c) => q + 1 - Math.min(1, Math.max(0, (Math.abs(t - c) - 0.008) / 0.012)), 0) * end * (1 - rim) * Math.min(1, (0.88 - Math.min(0.88, Math.abs(u))) / 0.2), r = S - 0.0028 * (1 - end) + wave
      p.push(x, s * (Math.cos(a) * r + 0.0009), Math.sin(a) * r + Math.sign(u) * rim * 0.009); uv.push(t * 4, u); if (i && j) { const k = i * (m + 1) + j; idx.push(...(s > 0 ? [k, k - 1, k - m - 2, k, k - m - 2, k - m - 1] : [k, k - m - 2, k - 1, k, k - m - 1, k - m - 2])) }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
  }
  const lugAt = [[0.036, 1], [CL - 0.022, 1], [0.036, -1], [CL - 0.022, -1]], tilt = 0, shell = putC(merge([half(1), half(-1), ...lugAt.map(([x, s]) => rbox(0.022, 0.0032, 0.014, 0.0012).translate(x, 0, s * (S + 0.0105)))]).rotateX(tilt))
  const shellBolts = putC(merge(lugAt.flatMap(([x, s]) => [cyl(0.0068, 0.0055, 6).translate(x, -0.0045, s * (S + 0.012)), cyl(0.0085, 0.0014, 20).translate(x, -0.0022, s * (S + 0.012)), cyl(0.0038, 0.014, 12).translate(x, 0.001, s * (S + 0.012))])).rotateX(tilt))
  // Hangers where the photos show them, good to about 10 mm in plan. Each: rubber ring centre, hook rod from the pipe, pin rod up to the body.
  const under = (x: number, z: number) => floorTop(x, z) - 0.0015
  const HANG: { at: V3; along: 'x' | 'z'; hook: V3[]; body: V3[] }[] = [
    { at: [0.564, 0.184, 0.16], along: 'z', hook: [[0.508, 0.152, 0.15], [0.514, 0.153, 0.17], [0.532, 0.158, 0.184], [0.552, 0.165, 0.182], [0.564, 0.169, 0.172], [0.564, 0.169, 0.148]], body: [[0.564, 0.199, 0.174], [0.564, 0.199, 0.135], [0.572, 0.2, 0.126], [0.6, 0.204, 0.124], [0.61, 0.214, 0.124], [0.611, under(0.611, 0.124), 0.124]] },
    { at: [0.4345, 0.194, 0.6], along: 'z', hook: [[0.37, 0.163, 0.556], [0.392, 0.166, 0.562], [0.418, 0.172, 0.568], [0.4325, 0.178, 0.576], [0.4345, 0.179, 0.588], [0.4345, 0.179, 0.612]], body: [[0.4345, 0.209, 0.586], [0.4345, 0.209, 0.618], [0.43, 0.212, 0.627], [0.418, 0.222, 0.63], [0.412, under(0.412, 0.63), 0.63]] },
    { at: [-0.793, 0.211, 0.336], along: 'x', hook: [[-0.782, 0.185, 0.432], [-0.802, 0.187, 0.405], [-0.812, 0.191, 0.37], [-0.813, 0.195, 0.345], [-0.806, 0.196, 0.336], [-0.78, 0.196, 0.336]], body: [[-0.806, 0.226, 0.336], [-0.776, 0.226, 0.336], [-0.768, 0.231, 0.336], [-0.766, 0.25, 0.336], [-0.766, under(-0.766, 0.336), 0.336]] },
  ]
  const K1: V3 = [BR - 0.027, by + 0.032, bz - hw - 0.004], K2: V3 = [BR - 0.027, by + 0.004, bz + hw - 0.01]
  const box = DIM.box, IN = INLET[INLET.length - 1]
  return {
    front: tube(front, R, 90, 28), cat: merge([cat, boss]), shell, shellBolts,
    // short collar below the manifold's flange [Fig. 24]
    slip: tube([DIM.joint, [jx - 0.013, jy - 0.0165, jz - 0.0003], [jx - 0.03, jy - 0.0333, jz - 0.0008]], 0.0224, 24, 28),
    pipe: merge([tube([[C.rear[0] - 0.02, C.rear[1], C.rear[2]], [0.632, 0.1945, 0.001], off1(0.026), off1(0.002)], R, 40, 28), tube(ROUTE.front, R, 220, 28), tube(ROUTE.rear, R, 260, 28), tube(INLET, R, 110, 28)]),
    mid: can(DIM.mid.len, DIM.mid.r, DIM.mid.r, DIM.mid.r, -2.2).translate(mx, my, mz), barrel: can(L, 0.1, hh, hw, 2.05).translate(bx, by, bz),
    collars: merge([[MF + 0.001, my, mz], [MR - 0.001, my, mz], [BF + 0.001, IN[1], IN[2]], [BR - 0.001, by + box.outlet[0], bz + box.outlet[1]]].map(([x, y, z], i) => latheZ([[R + 0.0004, i % 2 ? -0.009 : 0.009], [R + 0.0022, i % 2 ? -0.007 : 0.007], [R + 0.0035, 0]], 36).rotateY(PI / 2).translate(x, y, z))),
    welds: merge([put1(merge([bead(R + 0.001, 5).translate(0.0105, 0, 0), bead(R + 0.001, 6).translate(-0.0105, 0, 0)])), put2(merge([bead(R + 0.001, 7).translate(0.0125, 0, 0), bead(R + 0.001, 8).translate(-0.0125, 0, 0)]))]),
    // plain pipe: open end, so the wall shows
    tail: tube(DIM.tip, DIM.tipR, 60, 28), bore: tube(DIM.tip.slice(-3).map((q, i) => (i === 2 ? [q[0] - 0.0002, q[1] - 0.0004, q[2]] : q)) as V3[], DIM.tipR - 0.002, 16, 24),
    joints: merge([put0(J0.plates), put1(J1.plates), put2(J2.plates)]), gaskets: merge([put0(J0.gasket), put1(J1.gasket), put2(J2.gasket)]), bolts: merge([put0(J0.bolts), put0(J0.springs!), put1(J1.bolts), put2(J2.bolts), put2(J2.springs!)]),
    rods: merge([
      ...HANG.flatMap(h => [rod(h.hook), knob(...h.hook[h.hook.length - 1]), rod(h.body), knob(...h.body[0])]),
      ...[K1, K2].flatMap((k, i) => { const s = i ? 1 : -1; return [rod([[BR + 0.004, k[1] - 0.012, bz + s * (hw - 0.012)], [BR - 0.007, k[1] - 0.008, bz + s * (hw - 0.009)], [BR - 0.016, k[1] - 0.001, k[2]], k]), knob(...k), rod([[k[0] + 0.004, k[1] + 0.03, k[2]], [k[0] + 0.004, k[1] + 0.04, k[2]], [k[0] + 0.004, i ? CHART_BASE + 0.189 : under(k[0] + 0.004, k[2]), k[2]]]), rbox(0.003, 0.05, 0.016, 0.001).translate(BR + 0.001, k[1] - 0.02, bz + s * (hw - 0.012))] }),
    ]),
    rubbers: merge([...HANG.map(h => (h.along === 'x' ? rubber(0, 0, 0).rotateY(PI / 2) : rubber(0, 0, 0)).translate(...h.at)), ...[K1, K2].map(k => rubber(k[0] + 0.004, k[1] + 0.015, k[2]))]),
    // bent bar, three-cornered as drawn, welded to the rear cross member
    eye: tube([[ex + 0.012, ey + 0.09, ez - 0.032], [ex, ey + 0.03, ez - 0.03], [ex - 0.004, ey - 0.012, ez - 0.022], [ex - 0.006, ey - 0.03, ez], [ex - 0.004, ey - 0.012, ez + 0.022], [ex, ey + 0.03, ez + 0.03], [ex + 0.012, ey + 0.09, ez + 0.032]], 0.0075, 60, 14),
    member: merge([rbox(0.07, 0.04, 0.96, 0.01).translate(-1.7, 0.395, 0), rbox(0.05, 0.012, 0.1, 0.004).translate(ex + 0.02, 0.372, ez)]),
  }
}
/** EST: aluminised sheet; the test car in the photos was painted over, so its plates' colour does not show. */
const foil = new THREE.MeshStandardMaterial({ color: '#8d9297', roughness: 0.5, metalness: 0.75, side: THREE.DoubleSide })
export function Exhaust() {
  const { G, P } = use(built('exhaust'))
  return (
    <>
      <Part id="exhaust" explode={[0, -0.13, 0]} label={[DIM.box.at[0], 0.2, DIM.box.at[2]]}>
        <mesh geometry={G.pipe} material={worn} castShadow receiveShadow /><mesh geometry={G.front} material={worn} castShadow /><mesh geometry={G.slip} material={wornCat} /><mesh geometry={G.cat} material={wornCat} castShadow receiveShadow /><mesh geometry={G.shell} material={thin} castShadow receiveShadow /><mesh geometry={G.shellBolts} material={M.steelDark} />
        <mesh geometry={G.mid} material={wornCat} castShadow receiveShadow /><mesh geometry={G.barrel} material={wornCat} castShadow receiveShadow /><mesh geometry={G.collars} material={worn} /><mesh geometry={G.welds} material={weld} />
        <mesh geometry={G.tail} material={worn} castShadow /><mesh geometry={G.bore} material={M.dark} /><mesh geometry={G.joints} material={weld} /><mesh geometry={G.gaskets} material={M.dark} /><mesh geometry={G.bolts} material={M.steelDark} /><mesh geometry={G.rods} material={M.steelDark} /><mesh geometry={G.rubbers} material={M.rubber} />
      </Part>
      <Part id="exhaust"><mesh name="heat-plates" geometry={P.plates} material={foil} castShadow receiveShadow /><mesh geometry={P.ears} material={foil} /><mesh geometry={P.fix} material={M.steelDark} /></Part>
      <mesh name="rear-cross-member" geometry={G.member} material={M.floor} /><mesh name="towing-eye" geometry={G.eye} material={M.steelDark} castShadow />
    </>
  )
}

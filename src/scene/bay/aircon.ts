/**
 * Air conditioning circuit under the bonnet: pipes, hoses, both service ports, pressure switch. Car axes, metres. Shapes only.
 * PHOTO  = r54 (ReDriven, right-hand-drive i-DSI) solved together with the right-hand-drive GD3 bay: about 15 mm fore and aft, 10 mm in height, 5 mm across.
 * LHD    = one left-hand-drive i-DSI in two photos (Kolesa m_10, m_12), and a clip of a 2008 US car (CarCareKiosk): clamp, bracket, caps, discharge hose.
 * LIST   = UK list for this car, view 85262. O-rings of 5/8 inch, 1/2 inch and 8 mm give pipes of about 16, 13 and 8 mm.
 * TOOL   = service couplers are sold for 13 mm (low) and 16 mm (high) ports (Mastercool). The standard itself was not seen.
 * EST    = judged. The whole thin pipe is EST.
 */
import * as THREE from 'three'
import { cyl, merge, rbox, tube } from '../chassis/geo'
import { conduit, pack, socket, stand as place } from '../wiring/kit'
import type { V3 } from './layout'

type G = THREE.BufferGeometry
type P2 = [number, number]
const UP = new THREE.Vector3(0, 1, 0), v = (p: V3) => new THREE.Vector3(...p)
const unit = (a: V3, b: V3): V3 => v(b).sub(v(a)).normalize().toArray() as V3
/** Stand a shape made along +y on a point, facing `dir`. `turn` spins it about its own axis first. */
const stand = (g: G, at: V3, dir: V3, turn = 0) => g.rotateY(turn).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, v(dir).normalize())).translate(...at)
/** Turned part, closed profile [radius, height] running upwards on the outside. */
const turned = (p: P2[], seg = 32) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), seg)
const curve = (p: V3[]) => new THREE.CatmullRomCurve3(p.map(v), false, 'catmullrom', 0.5)
/** Point and direction part of the way along a pipe. */
const along = (p: V3[], t: number): [V3, V3] => { const c = curve(p); return [c.getPointAt(t).toArray() as V3, c.getTangentAt(t).toArray() as V3] }
/** Hexagon bar, across flats, with its corners turned off. */
const hex = (flats: number, h: number) => turned([[0.0001, 0], [flats * 0.54, 0], [flats * 0.577, h * 0.1], [flats * 0.577, h * 0.9], [flats * 0.54, h], [0.0001, h]], 6).toNonIndexed()
const flat = (g: G) => { const n = g.index ? g.toNonIndexed() : g; n.computeVertexNormals(); return n }
const bolt = (at: V3, dir: V3): G[] => [stand(flat(hex(0.01, 0.005)), at, dir), stand(cyl(0.0085, 0.0014, 24).translate(0, 0.0007, 0), at, dir)]

export const R = { suction: 0.008, discharge: 0.0065, liquid: 0.004, hose: 0.0118, dischargeHose: 0.0083 }
/** PHOTO: r54 shows it from behind the clutch fluid tank to the union, its place fore and aft there set to pass behind both tanks; from the union to the crimp read by hand. From the bulkhead to there EST. */
export const SUCTION: V3[] = [[1.14, 0.715, -0.165], [1.165, 0.717, -0.165], [1.181, 0.724, -0.1645], [1.189, 0.742, -0.162], [1.19, 0.8, -0.152], [1.2, 0.833, -0.136], [1.2, 0.841, -0.105], [1.179, 0.831, -0.06], [1.158, 0.811, 0], [1.149, 0.802, 0.08], [1.145, 0.815, 0.155], [1.145, 0.827, 0.19], [1.147, 0.8335, 0.223], [1.15, 0.8345, 0.257], [1.154, 0.8405, 0.287], [1.17, 0.856, 0.317], [1.191, 0.8645, 0.355], [1.215, 0.864, 0.386], [1.25, 0.874, 0.405], [1.297, 0.875, 0.414], [1.326, 0.852, 0.41], [1.359, 0.837, 0.39], [1.381, 0.822, 0.3855], [1.422, 0.799, 0.391], [1.446, 0.782, 0.394]]
/** The engine side of the union, through the clamp above the ABS unit, to the hose. */
export const SUCTION_FRONT: V3[] = [[1.446, 0.782, 0.394], [1.464, 0.77, 0.397], [1.474, 0.767, 0.412], [1.475, 0.77, 0.434], [1.484, 0.776, 0.452], [1.503, 0.781, 0.457], [1.522, 0.779, 0.451], [1.543, 0.769, 0.423], [1.55, 0.7635, 0.412]]
export const HOSE: V3[] = [[1.55, 0.7635, 0.412], [1.57, 0.748, 0.382], [1.598, 0.722, 0.357], [1.637, 0.69, 0.346], [1.661, 0.645, 0.346], [1.668, 0.58, 0.342], [1.662, 0.51, 0.332], [1.648, 0.468, 0.316]]
const SUCTION_LOW: V3[] = [[1.648, 0.468, 0.316], [1.632, 0.448, 0.295], [1.613, 0.431, 0.272], [1.59, 0.417, 0.2545], [1.573, 0.402, 0.2515], [1.567, 0.385, 0.254], [1.567, 0.3675, 0.2565]]
/** Compressor to condenser. Loop and upper crimp LHD, m_12, on judged heights; the rest EST. */
export const DISCHARGE: V3[] = [[1.567, 0.3675, 0.232], [1.567, 0.395, 0.232], [1.585, 0.417, 0.235], [1.63, 0.445, 0.246], [1.66, 0.485, 0.258], [1.668, 0.53, 0.264]]
export const DISCHARGE_HOSE: V3[] = [[1.668, 0.53, 0.264], [1.6675, 0.57, 0.257], [1.66, 0.65, 0.236], [1.66, 0.695, 0.213], [1.6735, 0.707, 0.201], [1.686, 0.699, 0.229], [1.698, 0.6745, 0.262], [1.7055, 0.666, 0.285]]
export const DISCHARGE_TOP: V3[] = [[1.7055, 0.666, 0.285], [1.7095, 0.664, 0.303], [1.7145, 0.667, 0.33], [1.725, 0.666, 0.342], [1.736, 0.652, 0.3455], [1.739, 0.63, 0.346], [1.744, 0.61, 0.3455], [1.751, 0.5985, 0.345], [1.755, 0.596, 0.345]]
/** EST. The drawings only give its front end: a block low at the condenser's right-hand end, with the switch standing in it. No bright thin pipe stands out in either right-hand-drive photo, so it takes a way found by search: behind the engine and past the timing cover, clear of the parts and out of both cameras' sight. */
export const LIQUID: V3[] = [[1.14, 0.762, -0.165], [1.163, 0.767, -0.157], [1.178, 0.785, -0.138], [1.202, 0.772, -0.12], [1.232, 0.752, -0.1], [1.243, 0.722, -0.06], [1.24, 0.697, -0.02], [1.244, 0.69, 0.06], [1.25, 0.69, 0.16], [1.25, 0.683, 0.24], [1.26, 0.65, 0.3], [1.266, 0.605, 0.345], [1.295, 0.565, 0.385], [1.34, 0.55, 0.4], [1.42, 0.55, 0.4], [1.505, 0.55, 0.4], [1.55, 0.51, 0.4], [1.605, 0.455, 0.4], [1.64, 0.435, 0.387], [1.69, 0.4, 0.385], [1.718, 0.345, 0.375], [1.738, 0.332, 0.366]]
export const SWITCH: V3 = [1.748, 0.332, 0.36]

/** Ribbed plastic sleeve with coloured tape at both ends, which arches from beside the clamp down behind the EGR valve. PHOTO r54 and GD3, 12 mm thick; then moved up to 17 mm, mostly along the r54 line of sight, to clear the pipe and the valve. No source names it. */
export const RIBBED: V3[] = [[1.4994, 0.7717, 0.4229], [1.4851, 0.787, 0.4045], [1.4768, 0.7938, 0.3852], [1.4753, 0.7909, 0.3686], [1.4807, 0.7791, 0.3599], [1.4907, 0.7634, 0.3598], [1.5043, 0.7478, 0.3599], [1.5214, 0.7327, 0.3557]]
/** Where each port stands on its pipe, the way it points, and its size. Low: PHOTO, the cap's middle (1.381, .841, .376) and the pipe below it. High: LHD, height EST. */
export const PORT = {
  low: { at: [1.381, 0.822, 0.3855] as V3, dir: [0.02, 0.9, -0.44] as V3, r: 0.0065, pipe: R.suction },
  high: { at: [1.7095, 0.664, 0.303] as V3, dir: [-0.65, 0.49, 0.58] as V3, r: 0.008, pipe: R.discharge },
}
/** Height of the port's mouth above the pipe's middle. */
const MOUTH = 0.0245
/** Port body: brazed foot, neck, shoulder, groove for the coupler, open mouth with the valve sunk in it. Outside sizes TOOL, the rest EST. */
function port(r: number, pipe: number) {
  const bore = r - 0.0022, f = pipe * 0.8
  return {
    body: turned([[r * 0.98, f], [r * 0.7, f + 0.002], [r * 0.66, f + 0.0045], [r, f + 0.006], [r, f + 0.0095], [r - 0.0013, f + 0.0105], [r - 0.0013, f + 0.0135], [r, f + 0.0145], [r, MOUTH - 0.0008], [r - 0.0008, MOUTH], [bore, MOUTH], ...Array.from({ length: 7 }, (_, i): P2[] => [[bore - 0.0004, MOUTH - 0.0008 - i * 0.001], [bore, MOUTH - 0.0013 - i * 0.001]]).flat(), [bore, MOUTH - 0.0105], [0.0001, MOUTH - 0.0105]], 36),
    valve: merge([cyl(bore * 0.7, 0.003, 20).translate(0, MOUTH - 0.009, 0), cyl(0.0009, 0.006, 12).translate(0, MOUTH - 0.0065, 0), rbox(bore * 1.3, 0.0016, 0.0012, 0.0004, 1).translate(0, MOUTH - 0.0068, 0)]),
  }
}
/** PHOTO and clip: ribbed plastic cap with a raised letter. */
function cap(r: number, h: number, letter: 'H' | 'L') {
  const n = 44, s = new THREE.Shape(Array.from({ length: n * 2 }, (_, i) => { const a = (i / (n * 2)) * 2 * Math.PI, q = i % 2 ? r : r - 0.0005; return new THREE.Vector2(q * Math.cos(a), q * Math.sin(a)) }))
  s.holes.push(new THREE.Path().absarc(0, 0, r - 0.0014, 0, 2 * Math.PI, true))
  const bar = (w: number, d: number, x: number, z: number) => rbox(w, 0.0008, d, 0.0003, 1).translate(x, h + 0.0003, z), k = r * 0.52, w = 0.0016
  const mark = letter === 'H' ? [bar(w, k * 2, -k * 0.75, 0), bar(w, k * 2, k * 0.75, 0), bar(k * 1.5, w, 0, 0)] : [bar(w, k * 2, -k * 0.6, 0), bar(k * 1.3, w, 0.0002, k - w / 2)]
  return merge([flat(new THREE.ExtrudeGeometry(s, { depth: h - 0.0012, bevelEnabled: false, curveSegments: 36 }).rotateX(-Math.PI / 2)), turned([[0.0001, h - 0.0024], [r - 0.0014, h - 0.0024], [r - 0.0003, h - 0.0012], [r - 0.0013, h], [0.0001, h]], 40), ...mark])
}
/** Crimped collar between pipe and hose: a wide round collar at the pipe's end, a smooth sleeve with one row of pressed dimples, a low lip at the hose's end. PHOTO r54, m_12; the number of dimples is EST. */
function crimp(path: V3[], end: 0 | 1, r: number, grow = 1, seg = 48) {
  const c = curve(path), d = c.getTangentAt(end).toArray() as V3, at = c.getPointAt(end).toArray() as V3, into: V3 = end ? d.map(q => -q) as V3 : d, b = r + 0.0019 * grow, k = r + 0.0044 * grow
  const collar = Array.from({ length: 9 }, (_, i): P2 => { const t = (i / 8) * Math.PI; return [b - 0.0005 + (k - b + 0.0005) * Math.sin(t) ** 0.7, -0.0035 - 0.005 * Math.cos(t)] })
  const g = turned([[r * 0.62, -0.0085], ...collar, [b, 0.0022], [b, 0.006], [b, 0.0075], [b, 0.0095], [b, 0.013], [b, 0.0165], [b, 0.0185], [b, 0.02], [b, 0.0215], [b + 0.0006 * grow, 0.0225], [b + 0.0008 * grow, 0.0237], [b + 0.0005 * grow, 0.0249], [r, 0.0257]], seg), p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), x = p.getX(i), z = p.getZ(i); if (y < 0.007 || y > 0.019) continue
    const deep = 0.0008 * grow * Math.max(0, Math.cos(Math.atan2(z, x) * 8)) * Math.min(1, (y - 0.007) / 0.0025, (0.019 - y) / 0.0025), q = 1 - deep / Math.hypot(x, z); p.setXYZ(i, x * q, y, z * q)
  }
  g.computeVertexNormals()
  // the first and last column are the same line: give them one normal, or a seam shows
  const n = g.attributes.normal, rows = p.count / (seg + 1), a = new THREE.Vector3(), o = new THREE.Vector3()
  for (let y = 0; y < rows; y++) { const e = seg * rows + y; a.fromBufferAttribute(n, y).add(o.fromBufferAttribute(n, e)).normalize(); n.setXYZ(y, a.x, a.y, a.z); n.setXYZ(e, a.x, a.y, a.z) }
  return stand(g, at, into)
}
/** Pressed strip: a bent path [outboard, up] in mm from the pipe's middle, given width along the car, with rolled edges. */
function strip(path: P2[], wide: number, at: V3) {
  const c = new THREE.CatmullRomCurve3(path.map(([z, y]) => new THREE.Vector3(0, y / 1000, z / 1000)), false, 'centripetal'), n = path.length * 6, q = c.getPoints(n), T = 0.0008
  const side = q.map((_, i) => { const t = q[Math.min(n, i + 1)].clone().sub(q[Math.max(0, i - 1)]).normalize(); return new THREE.Vector3(0, t.z, -t.y) })
  const outline = new THREE.Shape([...q.map((u, i) => new THREE.Vector2(u.z + side[i].z * T, u.y + side[i].y * T)), ...q.map((u, i) => new THREE.Vector2(u.z - side[i].z * T, u.y - side[i].y * T)).reverse()])
  const plate = new THREE.ExtrudeGeometry(outline, { depth: wide, bevelEnabled: false }).rotateY(-Math.PI / 2).translate(wide / 2, 0, 0)
  // the turn takes outboard to the car's right and the depth along the car
  const beads = [-1, 1].map(k => tube(q.filter((_, i) => i % 2 === 0).map((u): V3 => [k * wide / 2, u.y, u.z]), 0.0014, Math.round(n * 0.7), 6))
  return merge([plate, ...beads]).translate(...at)
}
/** Union of the thick pipe: a small hexagon on one pipe, the larger nut of the other. PHOTO r54; sizes scaled from it. */
const union = () => { const [a, d] = [SUCTION[SUCTION.length - 2], unit(SUCTION[SUCTION.length - 2], SUCTION[SUCTION.length - 1])]; return [stand(flat(hex(0.021, 0.013)), a, d), stand(cyl(0.0112, 0.003, 28).translate(0, 0.0142, 0), a, d), stand(flat(hex(0.027, 0.0215)), v(a).addScaledVector(v(d), 0.0155).toArray() as V3, d, 0.4)] }
/** Joint block: rounded plate on the pipe's end, its bolt beside it. `side` points from the pipe to the bolt. */
function block(at: V3, face: V3, side: V3, r: number, wide = r * 2 + 0.009) {
  const m = v(at).addScaledVector(v(side), 0.0085).toArray() as V3, f = v(face), s = v(side), g = rbox(r * 2 + 0.024, 0.008, wide, 0.0035, 2)
  g.applyMatrix4(new THREE.Matrix4().makeBasis(s, f, new THREE.Vector3().crossVectors(s, f))).translate(...m)
  return { alu: g, steel: bolt(v(at).addScaledVector(s, 0.018).addScaledVector(f, 0.004).toArray() as V3, face) }
}

/** A band lying on the thick hose, for the white line of print. Texture runs from its far end towards the crimp, as in r54. Its side of the hose faces that photo's camera. */
function print() {
  const c = curve(HOSE), eye = new THREE.Vector3(2.4, 1.52, 0.6), N = 40, W = 6, pos: number[] = [], nor: number[] = [], uv: number[] = [], idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const t = 0.14 + (i / N) * 0.36, q = c.getPointAt(t), d = c.getTangentAt(t), o = eye.clone().sub(q); o.addScaledVector(d, -o.dot(d)).normalize(); const w = new THREE.Vector3().crossVectors(d, o)
    for (let j = 0; j <= W; j++) { const a = (j / W - 0.5) * 0.46, n = o.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); pos.push(...q.clone().addScaledVector(n, R.hose + 0.00025).toArray()); nor.push(...n.toArray()); uv.push(1 - i / N, j / W) }
  }
  for (let i = 0; i < N; i++) for (let j = 0; j < W; j++) { const a = i * (W + 1) + j, b = a + W + 1; idx.push(a, a + 1, b, b, a + 1, b + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g
}

export function buildAircon() {
  const clampAt = along(SUCTION_FRONT, 0.6)[0]
  // PHOTO r54: rubber sleeve that follows the bend; one wide strap over it with a second hump, bolted to a bracket whose lower arm cradles the sleeve. The bracket's far end is EST
  const lip = (t: number, way: 1 | -1) => { const [q, d] = along(SUCTION_FRONT, t); return stand(turned([[0.013, -0.0002], [0.0122, 0.0006], [R.suction, 0.0006]], 20), q, d.map(n => n * way) as V3) }
  const sleeve = merge([lip(0.43, -1), lip(0.73, 1), tube(Array.from({ length: 9 }, (_, i) => along(SUCTION_FRONT, 0.43 + (i / 8) * 0.3)[0]), 0.013, 22, 20)])
  const ring = (r: number, from: number, to: number, n: number): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [r * Math.cos(a), r * Math.sin(a)] })
  const strap = strip([...ring(14, 175, 40, 9), [14, 7.6], [18, 9.8], [23, 12.6], [28, 12], [32, 7.5], [36, 3.4], [41, 2.6], [54, 2.6]], 0.018, clampAt)
  const arm = strip([...ring(14.4, 215, 335, 8), [17, -3], [22, -0.2], [30, 0.6], [54, 0.6], [70, 0.2], [74, -2], [75, -11]], 0.021, clampAt)
  const condenser = block([1.758, 0.596, 0.345], [-1, 0, 0], [0, 1, 0], R.discharge, 0.016), suctionIn = block([1.567, 0.3705, 0.257], [0, 1, 0], [0.9, 0, -0.436], R.suction), dischargeOut = block([1.567, 0.3705, 0.232], [0, 1, 0], [-1, 0, 0], R.discharge)
  const plugIn = socket(2, '#1d1e20').map(q => q.map(g => g.applyMatrix4(place([SWITCH[0] * 1000, SWITCH[1] * 1000 + 47, SWITCH[2] * 1000], [0, 1, 0], [-1, 0, 0]))))
  const l = port(PORT.low.r, PORT.low.pipe), h = port(PORT.high.r, PORT.high.pipe)
  return {
    pipes: merge([tube(SUCTION, R.suction, 150, 18), tube(SUCTION_FRONT, R.suction, 60, 18), tube(SUCTION_LOW, R.suction, 40, 16), tube(DISCHARGE, R.discharge, 40, 14), tube(DISCHARGE_TOP, R.discharge, 40, 14), tube(LIQUID, R.liquid, 150, 10), tube([[1.748, 0.332, 0.352], [1.757, 0.332, 0.347], [1.7625, 0.332, 0.3445]], R.liquid, 10, 10), condenser.alu, suctionIn.alu, dischargeOut.alu]),
    union: merge(union()),
    crimps: merge([crimp(HOSE, 0, R.hose), crimp(HOSE, 1, R.hose), crimp(DISCHARGE_HOSE, 0, R.dischargeHose, 0.5, 32), crimp(DISCHARGE_HOSE, 1, R.dischargeHose, 0.5, 32)]),
    hoses: merge([tube(HOSE, R.hose, 70, 18), tube(DISCHARGE_HOSE, R.dischargeHose, 70, 16)]),
    // PHOTO r54: foam sleeve on the bend behind the brake fluid cap
    foam: tube([[1.177, 0.86, 0.33], [1.191, 0.8645, 0.355], [1.215, 0.864, 0.386], [1.232, 0.8685, 0.397]], 0.0135, 30, 18), sleeve,
    clamp: merge([strap, arm]), steel: merge([...bolt([clampAt[0], clampAt[1] + 0.0034, clampAt[2] + 0.047], [0, 1, 0]), ...condenser.steel, ...suctionIn.steel, ...dischargeOut.steel]),
    print: print(), ribbed: conduit(RIBBED.map(q => q.map(n => n * 1000) as V3), 6.1, 4).scale(0.001, 0.001, 0.001),
    ribbedTape: merge([0, 1].map(e => tube(Array.from({ length: 5 }, (_, i) => along(RIBBED, e ? 1 - i * 0.028 : i * 0.028)[0]), 0.0064, 8, 14))),
    lowPort: stand(l.body, PORT.low.at, PORT.low.dir), lowValve: stand(l.valve, PORT.low.at, PORT.low.dir), highPort: stand(h.body, PORT.high.at, PORT.high.dir), highValve: stand(h.valve, PORT.high.at, PORT.high.dir),
    // caps stand on their own seat, so that they can be unscrewed: see AirCon.tsx
    lowCap: cap(0.00825, 0.014, 'L').translate(0, MOUTH - 0.0105, 0), highCap: cap(0.0102, 0.0155, 'H').translate(0, MOUTH - 0.0105, 0),
    switchBlock: rbox(0.022, 0.02, 0.02, 0.002, 2).translate(...SWITCH),
    switchSteel: merge([flat(hex(0.024, 0.008).translate(0, 0.0105, 0)), turned([[0.0001, 0.018], [0.0105, 0.018], [0.0105, 0.024], [0.009, 0.0255], [0.0001, 0.0255]], 28)]).translate(...SWITCH),
    switchBody: merge([cyl(0.0085, 0.0075, 28).translate(0, 0.02875, 0)]).translate(...SWITCH),
    // the wiring's own two way socket, open at the top, lock to the rear: its plug and lead are in scene/wiring
    switchSocket: pack(plugIn[0]), switchPins: pack(plugIn[1]),
  }
}

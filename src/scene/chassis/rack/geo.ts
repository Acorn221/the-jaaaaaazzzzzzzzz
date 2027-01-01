/**
 * Steering gearbox with electric power steering, right-hand drive. Shapes follow the manual's overhaul picture (18100-57111-LAAD01), the
 * RHD installation picture (KCAD03) and the motor replacement picture (25145-KBAD01). MANUAL = printed there, DRAWING = scaled from them,
 * EST = judged. The pictures disagree with each other by about 10 mm.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cyl, FLOOR, merge, rbox, type V3 } from '../geo'
import { pack, plug, socket, stand, taped, tint, wire } from '../../wiring/kit'
import { AXIS, BED, BOARD, BOX, CLAMP, CLAMP_Z, END, FOOT, INNER, inBox } from './layout'

type G = THREE.BufferGeometry
type P2 = [number, number]
const PI = Math.PI, SIDES = [-1, 1]
const lathe = (p: P2[], seg = 40) => toCreasedNormals(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), seg).toNonIndexed(), 0.6)
/** Lathe round the rack axis; points are [radius, z], z rising. */
const along = (p: P2[], seg = 40) => lathe(p, seg).rotateX(PI / 2).translate(AXIS.x, AXIS.y, 0)
const box = (g: G) => g.applyMatrix4(BOX)
/** M10 flange bolt, head up, standing on y */
const bolt = (x: number, y: number, z: number, r = 0.005) => merge([cyl(r * 1.9, r * 0.35, 24, r * 1.75).translate(x, y + r * 0.17, z), cyl(r * 1.4, r * 1.35, 6).translate(x, y + r * 0.95, z)])
/** Flat strip `w` wide in x, bent along a path of [z, y] points */
function strip(path: P2[], w: number, x: number, t = 0.0035) {
  const up = path.map(([z, y]): P2 => [z, y + t]).reverse()
  return new THREE.ExtrudeGeometry(new THREE.Shape([...path, ...up].map(p => new THREE.Vector2(-p[0], p[1]))), { depth: w, bevelEnabled: false }).rotateY(PI / 2).translate(x - w / 2, 0, 0)
}

export function buildRack() {
  const { x: X, y: Y } = AXIS, [x1, z1] = FOOT.ear1, [x2, z2] = FOOT.ear2, [hx1, hz1] = FOOT.hole1, [hx2, hz2] = FOOT.hole2, mid = (FOOT.y + FOOT.earTop) / 2, tall = FOOT.earTop - FOOT.y
  // ---- one casting: rack bore, pinion bore, worm wheel case, torque sensor, two feet (DRAWING; wall shapes EST)
  const wormX = -0.044, wormY = 0.025
  const casting = merge([
    along([[0.0215, 0.07], [0.0245, 0.07], [0.0255, 0.074], [0.0255, 0.106], [0.0255, 0.18], [0.0275, 0.186], [0.0275, 0.194], [0.024, 0.196], [0.024, END + 0.008], [0.0135, END + 0.008]]),
    box(lathe([[0, -0.047], [0.0185, -0.047], [0.02, -0.045], [0.02, -0.02], [0.026, -0.008], [0.038, 0.004], [0.041, 0.008], [0.041, 0.036], [0.039, 0.039], [0.034, 0.04], [0.033, 0.055], [0.03, 0.058], [0.018, 0.0585], [0.018, 0.063], [0.0105, 0.063]], 56)),
    box(cyl(0.021, 0.08, 32).rotateX(PI / 2).translate(wormX, wormY, -0.01)),
    // motor flange, oval with two bolt ears
    box(merge([cyl(0.034, 0.008, 40).rotateX(PI / 2).translate(wormX, wormY, 0.03), ...SIDES.map(s => cyl(0.0095, 0.008, 24).rotateX(PI / 2).translate(wormX + s * 0.025, wormY - s * 0.031, 0.03))])),
    // rack guide, behind the rack and opposite the pinion
    cyl(0.0185, 0.036, 32).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.896, -0.443, 0).normalize())).translate(X - 0.0205, Y - 0.0105, 0.172),
    cyl(0.019, tall, 32).translate(x1, mid, z1), rbox(0.03, 0.022, 0.024, 0.004).translate(x1 - 0.022, mid, z1 - 0.004), rbox(0.03, 0.006, 0.06, 0.002).translate(x1 - 0.02, mid + 0.004, z1 - 0.022),
    cyl(0.0155, tall, 32).translate(x2, mid, z2), rbox(0.032, 0.022, 0.026, 0.004).translate(x2 + 0.024, mid, z2),
    // sensor cover on the outboard face (which face is EST)
    box(rbox(0.05, 0.03, 0.01, 0.0025).translate(0, 0.041, -0.041)),
  ])
  const screws = merge([
    ...[[-0.021, 0.03], [0.021, 0.03], [-0.021, 0.052], [0.021, 0.052]].map(([x, y]) => box(cyl(0.0032, 0.004, 6).rotateX(PI / 2).translate(x, y, -0.048))),
    ...SIDES.map(s => box(merge([cyl(0.0078, 0.0015, 24).rotateX(PI / 2).translate(wormX + s * 0.025, wormY - s * 0.031, 0.0408), cyl(0.0058, 0.0055, 6).rotateX(PI / 2).translate(wormX + s * 0.025, wormY - s * 0.031, 0.0443)]))), // 8 x 1.25 mm, 20 N·m (MANUAL)
    // pinion shaft up to the column joint; interior/controls draws the turning lower shaft and yoke over it
    box(cyl(0.0082, 0.14, 24).translate(0, 0.13, 0)),
    // rack guide screw and its lock nut
    ...[[0.041, 0.017, 0.005], [0.0455, 0.0085, 0.005]].map(([d, r, h]) => cyl(r, h, 6).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-0.896, -0.443, 0).normalize())).translate(X - 0.896 * d, Y - 0.443 * d, 0.172)),
  ])
  const pipe = along([[0.0125, -END - 0.008], [0.019, -END - 0.008], [0.019, 0.074]])
  // ---- mounting cushion B and its bracket at the passenger end (MANUAL for the parts, DRAWING for the shape)
  const cz = CLAMP_Z, cushionB = along([[0.019, cz - 0.02], [0.0265, cz - 0.02], [0.0265, cz - 0.0155], [0.0225, cz - 0.0145], [0.0225, cz + 0.0145], [0.0265, cz + 0.0155], [0.0265, cz + 0.02], [0.019, cz + 0.02]])
  const strap = (() => {
    const r = 0.0225, t = 0.0025, s = new THREE.Shape(), low = CLAMP.y - Y, f = CLAMP.front - X + 0.009, b = CLAMP.rear - X - 0.011
    s.moveTo(f, low); s.lineTo(r, low); s.lineTo(r, 0); s.absarc(0, 0, r, 0, PI, false); s.lineTo(-r, low); s.lineTo(b, low); s.lineTo(b, low + t); s.lineTo(-r - t, low + t); s.lineTo(-r - t, 0); s.absarc(0, 0, r + t, PI, 0, true); s.lineTo(r + t, low + t); s.lineTo(f, low + t)
    return new THREE.ExtrudeGeometry(s, { depth: 0.027, bevelEnabled: false, curveSegments: 24 }).translate(X, Y, cz - 0.0135)
  })()
  // cushions A: rubber flanges at each end of the feet
  const cushionA = merge([[x1, z1, 0.0155], [x2, z2, 0.0145]].flatMap(([x, z, r]) => [cyl(r, 0.0025, 28).translate(x, FOOT.earTop + 0.001, z), cyl(r, 0.002, 28).translate(x, FOOT.y - 0.0005, z)]))
  // ---- stiffeners (C in the picture): the outer one carries an upright plate, the inner one is a cranked strap
  const top = FOOT.earTop + 0.0025
  const stiffeners = merge([
    strip([[z1 - 0.014, top], [z1 + 0.018, top], [hz1 - 0.018, FOOT.y], [hz1 + 0.013, FOOT.y]], 0.024, (x1 + hx1) / 2 + 0.001), rbox(0.003, 0.05, 0.102, 0.001, 1).translate(x1 + 0.0135, FOOT.y + 0.028, (z1 + hz1) / 2 - 0.001),
    strip([[z2 + 0.013, top], [z2 - 0.016, top], [hz2 + 0.017, FOOT.y], [hz2 - 0.013, FOOT.y]].reverse() as P2[], 0.024, x2),
  ])
  // 49 N·m on the feet and stiffeners, 44 N·m on the bracket (MANUAL)
  const bolts = merge([bolt(x1, top + 0.0035, z1), bolt(x2, top + 0.0035, z2), bolt(hx1, FOOT.y + 0.0035, hz1), bolt(hx2, FOOT.y + 0.0035, hz2), bolt(CLAMP.front, CLAMP.y + 0.0025, cz), bolt(CLAMP.rear, CLAMP.y + 0.0025, cz)])
  const post = (x: number, z: number, y: number, r = 0.0148) => cyl(r, y - BED + 0.004, 28, 0.85 * r).translate(x, (y + BED - 0.004) / 2, z)
  const posts = merge([post(x1, z1, FOOT.y - 0.0015), post(x2, z2, FOOT.y - 0.0015), post(hx1, hz1, FOOT.y), post(hx2, hz2, FOOT.y), post(CLAMP.front, cz, CLAMP.y, 0.0105), post(CLAMP.rear, cz, CLAMP.y)])
  // ---- rack bar with the socket of an inner joint on each end; the ball is at the solver's rack joint
  const J = INNER, bar = merge([cyl(0.0118, 2 * J - 0.05, 28).rotateX(PI / 2), ...SIDES.flatMap(s => {
    const p: P2[] = [[0.012, -0.03], [0.015, -0.0285], [0.015, 0.003], [0.0133, 0.0075], [0.0085, 0.0085]]
    return [lathe(p, 32).rotateX(PI / 2).rotateY(s < 0 ? PI : 0).translate(0, 0, s * J), rbox(0.027, 0.019, 0.0015, 0.0006, 1).translate(0, 0, s * (J - 0.031))]
  })]).translate(X, Y, 0)
  return { casting, screws, pipe, cushionB, strap, cushionA, stiffeners, bolts, posts, bar, grommet: grommet(), boot: boot(), clips: along([[0.0288, END + 0.001], [0.0298, END + 0.0025], [0.0288, END + 0.004]], 40), motor: motor(wormX, wormY), ...plugs(wormX, wormY) }
}

/** Assist motor: plain steel can, 62 mm across and about 100 long (DRAWING), with its bearing boss */
function motor(x: number, y: number) {
  return { can: box(lathe([[0.029, 0.04], [0.031, 0.042], [0.031, 0.126], [0.029, 0.13], [0.013, 0.131], [0.013, 0.135], [0.011, 0.136], [0, 0.136]], 48).rotateX(PI / 2).translate(x, y, 0)),
    flange: box(merge([cyl(0.034, 0.006, 40).rotateX(PI / 2).translate(x, y, 0.037), ...SIDES.map(s => cyl(0.0095, 0.006, 24).rotateX(PI / 2).translate(x + s * 0.025, y - s * 0.031, 0.037)), rbox(0.022, 0.012, 0.014, 0.002).translate(x - 0.004, y + 0.034, 0.044)])) }
}

/** Length of the drawn boot, which is stretched to suit the steering angle */
export const BOOT = 0.2
/** Bellows along +z from 0 to BOOT: 13 folds (DRAWING), then a neck that grips the 13.6 mm track rod. The folds narrow towards the neck (EST), because at full lock they pass under the side rail. */
function boot() {
  const folds = 13, body = 0.88 * BOOT, p: P2[] = [[0.0243, 0], [0.0285, 0.0005], [0.0285, 0.009], [0.026, 0.011]]
  for (let i = 0; i < folds; i++) { const z = 0.012 + ((body - 0.012) * i) / folds, h = (body - 0.012) / folds, k = Math.min(1, Math.max(0, (i - 5.5) / 3.5)), e = Math.min(1, Math.max(0, (i - 9.5) / 2)), r = 0.0322 - 0.0135 * k - 0.0022 * e, q = 0.0252 - 0.0095 * k - 0.0027 * e; p.push([r, z + h * 0.35], [r, z + h * 0.5], [q, z + h * 0.92]) }
  p.push([0.0115, 0.91 * BOOT], [0.0098, 0.935 * BOOT], [0.0084, 0.95 * BOOT], [0.0084, BOOT], [0.007, BOOT])
  return new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 40).rotateX(PI / 2)
}

/**
 * Pinion shaft grommet (MANUAL): grips the top of the torque sensor, passes through the toe board, and its lip is turned out over the hole
 * inside the cabin (Gearbox Installation, steps 2 and 5). The lip lies on the carpet. The folds that close on the shaft are EST, kept low for the clutch pedal.
 */
function grommet() {
  const { at, along: u, dir, n } = BOARD, out = n.clone().negate(), side = new THREE.Vector3(0, 0, 1), origin = new THREE.Vector3(...inBox(0, 0, 0)), N = 48, pos: number[] = [], idx: number[] = []
  const a = new THREE.Vector3(...inBox(1, 0, 0)).sub(origin), b = new THREE.Vector3(...inBox(0, 0, 1)).sub(origin), rise = dir.dot(out)
  // rows: how far the ring has turned from square to the shaft (0) to flat on the board (1), radius, height
  // height is along the shaft from the pinion while below the board, then measured from the metal towards the cabin
  const low: [number, number, number][] = [[0, 0.0182, 0.0585], [0, 0.021, 0.0585], [0, 0.021, 0.067], [0, 0.024, 0.07], [0, 0.024, 0.077], [0, 0.022, 0.08]]
  const high: [number, number, number][] = [[1, 0.0415, -0.004], [1, 0.0425, -0.0012], [1, 0.0235, -0.0012], [1, 0.0235, 0.0058], [1, 0.0445, 0.0058], [1, 0.0455, 0.0075], [1, 0.0435, 0.0092], [1, 0.031, 0.0096], [0.9, 0.0225, 0.0112], [0.85, 0.0235, 0.0132], [0.6, 0.0165, 0.0148], [0.5, 0.0175, 0.0168], [0.15, 0.012, 0.0185], [0, 0.012, 0.0225], [0, 0.0088, 0.0225]]
  const rows = [...low.map(([t, r, h]) => [t, r, origin.clone().addScaledVector(dir, h)] as const), ...high.map(([t, r, h]) => [t, r, at.clone().addScaledVector(dir, h / rise)] as const)]
  const p = new THREE.Vector3(), q = new THREE.Vector3()
  for (const [t, r, c] of rows) for (let i = 0; i <= N; i++) {
    const w = (i / N) * 2 * PI, x = Math.cos(w) * r, y = Math.sin(w) * r
    p.copy(c).addScaledVector(a, x).addScaledVector(b, y); q.copy(c).addScaledVector(u, x).addScaledVector(side, -y); p.lerp(q, t)
    const past = -p.clone().sub(at).dot(u) - 0.0435; if (t === 1 && past > 0) p.addScaledVector(u, past) // cut straight along the top, just inside the joint cover's edge
    if (p.x > BOARD.bend[0]) p.y -= (p.x - BOARD.bend[0]) * BOARD.bend[1] * t // the lip bends over the top edge of the toe board
    pos.push(p.x, p.y, p.z)
  }
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < N; i++) { const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g
}

/** Torque sensor 6P and motor 2P connectors. Pins and wire colours are MANUAL (EPS circuit diagram, RHD); plug shapes and the route EST. */
function plugs(wx: number, wy: number) {
  const mm = ([x, y, z]: V3): V3 => [x * 1000, y * 1000, z * 1000], plastics: G[] = [], metals: G[] = [], cable: G[] = []
  const dir = (x: number, y: number, z: number): V3 => { const a = inBox(0, 0, 0), b = inBox(x, y, z); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]] }
  const fit = (n: number, at: V3, to: V3, lock: V3, hex: string) => {
    const m = stand(mm(at), to, lock), [s, t] = socket(n, hex)
    plastics.push(...[...s, ...plug(n, '#3a3d42')].map(g => tint(g, '#fff').applyMatrix4(m))); metals.push(...t.map(g => g.applyMatrix4(m)))
  }
  const six = inBox(0.006, 0.0505, 0.052), two = inBox(wx - 0.004, wy + 0.0415, 0.071)
  fit(6, six, dir(0, 0, 1), dir(0, 1, 0), '#26282c'); fit(2, two, dir(0, 0, 1), dir(0, 1, 0), '#8b8f8c')
  // square through the toe board's slope just above the plugs, below the bulkhead's pocket for the manifold and well clear of the exhaust front pipe, which crosses the rack at z 0 to 0.03
  const [, lip, bend] = FLOOR, tilt = Math.atan2(lip[1] - bend[1], lip[0] - bend[0]), ex = 1.043, end: V3 = [ex, bend[1] + (ex - bend[0]) * Math.tan(tilt), 0.108], out = (d: number, z: number): V3 => [ex + d * Math.sin(tilt), end[1] - d * Math.cos(tilt), z], join = out(0.026, 0.112)
  ;['WHT', 'YEL', 'BLU', 'RED', 'BRN'].forEach((c, i) => { const o = (i - 2) * 1.6; cable.push(wire([mm(inBox(0.006 + o / 1000, 0.0505, 0.067)), mm(inBox(0.006 + o / 1200, 0.0505, 0.08)), [1055 + o / 2, 412, 122], mm(join)], c)) })
  ;['RED', 'GRN'].forEach((c, i) => { const o = (i - 0.5) * 0.005; cable.push(wire([mm(inBox(wx - 0.004 + o, wy + 0.0415, 0.086)), mm(inBox(wx - 0.004 + o / 2, wy + 0.0425, 0.095)), mm(join)], c, 1.5)) })
  cable.push(taped([mm(join), mm(out(0.012, 0.109)), mm(end)], 4.6))
  // the motor's own short lead, from its flange to the plug
  for (const o of [-0.0025, 0.0025]) cable.push(wire([mm(inBox(wx - 0.004 + o, wy + 0.036, 0.05)), mm(inBox(wx - 0.004 + o, wy + 0.0415, 0.056))], 'BLK', 1.5))
  return { plastics: pack(plastics), metals: pack(metals), cable: pack(cable), exit: cyl(0.0085, 0.008, 28).rotateZ(tilt).translate(...end) }
}

/**
 * Blower unit, pollen filter and outside air duct. Metres, car axes. In this right-hand-drive car it is behind the glovebox, on the left.
 * MEASURED: the filter element is 177 x 184 x 30 mm (WIX WP9216, listed against Honda's 80291-SAA-E01, the number on this car's list).
 * DRAWING: Honda workshop manual, Jazz 2002 to 2008 (blower unit removal, components, filter), mirrored for right-hand drive as it states, and the American catalogue.
 * EST: the rest, drawn round the filter and held to the room behind the glovebox.
 */
import * as THREE from 'three'
import { chip, back, bolt, done, grow, plan, rect, round, side, type V2, type V3 } from './shapes'
import { box, cyl, lathe, tube } from '../../geo/mech'
import { JOINT } from './casing'
type G = THREE.BufferGeometry
/** Middle of the fan seen from above, and its wheel */
export const FAN = { x: 0.968, z: -0.32, r: 0.071, y0: 0.622, y1: 0.706 }
export const FILTER = { l: 0.177, w: 0.184, h: 0.03, x: 0.973, y: 0.7535, z: -0.32 }
/** Pivot of the fresh and recirculated air flap */
export const RECIRC = { x: 1.05, y: 0.936, z0: -0.418, z1: -0.224 }
const F = FILTER, X0 = F.x - F.l / 2, X1 = F.x + F.l / 2, Z0 = F.z - F.w / 2, Z1 = F.z + F.w / 2
const ringOf = (x: number, z: number, r: number, n = 48): V2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [x + r * Math.cos(a), z + r * Math.sin(a)] })

export function buildBlowerCase() {
  const g: G[] = [], s: G[] = [], { x, z } = FAN
  // scroll: a drum that grows round its outside and leaves along the front towards the heater. It starts at the
  // outlet's front corner: any earlier and its wall stands across the outlet and rubs on the fan
  const spiral: V2[] = Array.from({ length: 44 }, (_, i) => { const t = i / 43, q = 0.081 + 0.0125 * t, a = Math.PI * (0.085 - 1.165 * t); return [x + q * Math.cos(a) * 0.98, z + q * Math.sin(a)] })
  const plate: V2[] = [...spiral, [0.93, -0.25], [JOINT.x0, -0.232], [JOINT.x0, JOINT.z - 0.004], [JOINT.x1, JOINT.z - 0.004], [JOINT.x1, z + 0.02]], inn = grow(plate, -0.0024)
  // the wall stops at the throat, so the outlet stays open
  const n = plate.length, cut = n - 2, order = (p: V2[]) => [...p.slice(cut), ...p.slice(0, cut)] // from the outlet's front corner right round to its rear one
  const wall = (d: number): V2[] => [...order(d ? grow(plate, d) : plate), ...order(inn).reverse()]
  g.push(plan(wall(0), 0.619, 0.71, 0), plan(plate, 0.7085, 0.7115, 0.0006, [ringOf(x, z, 0.056)]), plan([...spiral, [0.93, -0.25], [JOINT.x0 - 0.001, -0.234], [JOINT.x0 + 0.001, -0.243], [JOINT.x1, -0.243], [JOINT.x1, z + 0.02]], 0.6165, 0.6195, 0.0006, [ringOf(x, z, 0.0735)]))
  g.push(plan(wall(0.0045), 0.662, 0.6645, 0), plan(wall(0.0025), 0.665, 0.667, 0))
  // the outlet is as tall as the duct piece it meets
  const j = round(rect(JOINT.x0, JOINT.y0, JOINT.x1, JOINT.y1), 0.009)
  g.push(side(j, -0.226, JOINT.z - 0.001, 0.0006, [grow(j, -0.003)]), side(grow(j, 0.0075), JOINT.z - 0.0045, JOINT.z - 0.001, 0.0008, [grow(j, -0.003)]))
  // the floor drops to the foot of the outlet, and a strip closes the front above it
  const ramp: V2[] = [[-0.244, 0.6195], [-0.224, 0.5925], [-0.224, 0.59], [-0.2445, 0.6165]], cheekL: V2[] = [[-0.244, 0.6195], [-0.224, 0.6195], [-0.224, 0.59], [-0.2445, 0.6165]]
  g.push(back(ramp, JOINT.x0, JOINT.x1, 0)); for (const [a, b] of [[JOINT.x0, JOINT.x0 + 0.0024], [JOINT.x1 - 0.0024, JOINT.x1]]) g.push(back(cheekL, a, b, 0))
  g.push(side(rect(JOINT.x0, JOINT.y1 - 0.002, JOINT.x1, 0.711), JOINT.z - 0.0065, JOINT.z - 0.004, 0))
  // bell mouth
  g.push(lathe([[0.056, 0.7115], [0.0525, 0.708], [0.052, 0.704], [0.0535, 0.704], [0.0575, 0.7095]], 'y', [x, 0, z], 44))
  for (let i = 0; i < 9; i++) { const a = -0.3 - i * 0.4; g.push(box(0.006, 0.075, 0.003).rotateY(-a).translate(x + 0.0905 * Math.cos(a), 0.664, z + 0.0905 * Math.sin(a))) }
  // slide for the filter tray, open towards the cabin
  const T: [number, number, number, number] = [X0 + 0.002, Z0 - 0.0065, X1 + 0.006, Z1 + 0.0065], y0 = 0.7265, y1 = 0.778
  g.push(plan(round(rect(...T), 0.004), y0 - 0.003, y0, 0.0005, [ringOf(x, z, 0.062)]), plan(round(rect(T[0], T[1], T[2], T[3]), 0.004), y1 - 0.002, y1, 0.0005, [rect(T[0] + 0.012, T[1] + 0.012, T[2] - 0.006, T[3] - 0.012)]))
  for (const zz of [T[1], T[3] - 0.002]) g.push(box(T[2] - T[0], y1 - y0, 0.002, [(T[0] + T[2]) / 2, (y0 + y1) / 2, zz + 0.001])); g.push(box(0.002, y1 - y0, T[3] - T[1], [T[2] - 0.001, (y0 + y1) / 2, F.z]))
  g.push(plan(round(rect(T[0] - 0.004, T[1] - 0.004, T[2] + 0.003, T[3] + 0.004), 0.005), y1 - 0.005, y1 - 0.002, 0.0005, [rect(T[0] + 0.012, T[1] + 0.012, T[2] - 0.006, T[3] - 0.012)]))
  for (let i = 0; i < 6; i++) for (const zz of [T[1] - 0.002, T[3] + 0.002]) g.push(box(0.003, 0.042, 0.004, [T[0] + 0.02 + i * 0.03, 0.752, zz]))
  g.push(lathe([[0.062, 0.7235], [0.0575, 0.7115], [0.06, 0.7115], [0.065, 0.7235]], 'y', [x, 0, z], 44))
  // intake: upright towards the bulkhead, leaning on the cabin side, where an open grid lets cabin air in
  const cheek = round([[1.064, 0.776], [1.064, 0.938], [0.99, 0.938], [0.897, 0.776]], 0.005), hole = grow(cheek, -0.012)
  for (const zz of [Z0 - 0.0065, Z1 + 0.0035]) { g.push(side(cheek, zz, zz + 0.003, 0.0006, [hole])); for (let i = 0; i < 5; i++) { const xx = 0.935 + i * 0.027, top = Math.min(0.927, 0.788 + (xx - 0.905) * 1.72); g.push(box(0.0025, top - 0.787, 0.003, [xx, (top + 0.787) / 2, zz + 0.0015])) } for (let i = 0; i < 4; i++) { const yy = 0.81 + i * 0.03, xx = 0.91 + (yy - 0.776) * 0.574; g.push(box(1.053 - xx, 0.0025, 0.003, [(1.053 + xx) / 2, yy, zz + 0.0015])) } }
  g.push(box(0.003, 0.162, F.w + 0.013, [1.0625, 0.857, F.z]))
  const dx = 0.093, dy = 0.162, a = Math.atan2(dy, dx), L = Math.hypot(dx, dy), p = (t: number): V3 => [0.8975 + dx * t, 0.7765 + dy * t, F.z]
  for (let i = 0; i <= 7; i++) g.push(box(0.0055, 0.0028, F.w + 0.008).rotateZ(a - Math.PI / 2).translate(...p(0.02 + i * 0.137)))
  for (let i = 0; i <= 8; i++) g.push(box(L, 0.0055, 0.0028).rotateZ(a).translate(...p(0.5)).translate(0, 0, (i / 8 - 0.5) * (F.w + 0.008)))
  // collar at the top for the outside air
  g.push(plan(round(rect(0.982, Z0 - 0.0105, 1.068, Z1 + 0.0105), 0.01), 0.934, 0.945, 0.0012, [round(rect(0.99, Z0 - 0.001, 1.06, Z1 + 0.001), 0.006)]))
  // brackets: tab towards the heater, two at the back and one low
  for (const [ex, ey, ez] of [[1.045, 0.7, -0.414], [0.894, 0.7, -0.396]] as V3[]) { const a = Math.atan2(ez - z, ex - x), d = Math.hypot(ez - z, ex - x); g.push(chip(d + 0.012 - 0.087, 0.005, 0.026, 0.0015).rotateY(-a).translate(x + ((d + 0.099) / 2) * Math.cos(a), ey, z + ((d + 0.099) / 2) * Math.sin(a)), box(d + 0.004 - 0.0885, 0.02, 0.0025).rotateY(-a).translate(x + ((d + 0.0925) / 2) * Math.cos(a), ey - 0.011, z + ((d + 0.0925) / 2) * Math.sin(a))); s.push(...bolt([ex, ey - 0.0025, ez], [0, -1, 0], 0.0055, 0.004)) }
  g.push(chip(0.026, 0.022, 0.003, 0.0015, [0.9, 0.715, -0.222])); s.push(...bolt([0.9, 0.715, -0.2205], [0, 0, 1], 0.0038, 0.0022, 1.7))
  return { casing: done(g), screws: done(s), seal: done([plan(round(rect(0.985, Z0 - 0.0075, 1.065, Z1 + 0.0075), 0.009), 0.945, 0.951, 0, [round(rect(0.991, Z0, 1.059, Z1), 0.006)])]) }
}
/** Fan wheel: 43 forward-curved blades between a base plate and a rim. Built round its own axis, foot at y 0. */
export const BLADES = 43
export function buildFan() {
  const h = FAN.y1 - FAN.y0, r = FAN.r, g: G[] = []
  g.push(lathe([[0.0001, 0.03], [0.012, 0.03], [0.02, 0.026], [0.045, 0.006], [r - 0.001, 0.002], [r - 0.001, 0], [0.043, 0.003], [0.018, 0.023], [0.0001, 0.026]], 'y', [0, 0, 0], 48), lathe([[r - 0.003, h - 0.008], [r + 0.0012, h - 0.008], [r + 0.0012, h], [r - 0.003, h], [r - 0.003, h - 0.008]], 'y', [0, 0, 0], 48), lathe([[0.0125, 0.029], [0.0125, 0.034], [0.0095, 0.0365], [0.0001, 0.0365]], 'y', [0, 0, 0], 24), ...Array.from({ length: 6 }, (_, i) => box(0.024, 0.0045, 0.0016).rotateZ(-0.5).translate(0.0245, 0.0225, 0).rotateY((i / 6) * 2 * Math.PI)))
  const sec: V2[] = []; for (const o of [0, 1]) for (let i = 0; i <= 5; i++) { const t = o ? 1 - i / 5 : i / 5, q = r - 0.0125 + 0.012 * t, a = 0.075 * t * t; sec.push([q * Math.cos(a) , q * Math.sin(a) + (o ? 0.0009 : 0)]) }
  const blade = plan(sec, 0.001, h - 0.002, 0)
  for (let i = 0; i < BLADES; i++) g.push(blade.clone().rotateY((i / BLADES) * 2 * Math.PI))
  return done(g)
}
/** Nut that holds the wheel on the motor's shaft, in the middle of the hub, with the shaft's end standing out of it. DRAWING: catalogue view of the motor and fan. */
export const buildFanNut = () => done([cyl(0.0052, 0.0042, 'y', [0, 0.0386, 0], 0.0052, 6), cyl(0.0085, 0.0009, 'y', [0, 0.0369, 0], 0.0085, 20), cyl(0.0026, 0.0075, 'y', [0, 0.0412, 0], 0.0023, 12)])
/** Motor in its round plate, which screws in from below with the fan on it. */
export function buildMotor() {
  const { x, z } = FAN, g: G[] = [], s: G[] = []
  g.push(lathe([[0.0001, 0.574], [0.02, 0.574], [0.026, 0.577], [0.0275, 0.585], [0.0285, 0.606], [0.034, 0.609], [0.07, 0.6095], [0.0825, 0.6118], [0.0825, 0.6154], [0.03, 0.6154], [0.03, 0.621], [0.0001, 0.621]], 'y', [x, 0, z], 48))
  for (let i = 0; i < 12; i++) g.push(box(0.034, 0.0035, 0.0022).translate(0.052, 0, 0).rotateY(i * 0.5236).translate(x, 0.608, z))
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.55, c: V3 = [x + 0.0855 * Math.cos(a), 0.613, z + 0.0855 * Math.sin(a)]; g.push(cyl(0.0085, 0.0045, 'y', c, 0.0085, 20)); s.push(...bolt([c[0], c[1] - 0.0022, c[2]], [0, -1, 0], 0.005, 0.0035)) }
  // cooling pipe that takes a little air down to the motor
  g.push(tube([[x + 0.02, 0.59, z - 0.018], [x + 0.036, 0.586, z - 0.032], [x + 0.056, 0.59, z - 0.044], [x + 0.064, 0.609, z - 0.05]], 0.0062, 24, 12))
  g.push(chip(0.026, 0.014, 0.018, 0.002, [x - 0.036, 0.601, z + 0.016]))
  return { body: done(g), screws: done(s) }
}
/** Paper element, folds running fore and aft, as Honda draws them from the front edge to the back. */
export function buildElement() {
  const n = 30, v: number[] = [], ix: number[] = [], y0 = F.y - F.h / 2 + 0.001, y1 = F.y + F.h / 2 - 0.001
  for (let i = 0; i <= n * 2; i++) { const x = X0 + 0.003 + ((F.l - 0.006) * i) / (n * 2), y = i % 2 ? y1 : y0; v.push(x, y, Z0 + 0.0022, x, y, Z1 - 0.0022) }
  for (let i = 0; i < n * 2; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3) } // both faces
  const pl = new THREE.BufferGeometry(); pl.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); pl.setIndex(ix); const flat = pl.toNonIndexed(); flat.computeVertexNormals(); flat.setIndex([...Array(flat.attributes.position.count).keys()])
  const g: G[] = []; for (const z of [Z0 + 0.0011, Z1 - 0.0011]) g.push(box(F.l, F.h, 0.0022, [F.x, F.y, z])); for (const x of [X0 + 0.0011, X1 - 0.0011]) g.push(box(0.0022, F.h, F.w, [x, F.y, F.z]))
  // two printed arrows on the edge that faces you: air flows down
  const mark: G[] = []; for (const q of [-0.03, 0.012]) mark.push(back([[F.z + q - 0.002, F.y + 0.009], [F.z + q + 0.002, F.y + 0.009], [F.z + q + 0.002, F.y - 0.001], [F.z + q + 0.006, F.y - 0.001], [F.z + q, F.y - 0.009], [F.z + q - 0.006, F.y - 0.001], [F.z + q - 0.002, F.y - 0.001]], X0 - 0.0002, X0 + 0.0004, 0))
  return { pleats: flat, frame: done(g), mark: done(mark) }
}
/** Tray the element sits in. Its front is the lid, with a clip at each end. The round hole is over the fan. */
export function buildTray() {
  const g: G[] = [], y0 = F.y - F.h / 2 - 0.0032, y1 = F.y + F.h / 2 + 0.001, x0 = X0 - 0.0015, x1 = X1 + 0.0015, z0 = Z0 - 0.0015, z1 = Z1 + 0.0015
  // floor: rim, four arms and a ring
  g.push(plan(rect(x0, z0, x1, z1), y0, y0 + 0.002, 0, [rect(x0 + 0.01, z0 + 0.008, x1 - 0.008, z1 - 0.008)]), plan(ringOf(FAN.x, FAN.z, 0.053), y0, y0 + 0.003, 0.0004, [ringOf(FAN.x, FAN.z, 0.049)]))
  for (const s of [-1, 1]) for (const q of [-1, 1]) { const from = new THREE.Vector2(FAN.x + s * 0.035, FAN.z + q * 0.037), to = new THREE.Vector2(s > 0 ? x1 - 0.006 : x0 + 0.008, q > 0 ? z1 - 0.03 : z0 + 0.03), d = to.clone().sub(from); g.push(box(d.length(), 0.0025, 0.003).rotateY(-Math.atan2(d.y, d.x)).translate((from.x + to.x) / 2, y0 + 0.0013, (from.y + to.y) / 2)) }
  for (const z of [z0 + 0.0008, z1 - 0.0008]) g.push(box(x1 - x0, y1 - y0, 0.0016, [(x0 + x1) / 2, (y0 + y1) / 2, z])); g.push(box(0.0016, y1 - y0, z1 - z0, [x1 - 0.0008, (y0 + y1) / 2, F.z]))
  // lid
  const a = z0 - 0.008, b = z1 + 0.008, w = (b - a - 0.022) / 3, win = [0, 1, 2].map(i => round(rect(a + 0.008 + i * (w + 0.003), y0 + 0.006, a + 0.008 + i * (w + 0.003) + w, y1 - 0.004), 0.002))
  g.push(back(round(rect(a, y0 - 0.003, b, y1 + 0.003), 0.0025), x0 - 0.007, x0 - 0.001, 0.0006, win), back(rect(a + 0.004, y0, b - 0.004, y1), x0 - 0.0014, x0, 0))
  for (const y of [y0 - 0.0035, y1 + 0.0035]) g.push(chip(0.01, 0.002, b - a, 0.0006, [x0 - 0.004, y, F.z]))
  for (const s of [a - 0.004, b + 0.004]) g.push(chip(0.018, 0.015, 0.0025, 0.0012, [x0 + 0.004, F.y, s]), chip(0.004, 0.018, 0.008, 0.0012, [x0 - 0.006, F.y, s]), chip(0.004, 0.012, 0.005, 0.001, [x0 + 0.0115, F.y, s]))
  return done(g)
}
/** Flap between outside and cabin air: a quarter drum on a spindle. Built at its pivot, set to outside air. */
export function buildRecirc() {
  const w = RECIRC.z1 - RECIRC.z0 - 0.006, g: G[] = [], n = 10, r = 0.062, p: V2[] = []
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 - 1.05 + (i / n) * 0.95; p.push([r * Math.cos(a), r * Math.sin(a)]) } for (let i = n; i >= 0; i--) { const a = -Math.PI / 2 - 1.05 + (i / n) * 0.95; p.push([(r - 0.0022) * Math.cos(a), (r - 0.0022) * Math.sin(a)]) }
  g.push(side(p, -w / 2, w / 2, 0)); for (const s of [-1, 1]) g.push(side([[0, 0.004], p[0], p[Math.floor(n / 2)], p[n], [0.004, 0]], s * w / 2 - 0.001, s * w / 2 + 0.001, 0)); g.push(cyl(0.0035, w + 0.016, 'z', [0, 0, 0], 0.0035, 14))
  return done(g)
}
/** Duct from the opening under the windscreen down to the blower ("duct, intake"). */
export function buildIntake() {
  const z0 = Z0 + 0.001, z1 = Z1 - 0.001, X = 1.108 /* flush with the bulkhead until it has its opening */, o = round([[0.986, 0.951], [1.063, 0.951], [X, 0.935], [X, 0.96], [1.066, 0.973], [1.0, 0.973]], 0.005), g: G[] = [], f: G[] = []
  g.push(side(o, z0, z1, 0.0014)); g.push(plan(round(rect(0.982, z0 - 0.009, 1.066, z1 + 0.009), 0.008), 0.951, 0.9545, 0.0006))
  for (let i = 0; i < 5; i++) g.push(chip(0.05, 0.004, 0.003, 0.0008, [1.03, 0.9735, z0 + 0.02 + i * 0.0355]))
  g.push(chip(0.014, 0.003, 0.02, 0.001, [0.988, 0.965, F.z])); f.push(back(round(rect(z0 - 0.003, 0.932, z1 + 0.003, 0.963), 0.004), X - 0.0025, X + 0.0035, 0, [round(rect(z0 + 0.003, 0.938, z1 - 0.003, 0.957), 0.003)]))
  return { duct: done(g), seal: done(f) }
}

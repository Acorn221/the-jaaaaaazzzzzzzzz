/**
 * Evaporator and everything on its end: tray, expansion valve, pipes, cover, sensor, drain hose. Metres, car axes.
 * MEASURED: parts makers give the core of the American 2007 and 2008 car as 254 x 206 x 51 mm (Four Seasons 44088) and 255 x 210 x 58 (TYC 97201). No size
 * was found for this car's own part, 80213-SAA-003. Pipe sizes follow the O-rings on this car's list: 8 mm and 5/8 inch.
 * HOW IT LIES: Honda's manual pulls it out sideways towards the blower, on the passenger's side, after the blower and the duct piece. It stands upright and leans.
 * That the 254 mm side is upright is read from the manual's drawings. EST: its place, lean, tubes and tanks.
 */
import * as THREE from 'three'
import { chip, bolt, done, duct, round, side, type V2, type V3 } from './shapes'
import { box, cyl, lathe, rbox, tube } from '../../geo/mech'
import { bent, finBlock, ring, THROUGH, upTo } from './matrix'
type G = THREE.BufferGeometry
/** Middle of the core, its size (thick, tall, across the car) and how far its top leans forward. */
export const EVA = { x: 0.985, y: 0.657, z: -0.05, t: 0.051, h: 0.254, w: 0.206, lean: 0.12 }
export const LEFT = EVA.z - EVA.w / 2
/** Both pipes where they pass the bulkhead: thin liquid pipe above, thick suction pipe below. Agreed with bay/. */
export const AC = { x: 1.112, z: -0.165, liquid: 0.762, suction: 0.715, end: 1.165 }
const lean = (g: G) => g.translate(-EVA.x, -EVA.y, 0).rotateZ(-EVA.lean).translate(EVA.x, EVA.y, 0)

export function buildEvaporator() {
  const { x, y, z, t, h, w } = EVA, a: G[] = [], TK = 0.03, ch = h - 2 * TK
  for (const s of [1, -1]) for (const q of [1, -1]) a.push(rbox(t / 2 - 0.001, TK, w, 0.007, [x + q * t / 4, y + s * (h / 2 - TK / 2), z]))
  for (let i = 0; i < 21; i++) a.push(box(t, ch + 0.004, 0.0022, [x, y, z + (i - 10) * 0.01]))
  // fitting block at the top of the passenger's end, with its two ports side by side up and down
  const fx = x + 0.022, fz = LEFT - 0.006
  const cap = (r: number): V2[] => Array.from({ length: 28 }, (_, i) => { const q = (i / 28) * 2 * Math.PI; return [fx + r * Math.cos(q), 0.7385 + 0.0235 * (Math.sin(q) >= 0 ? 1 : -1) + r * Math.sin(q)] })
  a.push(side(cap(0.0155), fz - 0.0065, fz - 0.0005, 0.001), side(cap(0.011), fz, fz + 0.0075, 0.0005))
  for (const [yy, r] of [[0.715, 0.0095], [0.762, 0.0065]]) a.push(lathe([[r - 0.0025, 0], [r, 0], [r, 0.004], [r - 0.0025, 0.004], [r - 0.0025, 0]], 'z', [fx, yy, fz - 0.0095], 24))
  return { fins: lean(finBlock(t - 0.004, ch, w - 0.004, [x, y, z], 'y')), metal: lean(done(a)) }
}
/** Slotted plate under the core ("tray"), which comes out with it. */
export function buildTray(): G {
  const { x, y, z, t, h, w } = EVA, b = y - h / 2, g: G[] = []
  g.push(box(t + 0.008, 0.002, w + 0.004, [x, b - 0.003, z]))
  for (const s of [1, -1]) g.push(box(0.002, 0.034, w + 0.004, [x + s * (t / 2 + 0.003), b + 0.013, z]), ...Array.from({ length: 6 }, (_, i) => box(0.0035, 0.03, 0.003, [x + s * (t / 2 + 0.0045), b + 0.013, z - 0.09 + i * 0.036])))
  for (let i = 0; i < 9; i++) g.push(box(t, 0.004, 0.0025, [x, b - 0.005, z - 0.09 + i * 0.0225]))
  g.push(box(t + 0.006, 0.034, 0.002, [x, b + 0.013, z + w / 2 + 0.002]))
  return lean(done(g))
}
const VX = 1.012, VZ = -0.176
/** Block type expansion valve on the core's fittings, with its round head. */
export function buildValve() {
  const g: G[] = [], y = 0.7385
  g.push(chip(0.034, 0.066, 0.02, 0.002, [VX, y, VZ]), chip(0.022, 0.016, 0.016, 0.002, [VX, y - 0.038, VZ]))
  g.push(lathe([[0.0001, 0], [0.008, 0], [0.008, 0.004], [0.0165, 0.006], [0.0175, 0.008], [0.0165, 0.01], [0.007, 0.012], [0.004, 0.018], [0.0001, 0.018]], 'y', [VX, y + 0.033, VZ], 28))
  return { body: done(g), rings: done([[0.0105, 0.715], [0.0063, 0.762]].map(([r, yy]) => new THREE.TorusGeometry(r, 0.0013, 8, 26).rotateY(Math.PI / 2).translate(VX + 0.0178, yy, VZ))) }
}
/** The two pipes from the valve through the bulkhead, their flange and long bolts, and the oval grommet. */
export function buildAcPipes() {
  const g: G[] = [], X = VX + 0.018, z = AC.z, r1 = 0.008, r2 = 0.004, m: G[] = []
  g.push(chip(0.012, 0.074, 0.026, 0.004, [X + 0.007, 0.7385, VZ]))
  const S: V3[] = [[X + 0.01, AC.suction, VZ], [X + 0.035, AC.suction, VZ + 0.002], [X + 0.052, AC.suction, z], [AC.end - 0.003, AC.suction, z]], L: V3[] = [[X + 0.01, AC.liquid, VZ], [X + 0.03, AC.liquid, VZ + 0.002], [X + 0.05, AC.liquid, z], [AC.end - 0.003, AC.liquid, z]]
  g.push(bent(upTo(S), r1, 0.02), bent(upTo(L), r2, 0.014, 12))
  // quick joints in the engine bay
  if (THROUGH) g.push(ring(S[3], S[2], 0, 0.02, 0.0125, 0.006), ring(S[3], S[2], 0.026, 0.004, 0.0135), ring(L[3], L[2], 0, 0.018, 0.0085, 0.003), ring(L[3], L[2], 0.023, 0.004, 0.0092))
  for (const [yy, dz] of [[0.7435, 0.0085], [0.733, -0.0085]]) m.push(cyl(0.0045, 0.006, 'x', [X + 0.016, yy, VZ + dz], 0.0045, 16), cyl(0.0028, 0.04, 'x', [X - 0.006, yy, VZ + dz], 0.0028, 12))
  const o = (w: number, h: number): V2[] => Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); return [w / 2 * c, (h / 2 - w / 2) * Math.sign(s) * Math.min(1, Math.abs(s) * 4) + w / 2 * s] })
  const rub = [[0.056, 0.096, 0.006, 0], [0.047, 0.087, 0.012, 0.009], [0.05, 0.09, 0.005, 0.0165]].map(([w, h, d, dx]) => side(o(w, h), 0, d, 0.0015).rotateY(Math.PI / 2).translate(AC.x - 0.009 + dx, 0.7385, z))
  rub.push(ring([AC.x + 0.03, AC.suction, z], [AC.x, AC.suction, z], 0, 0.016, 0.0125, 0.007), ring([AC.x + 0.028, AC.liquid, z], [AC.x, AC.liquid, z], 0, 0.014, 0.0085, 0.0035))
  return { pipes: done(g), bolts: done(m), grommet: THROUGH ? done(rub) : null }
}
/** Foam lined plastic cover over the valve, screwed on from the passenger's side. */
export function buildValveCover() {
  const p = round([[0.986, 0.692], [1.06, 0.692], [1.074, 0.704], [1.074, 0.7905], [1.012, 0.7905], [0.986, 0.782]], 0.007), g: G[] = []
  const inn = p.map(([x, y]): V2 => [1.03 + (x - 1.03) * 0.955, 0.741 + (y - 0.741) * 0.96])
  // open round the two pipes, where they come out of its front
  const run = (a: V2[]) => [...a.slice(21), ...a.slice(0, 15)]; g.push(side([...run(p), ...run(inn).reverse()], -0.1975, -0.158, 0), box(0.0018, 0.032, 0.0395, [1.0731, 0.7408, -0.17775]), box(0.0018, 0.0135, 0.0395, [1.0731, 0.7748, -0.17775])); g.push(side(p, -0.1995, -0.1975, 0.0005))
  g.push(side(round([[1.0, 0.71], [1.05, 0.71], [1.05, 0.772], [1.0, 0.772]], 0.005), -0.2015, -0.1985, 0.001))
  const s: G[] = []
  for (const [x, y] of [[0.981, 0.7], [1.0, 0.7955]]) { g.push(chip(0.014, 0.012, 0.003, 0.002, [x, y, -0.16])); s.push(...bolt([x, y, -0.1615], [0, 0, -1], 0.0038, 0.0022, 1.7)) }
  return { cover: done(g), screws: done(s) }
}
/** Sensor clipped into the fins and its lead. */
export function buildSensor() {
  const g: G[] = []
  g.push(chip(0.006, 0.04, 0.007, 0.0015, [0.9515, 0.615, -0.1]), cyl(0.0022, 0.03, 'x', [0.964, 0.6, -0.1], 0.0022, 10))
  g.push(tube([[0.95, 0.633, -0.1], [0.936, 0.644, -0.118], [0.9225, 0.643, -0.142], [0.921, 0.64, -0.165], [0.9195, 0.62, -0.182], [0.9195, 0.6, -0.184]], 0.0019, 36, 8), chip(0.014, 0.022, 0.011, 0.002, [0.9185, 0.588, -0.184]), chip(0.011, 0.012, 0.009, 0.0015, [0.9185, 0.572, -0.184]))
  return done(g)
}
/** Rubber drain hose from the spout under the casing to a hole in the floor, with its clamp. */
export const DRAIN = { from: [0.93, 0.5, -0.08] as V3, to: [0.932, 0.37, -0.115] as V3 }
export function buildDrain(to: V3 = DRAIN.to) {
  const f = DRAIN.from, p: V3[] = [[f[0], f[1] - 0.006, f[2]], [f[0], f[1] - 0.03, f[2]], [f[0] - 0.006, f[1] - 0.06, f[2] - 0.012], [to[0], to[1] + 0.035, to[2]], [to[0], to[1] - 0.012, to[2]]], u: V3 = [1, 0, 0]
  return { hose: done([duct(p.map(q => ({ p: q, u, w: 0.0105, h: 0.0105, sq: 2 })), 7, 16)]), clamp: done([lathe([[0.0108, 0], [0.0124, 0], [0.0124, 0.006], [0.0108, 0.006], [0.0108, 0]], 'y', [f[0], f[1] - 0.022, f[2]], 24), chip(0.006, 0.006, 0.008, 0.001, [f[0] - 0.014, f[1] - 0.019, f[2]])]) }
}

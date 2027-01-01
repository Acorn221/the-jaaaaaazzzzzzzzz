/**
 * The flaps inside the heater, the levers that turn them and the three cables from the panel. Metres, car axes.
 * SOURCED (Honda's workshop manual, heater control cable adjustment; a left-hand-drive car, "RHD type is symmetrical"): one cable each for temperature (79680-SAA-003), air direction
 * (79685-SAA-003) and fresh or recirculated air (79675-SAA-003). Each ends in an eye over a pin on its lever, and a clamp holds its sheath just before that. The temperature lever is a ribbed
 * arm on a round-headed screw with a slotted fan plate; the air direction lever has a crescent loop; the third is at the blower's upper corner beside the cabin air grid.
 * EST: everything inside the casing (the manual shows no section through it), every size, and the cables' routes behind the panel.
 */
import * as THREE from 'three'
import { chip, done, round, side, type V2, type V3 } from './shapes'
import { box, cyl, lathe, tube } from '../../geo/mech'
import { DRUM, SIDE } from './casing'
import { RECIRC } from './blower'
type G = THREE.BufferGeometry
const D = Math.PI / 180, W = SIDE.r - SIDE.l
/** Across the car: middle of the box, and the planes the levers turn in */
export const MID = (SIDE.r + SIDE.l) / 2
const LEVER = { mix: SIDE.l - 0.0065, mode: SIDE.l - 0.0175, fresh: -0.2175 }
/** Hinge of the temperature flap: over the matrix's top edge. */
export const MIX = { x: 0.8865, y: 0.7605, len: 0.08 }
/** Angle of the temperature flap about z, 0 pointing forward. Cold: it lies back over the matrix's outlet. Hot: it lies forward over the way past the matrix. */
export const mixAngle = (stop: number) => (135 - (133 * Math.min(7, Math.max(0, stop))) / 7) * D
/** Middle of the air direction drum's shell. At the front it shuts the windscreen's opening, at the back the face vents'. */
const MODE = [48, 66, 90, 112, 135]
export const modeAngle = (stop: number) => MODE[Math.min(4, Math.max(0, Math.round(stop)))] * D
/** Same swing as the flap itself, blower.ts */
export const freshAngle = (fresh: boolean) => (fresh ? 0 : -0.95)
/** Pins the cables' eyes sit on: turning point, radius, and the pin's angle when the flap is at 0 */
export const PINS = {
  mix: { c: [MIX.x, MIX.y, LEVER.mix] as V3, r: 0.022, a: 201.5 * D },
  mode: { c: [DRUM.x, DRUM.y, LEVER.mode] as V3, r: 0.03, a: 178.5 * D },
  fresh: { c: [RECIRC.x, RECIRC.y, LEVER.fresh] as V3, r: 0.026, a: 327 * D },
}
export type Cable = keyof typeof PINS
export const pin = (k: Cable, turn: number): V2 => { const p = PINS[k]; return [p.c[0] + p.r * Math.cos(p.a + turn), p.c[1] + p.r * Math.sin(p.a + turn)] }
/** Where each sheath ends, in its clamp. The bare wire runs from here to the pin, and is drawn by the scene as it moves. */
export const ENDS: Record<Cable, V3> = { mix: [0.838, 0.757, LEVER.mix - 0.0065], mode: [0.856, 0.823, LEVER.mode - 0.0065], fresh: [1.008, 0.88, LEVER.fresh + 0.0065] }
/** Sheaths from behind the panel. The temperature cable starts behind the right-hand knob, the air direction cable behind the left-hand one, the third behind the slider. */
export const ROUTES: Record<Cable, V3[]> = {
  mix: [[0.605, 0.805, 0.062], [0.64, 0.805, 0.045], [0.69, 0.803, 0.0], [0.755, 0.795, -0.07], [0.795, 0.785, -0.118], [0.815, 0.772, -0.146], ENDS.mix],
  mode: [[0.605, 0.805, -0.064], [0.64, 0.807, -0.063], [0.69, 0.812, -0.066], [0.755, 0.819, -0.085], [0.8, 0.822, -0.125], [0.828, 0.823, -0.156], ENDS.mode],
  fresh: [[0.56, 0.8225, -0.034], [0.61, 0.817, -0.036], [0.69, 0.819, -0.045], [0.755, 0.829, -0.07], [0.81, 0.836, -0.135], [0.862, 0.829, -0.183], [0.93, 0.836, -0.199], [0.98, 0.863, -0.209], ENDS.fresh],
}
const eye = (x: number, y: number, z: number): G[] => [new THREE.TorusGeometry(0.0034, 0.0007, 6, 18).translate(x, y, z)]
const at = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]
/** Arm of even width round two circles */
function arm(r0: number, x: number, r1: number): V2[] { const n = 10, p: V2[] = []; for (let i = 0; i <= n; i++) p.push([r0 * Math.cos(Math.PI / 2 + (i / n) * Math.PI), r0 * Math.sin(Math.PI / 2 + (i / n) * Math.PI)]); for (let i = 0; i <= n; i++) p.push([x + r1 * Math.cos(-Math.PI / 2 + (i / n) * Math.PI), r1 * Math.sin(-Math.PI / 2 + (i / n) * Math.PI)]); return p }
const hub = (r: number, z0: number, z1: number) => cyl(r, z1 - z0, 'z', [0, 0, (z0 + z1) / 2], r, 18)

/** Temperature flap, pointing forward from its own hinge. Its rim carries a soft lip. */
export function buildMix() {
  const w = W - 0.012, l = MIX.len
  return {
    plate: done([box(l - 0.007, 0.002, w, [l / 2, 0, 0]), cyl(0.0033, w + 0.004, 'z', [0, 0, 0], 0.0033, 14), ...[-0.06, 0, 0.06].map(z => box(l * 0.7, 0.0045, 0.0018, [l * 0.4, 0, z]))]),
    lip: done([box(0.007, 0.0034, w, [l - 0.0035, 0, 0]), ...[-1, 1].map(s => box(l - 0.01, 0.003, 0.0025, [l / 2, 0, s * (w / 2 + 0.0005)]))]),
  }
}
/** Air direction drum: a curved shell on two end webs, its middle along x. */
export function buildMode(): G {
  const R = DRUM.r - 0.008, T = 0.0022, S = 42 * D, w = W - 0.012, n = 12, a = (i: number) => -S + (2 * S * i) / n
  const shell: V2[] = [...Array.from({ length: n + 1 }, (_, i) => at(R, a(i))), ...Array.from({ length: n + 1 }, (_, i) => at(R - T, a(n - i)))], web: V2[] = [[-0.004, -0.004], ...Array.from({ length: 7 }, (_, i) => at(R - T / 2, -S + (2 * S * i) / 6)), [-0.004, 0.004]]
  return done([side(shell, -w / 2, w / 2, 0), ...[-1, 1].map(s => side(web, s * (w / 2 - 0.001) - 0.001, s * (w / 2 - 0.001) + 0.001, 0)), cyl(0.0035, w + 0.004, 'z', [0, 0, 0], 0.0035, 14)])
}
/** The three levers, each at its own turning point with its flap at angle 0. `z` falls towards the passenger. */
export function buildLevers() {
  const P = PINS, k = 0.003
  // temperature: ribbed arm out to the pin, fan plate with a slot on the other side, round-headed screw in the middle
  const M = P.mix, m: G[] = [side(arm(0.0075, 0.026, 0.0055), -k / 2, k / 2, 0), hub(0.0062, -0.003, 0.0065), cyl(0.0024, 0.0085, 'z', [M.r, 0, -0.0055], 0.0022, 12), cyl(0.0042, 0.002, 'z', [M.r, 0, -0.0025], 0.0042, 14)]
  for (const y of [-0.0028, 0.0028]) m.push(box(0.018, 0.0012, 0.0014, [0.0125, y, -k / 2 - 0.0006]))
  const fan = round([[-0.004, -0.0065], [-0.021, -0.0125], [-0.0235, 0], [-0.021, 0.0125], [-0.004, 0.0065]], 0.003), slot = round([[-0.0185, -0.006], [-0.016, -0.006], [-0.016, 0.006], [-0.0185, 0.006]], 0.001); m.push(side(fan, -k / 2, k / 2, 0, [slot]))
  const screw = lathe([[0.0001, -0.0062], [0.003, -0.0058], [0.0052, -0.0042], [0.0056, -0.003], [0.0001, -0.003]], 'z', [0, 0, 0], 18)
  // air direction: arm to the pin, and on the far side a crescent loop open in the middle
  const O = P.mode, n = 14, S = 58 * D, c = (r: number, q = 0): V2[] => Array.from({ length: n + 1 }, (_, i) => at(r, Math.PI - S + q + ((2 * S - 2 * q) * i) / n)), cres = round([...c(0.042), ...c(0.0255).reverse()], 0.004, 3), gap = round([...c(0.0385, 0.12), ...c(0.0305, 0.16).reverse()], 0.002, 3)
  const o: G[] = [side(arm(0.0085, 0.034, 0.0055), -k / 2, k / 2, 0), side(cres, -k / 2, k / 2, 0, [gap]), side(round([[0.004, -0.0065], [0.004, 0.0065], [-0.027, 0.0095], [-0.027, -0.0095]], 0.002, 2), -k / 2, k / 2, 0), hub(0.007, -0.0035, 0.0165), cyl(0.0024, 0.0085, 'z', [O.r, 0, -0.0055], 0.0022, 12), box(0.02, 0.0014, 0.0016, [0.018, 0, -k / 2 - 0.0007])]
  // fresh and recirculated: short arm at the blower's corner, its pin towards the driver
  const F = P.fresh, f: G[] = [side(arm(0.007, 0.03, 0.005), -k / 2, k / 2, 0), hub(0.0055, -0.0035, 0.003), cyl(0.0024, 0.0085, 'z', [F.r, 0, 0.0055], 0.0022, 12)]
  const turn = (g: G, a: number) => g.rotateZ(a)
  return {
    mix: turn(done(m), M.a), mode: turn(done(o), O.a), fresh: turn(done(f), F.a),
    mixEye: turn(done([...eye(M.r, 0, -0.0065), screw]), M.a), modeEye: turn(done(eye(O.r, 0, -0.0065)), O.a), freshEye: turn(done(eye(F.r, 0, 0.0065)), F.a),
  }
}
/** Sheaths with the thicker sleeve half way that the catalogue draws, and the clamps that hold their ends. */
export function buildCables() {
  const s: G[] = [], c: G[] = [], n: Record<Cable, number> = { mix: 40, mode: 40, fresh: 60 }
  for (const k of Object.keys(ROUTES) as Cable[]) {
    const p = ROUTES[k], C = new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal')
    s.push(tube(p, 0.0021, n[k], 6), tube([0.42, 0.47, 0.52, 0.57, 0.62].map(t => C.getPointAt(t).toArray() as V3), 0.0034, 12, 10))
    // clamp: a saddle with a hinged jaw, on a foot against the casing
    const e = C.getPointAt(0.965), q = C.getTangentAt(0.965), a = Math.atan2(q.y, q.x), into = k === 'fresh' ? -1 : 1, foot = k === 'mode' ? 0.0165 : k === 'mix' ? 0.0055 : 0.003, put = (g: G) => g.rotateZ(a).translate(e.x, e.y, e.z)
    c.push(put(chip(0.012, 0.0016, 0.0062, 0.0004, [0, -0.0029, 0])), put(chip(0.01, 0.0016, 0.0062, 0.0004, [0, 0.0029, 0])), put(chip(0.012, 0.0074, 0.0016, 0.0004, [0, 0, into * 0.0032])), put(chip(0.009, 0.008, foot, 0.0004, [0, 0, into * (0.004 + foot / 2)])), put(chip(0.004, 0.0035, 0.0062, 0.0006, [-0.006, 0.0042, 0])))
  }
  // bare ends behind the panel, bent like a Z where they hook in
  const z: G[] = []; for (const k of Object.keys(ROUTES) as Cable[]) { const [x, y, w] = ROUTES[k][0]; z.push(tube([[x + 0.002, y, w], [x - 0.016, y, w], [x - 0.0175, y, w + 0.0015], [x - 0.0175, y, w + 0.007], [x - 0.019, y, w + 0.0085], [x - 0.024, y, w + 0.0085]], 0.0007, 16, 6)) }
  return { sheath: done(s), clamps: done(c), wire: done(z), run: cyl(0.0007, 1, 'x', [0.5, 0, 0], 0.0007, 6) }
}

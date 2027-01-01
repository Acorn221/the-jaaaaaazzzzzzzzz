/** Small parts of the gearbox: bearings, synchros, shift gear, clutch. Shapes from the workshop manual's drawings unless marked EST. */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { DIFF } from '../../data/layout'
import { bar, circle, coil, dogs, gearOutline, hull, merge, pipe, plate, ring, turned, type V2 } from '../../geo/gears'
import * as L from './layout'
import { SPLINE } from './synchro'
import { fromPhoto, place, SENSOR_PHOTO, TURN } from './face'
import { SHIFT_AT, SHIFT_N } from './trace'

type G = THREE.BufferGeometry
const PI = Math.PI, TAU = PI * 2
export const move = (g: G, x: number, y: number, z: number) => g.translate(x, y, z)
export const around = (n: number, f: (a: number, i: number) => G | G[], from = 0) => Array.from({ length: n }, (_, i) => f(from + (i * TAU) / n, i)).flat()
const polar = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]
/** Annular block from angle a0 to a1. */
export function arc(ro: number, ri: number, a0: number, a1: number, z0: number, z1: number, n = 10) {
  const p: V2[] = []
  for (let i = 0; i <= n; i++) p.push(polar(ro, a0 + ((a1 - a0) * i) / n)); for (let i = n; i >= 0; i--) p.push(polar(ri, a0 + ((a1 - a0) * i) / n))
  return plate(p, z0, z1)
}
interface Brg { z: number; ro: number; ri: number; w: number; groove?: number; /** side that carries the shield: 1 = towards the clutch */ shield?: 1 | -1 }
/** Deep-groove ball bearing: grooved races, balls and a pressed cage. */
export function ballBearing({ z, ro, ri, w, groove: cut, shield = 1 }: Brg) {
  const mid = (ro + ri) / 2, br = (ro - ri) * 0.29, h = w / 2, t = (ro - ri) * 0.27, n = Math.floor((PI * mid) / br * 0.72), c = 0.0007
  const groove = (s: 1 | -1): V2[] => [-1, -0.6, 0, 0.6, 1].map(k => [k * br * 0.62, mid + s * br * Math.sqrt(1 - (k * 0.62) ** 2)])
  const races = [
    turned([[-h, ro - t], [-h, ro - c], [-h + c, ro], ...(cut === undefined ? [] : [[cut - 0.0009, ro], [cut - 0.0009, ro - 0.0011], [cut + 0.0009, ro - 0.0011], [cut + 0.0009, ro]] as V2[]), [h - c, ro], [h, ro - c], [h, ro - t], ...groove(1).reverse(), [-h, ro - t]], 44),
    turned([[-h, ri], [-h, ri + t], ...groove(-1), [h, ri + t], [h, ri], [-h, ri]], 40),
  ]
  const balls = around(n, a => move(new THREE.SphereGeometry(br, 9, 6), ...polar(mid, a), 0))
  // cage: two thin rings that bulge round each ball
  const cage = [-1, 1].map(s => ring(mid + br * 0.32, mid - br * 0.32, s * br * 0.72 - 0.0003, s * br * 0.72 + 0.0003, 48)).concat(around(n, a => { const g = new THREE.BoxGeometry(br * 0.5, br * 0.3, br * 1.44); g.rotateZ(a); return move(g, ...polar(mid, a), 0) }, PI / n))
  const s0 = shield * (h - 0.0004), s1 = shield * (h - 0.0012)
  return { steel: move(merge([...races, ...balls]), 0, 0, z), cage: move(merge(cage), 0, 0, z), seal: move(ring(ro - t + 0.0004, ri + t - 0.0004, Math.min(s0, s1), Math.max(s0, s1), 48), 0, 0, z) }
}
/** Caged needle bearing. */
export function needleBearing({ z, ro, ri, w }: Brg) {
  const r = 0.0014, mid = ri + r, n = Math.floor((TAU * mid) / (r * 2.9))
  const cup = turned([[-w / 2, ri + 0.0008], [-w / 2, ro], [w / 2, ro], [w / 2, ri + 0.0008], [w / 2 - 0.001, ri + 0.0008], [w / 2 - 0.001, ri + 2 * r], [-w / 2 + 0.001, ri + 2 * r], [-w / 2 + 0.001, ri + 0.0008], [-w / 2, ri + 0.0008]], 48)
  const needles = around(n, a => { const g = new THREE.CylinderGeometry(r, r, w - 0.0035, 7); g.rotateX(PI / 2); return move(g, ...polar(mid, a), 0) })
  const cage = [1, -1].map(s => ring(mid + 0.0009, mid - 0.0009, s * (w / 2 - 0.0016) - 0.0005, s * (w / 2 - 0.0016) + 0.0005, 48))
  return { steel: move(merge([cup, ...needles]), 0, 0, z), cage: move(merge(cage), 0, 0, z) }
}
/** Lip seal: steel case, rubber lip and garter spring. Outside x bore x width as the manual gives them. */
export const lipSeal = (ri: number, ro: number, w: number, z: number) => move(turned([[-w / 2, ro - 0.0015], [-w / 2, ro], [w / 2, ro], [w / 2, ri + 0.003], [w / 2 - 0.001, ri + 0.002], [0.0008, ri + 0.0003], [-0.0004, ri], [-0.002, ri + 0.0014], [-0.0016, ri + 0.003], [w / 2 - 0.0016, ri + 0.004], [w / 2 - 0.0016, ro - 0.0015], [-w / 2, ro - 0.0015]], 48), 0, 0, z)
/** Open snap ring. */
export const snapRing = (ro: number, ri: number, z: number, w = 0.0016, gap = 0.25) => arc(ro, ri, gap / 2, TAU - gap / 2, z - w / 2, z + w / 2, 44)

export const DOG = 0.003
/** Dog teeth on the side of a free gear, pointing at the hub. */
export const dogRing = (r: number, bore: number, dir: number) => { const g = dogs(SPLINE, r - 0.0004, bore, DOG); if (dir < 0) g.rotateY(PI).rotateZ(PI / SPLINE); return g }
// ---- shift gear -------------------------------------------------------------------------------------------------------
const N3 = 0.0036 // depth of the detent notches is a share of this
/** Selector rod with its detent notches, one per position, spaced by the travel. `out` = direction the detent ball sits. z relative to the sleeve. */
export function rod(z0: number, z1: number, detent: number, notches: number[]) {
  const p: V2[] = [[z0, 0], [z0, L.ROD_R - 0.001], [z0 + 0.001, L.ROD_R]]
  for (const n of [...notches].sort((a, b) => a - b)) p.push([detent + n - 0.0019, L.ROD_R], [detent + n, L.ROD_R - N3 * 0.4], [detent + n + 0.0019, L.ROD_R])
  p.push([z1 - 0.001, L.ROD_R], [z1, L.ROD_R - 0.001], [z1, 0]); return turned(p, 24)
}
/** Fork, built with its rod on +x: tapered arms, pads that run in the groove, a ribbed web and a clamping boss. Origin at the sleeve centre. */
export function fork(s: typeof L.SYNC.a, at: number, w: number, dz: number, narrow: boolean) {
  const g = s.body - 0.0043, o = s.body + 0.0062, reach = narrow ? 1.12 : 1.5, out: V2[] = [], inn: V2[] = []
  for (let i = 0; i <= 28; i++) { const a = -reach + (2 * reach * i) / 28, k = Math.abs(a) / reach; out.push(polar(o + 0.004 * (1 - k * k) - 0.002 * k, a)); inn.push(polar(s.body + 0.0007, a)) }
  const claw = plate([...out, ...inn.reverse()], dz - w * 0.36, dz + w * 0.36)
  const pads = [-1, 1].map(k => arc(s.body + 0.0012, g, k * reach - 0.17 * k, k * reach, dz - w / 2, dz + w / 2, 4)).concat(arc(s.body + 0.0012, g, -0.16, 0.16, dz - w / 2, dz + w / 2, 5))
  const web = plate(hull([[at, 0, L.ROD_R + 0.002], [o - 0.001, 0.012, 0.004], [o - 0.001, -0.012, 0.004]]), dz - w * 0.3, dz + w * 0.3, [[at, 0, L.ROD_R - 0.0002]])
  const boss = move(ring(L.ROD_R + 0.0036, L.ROD_R - 0.0002, dz - 0.011, dz + 0.011, 28), at, 0, 0)
  const parts = [claw, ...pads, web, boss]
  return merge(parts)
}
/** Piece on a rod with the slot for the shift arm, in shaft axes; z relative to the slot. */
export function shiftPiece(k: 'A' | 'B' | 'C') {
  const [x, y] = L.ROD_XY[k], ty = L.SHIFT_T0 + L.GATE[k], cy = shiftPoint(ty)[1], cx = shiftPoint(ty)[0] + L.ARM_R, h = 0.0045
  const jaw = [-1, 1].map(s => { const g = new THREE.BoxGeometry(0.013, h * 2, 0.0055); return move(g, cx + 0.002, cy, s * 0.0068) })
  const back = move(new THREE.BoxGeometry(0.006, h * 2, 0.0191), cx + 0.0095, cy, 0)
  // B and C climb over the rods between them and the shift arm
  const via: [number, number, number][] = k === 'A' ? [] : k === 'B' ? [[x - 0.0095, y + 0.0062, 0.0036]] : [[x - 0.012, y + 0.0085, 0.0036], [x - 0.036, y + 0.0083, 0.0034]]
  const way: [number, number, number][] = [[x, y, L.ROD_R + 0.003], ...via, [cx + 0.0095, cy, h * 0.9]], arm = way.slice(1).map((q, i) => plate(hull([way[i], q]), -0.0075, 0.0075, i ? [] : [[x, y, L.ROD_R - 0.0002]]))
  return merge([...jaw, back, ...arm, move(ring(L.ROD_R + 0.0034, L.ROD_R - 0.0002, -0.012, 0.012, 24), x, y, 0)])
}
/** Point on the shift shaft's axis, t from the opening (positive = outside). */
export const shiftPoint = (t: number): V2 => [SHIFT_AT[0] + SHIFT_N[0] * t, SHIFT_AT[1] + SHIFT_N[1] * t]
/** Shift lever, shaft, arm and interlock, built along +y with the origin on the opening; the arm points along +x. */
export function shiftShaft() {
  const y = L.SHIFT_T0, up = 0.056
  const outer = hull([[0, 0, 0.0125], [0.034, 0, 0.0115]]), flat = (o: V2[], y0: number, y1: number, holes: [number, number, number][] = []) => plate(o, y0, y1, holes).rotateX(-PI / 2)
  const steel = merge([
    bar([0, y - 0.017, 0], [0, up + 0.007, 0], 0.007), bar([0, 0.028, 0], [0, up - 0.004, 0], 0.009),
    flat(outer, up - 0.004, up + 0.0005), flat(hull([[0, 0, 0.011], [-0.03, 0, 0.009]]), up - 0.004, up + 0.0005), bar([0.034, up, 0], [0.034, up + 0.0225, 0], 0.0042),
  ])
  // PHOTO: a long bar with chamfered edges on a flat plated arm
  const oct: V2[] = [[-0.013, -0.009], [-0.009, -0.013], [0.009, -0.013], [0.013, -0.009], [0.013, 0.009], [0.009, 0.013], [-0.009, 0.013], [-0.013, 0.009]]
  const weight = merge([move(plate(oct.map(([a, b]): V2 => [a, b * 1.25]), -0.037, 0.037).rotateY(1.19), -0.088, up - 0.006, -0.062), flat(hull([[0, 0, 0.0115], [-0.066, 0.05, 0.0085]]), up - 0.0085, up - 0.004)])
  const finger = merge([ // hub of the shift arm, and its finger
    bar([0, y - 0.008, 0], [0, y + 0.008, 0], 0.0115), flat(hull([[0.004, 0, 0.008], [L.ARM_R - 0.0032, 0, 0.0034]]), y - 0.0035, y + 0.0035),
  ])
  return { steel, weight, finger }
}
/** Interlock: a bracket that slides with the arm but cannot turn, and blocks the two rods that are not selected. */
export function interlock() {
  const y = L.SHIFT_T0, U = [-1, 1].map(s => { const g = plate(hull([[0, 0, 0.0125], [0.0235, 0, 0.004], [-0.02, 0, 0.007]]), 0, 0.0018, [[0, 0, 0.0067]]); g.rotateX(-PI / 2); return move(g, 0, y + (s > 0 ? 0.0085 : -0.0103), 0) })
  return merge([...U, move(new THREE.BoxGeometry(0.0025, 0.0206, 0.014), -0.0258, y, 0)])
}
/** Fixed half of the shift mechanism, on the outside: cover with four bolts and two dowels, select bell-crank, dust cover. */
export function shiftCover() {
  const out: V2[] = Array.from({ length: 72 }, (_, i) => { const a = (i * TAU) / 72, k = Math.max(0, Math.cos(a * 6)) ** 3; return polar(0.0375 + 0.0055 * k, a) })
  const stand = (g: G) => g.rotateX(-PI / 2) // z axis up
  const cover = merge([stand(plate(out, 0, 0.0065)), stand(turned([[0.0065, 0], [0.0065, 0.031], [0.012, 0.027], [0.015, 0.0185], [0.034, 0.0175], [0.0365, 0.0175], [0.0365, 0.0151], [0.0292, 0.0151], [0.0292, 0]])), bar([-0.006, 0.014, -0.027], [-0.006, 0.0445, -0.027], 0.0075), bar([-0.019, 0.03, -0.024], [0.012, 0.03, -0.024], 0.0125),
    ...[0.2, 1.4, 2.6, 3.8, 5].map(a => { const g = new THREE.BoxGeometry(0.018, 0.013, 0.003); g.translate(0.022, 0.011, 0); return g.rotateY(a) }), bar([0.014, 0.006, 0.02], [0.014, 0.021, 0.02], 0.005)])
  const boot = stand(turned([[0.035, 0.0177], [0.035, 0.0205], [0.045, 0.0205], [0.0485, 0.0165], [0.0485, 0.0091], [0.035, 0.0177]]))
  const bolts = merge([1, 2, 4, 5].flatMap(i => { const [x, z] = polar(0.0385, (i * PI) / 3); return [bar([x, -0.0135, z], [x, 0.0065, z], 0.0029, 0.0029, 12), bar([x, 0.0065, z], [x, 0.008, z], 0.0062), bar([x, 0.008, z], [x, 0.0135, z], 0.0046, 0.0046, 6)] }))
  return { cover, boot, bolts }
}
/** Select lever: a bell-crank on the cover that lifts and lowers the shaft. Origin on its pivot, which runs along x. */
export const selectLever = () => merge([bar([-0.024, 0, 0], [0.016, 0, 0], 0.008), plate(hull([[0, 0, 0.0085], [0.012, -0.032, 0.0062]]), -0.003, 0.003).rotateY(PI / 2).translate(-0.024, 0, 0), bar([-0.024, -0.032, -0.012], [-0.0485, -0.032, -0.012], 0.004)])


// ---- clutch -----------------------------------------------------------------------------------------------------------
export const WINDOWS = 4
/** Friction disc: cushion plate, segmented linings with countersunk rivets, damper springs in their windows, splined hub. */
export function frictionDisc() {
  const { od, thick } = L.CLUTCH, ro = od / 2, ri = L.CLUTCH_ID / 2, pads = 16, step = TAU / pads
  const lining = merge([1, -1].flatMap(s => around(pads, a => {
    const out: V2[] = [], inn: V2[] = [], w = step / 2 - 0.016
    for (let i = 0; i <= 8; i++) { out.push(polar(ro, a - w + (w * i) / 4)); inn.push(polar(ri, a + w - (w * i) / 4)) }
    const holes = [ro - 0.0095, ri + 0.0085].map(r => circle(0.0034, ...polar(r, a), 10))
    return plate([...out, ...inn], s > 0 ? 0.0008 : -thick / 2, s > 0 ? thick / 2 : -0.0008, [], ...holes)
  })))
  const rivets = merge([1, -1].flatMap(s => around(pads, a => [ro - 0.0095, ri + 0.0085].map(r => { const g = ring(0.0031, 0, 0, 0.0009, 7); return move(g, ...polar(r, a), s > 0 ? thick / 2 - 0.0013 - 0.0009 : -thick / 2 + 0.0013) })))) // MANUAL: 1.1 to 1.6 mm below the surface
  const win = Array.from({ length: WINDOWS }, (_, i): V2[] => { const a = (i * TAU) / WINDOWS, c = polar(0.036, a), t: V2 = [-Math.sin(a), Math.cos(a)], n: V2 = [Math.cos(a), Math.sin(a)]; return ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as V2[]).map(([u, v]) => [c[0] + t[0] * u * 0.0125 + n[0] * v * 0.0066, c[1] + t[1] * u * 0.0125 + n[1] * v * 0.0066]) })
  const plateR = Math.min(0.0535, ri - 0.004)
  const stops = around(4, a => move(ring(0.0032, 0, -0.0062, 0.0062, 14), ...polar(0.043, a), 0), PI / 4)
  const steel = merge([
    plate(circle(ro - 0.003), -0.0007, 0.0007, [], ...win), ...[-1, 1].map(s => plate(circle(plateR), s > 0 ? 0.0036 : -0.0052, s > 0 ? 0.0052 : -0.0036, [[0, 0, 0.0145]], ...win)),
    plate(circle(0.0185, 0, 0, 48), -0.0085, 0.0085, [], gearOutline(20, 0.01045)), ...stops,
  ])
  const springs = merge(around(WINDOWS, a => { const c = coil(0.0051, 0.00115, 0.0225, 5.5); c.rotateZ(a); return move(c, ...polar(0.036, a), 0) }))
  return { lining, rivets, steel, springs }
}
/** Release bearing. PHOTO: 64 mm across, dark ring in its face, brown inner sleeve. */
export const releaseBearing = () => ({
  steel: merge([turned([[-0.0105, 0.0152], [-0.0105, 0.0195], [-0.006, 0.0195], [-0.0055, 0.031], [0.0015, 0.032], [0.003, 0.0312], [0.003, 0.0295], [0.001, 0.029], [0.001, 0.0262], [0.0042, 0.0255], [0.0042, 0.0225], [0.0005, 0.022], [0.0005, 0.0152], [-0.0105, 0.0152]], 48),
    ...[-1, 1].map(s => move(new THREE.BoxGeometry(0.012, 0.0085, 0.004), -0.002, s * 0.0285, -0.0076))]),
  dark: merge([ring(0.0293, 0.0258, 0.0008, 0.0022, 48), ring(0.0222, 0.0202, 0.0002, 0.0018, 40)]),
  sleeve: turned([[-0.0104, 0.0142], [-0.0104, 0.0153], [0.0006, 0.0153], [0.0006, 0.0203], [0.0034, 0.02], [0.0048, 0.018], [0.0048, 0.0142], [-0.0104, 0.0142]], 40),
})
export const FORK_ANG = Math.PI / 4 + TURN, PIVOT_R = 0.074, TIP_R = 0.216 // PHOTO: direction, the round dimple over the pivot, and the slave cylinder's axis
/** Release fork, pressed steel. Built on +x with the origin on its pivot ball: two prongs reach the bearing, the tail leaves the housing. */
export function releaseFork() {
  // PHOTO: broad blade with shoulders by the bearing, an oval hole, a round dimple over the pivot and a channel pressed along the tail
  const tail = TIP_R - PIVOT_R, half: V2[] = [[-0.0855, 0.0235], [-0.076, 0.028], [-0.06, 0.0305], [-0.046, 0.0285], [-0.034, 0.021], [-0.022, 0.0172], [0.02, 0.0165], [tail - 0.03, 0.0145], [tail - 0.004, 0.0115], [tail, 0.008]]
  const p: V2[] = [...half, ...half.map(([x, y]): V2 => [x, -y]).reverse(), [-0.082, -0.0195], [-0.064, -0.0205], [-0.049, -0.013], [-0.0455, 0], [-0.049, 0.013], [-0.064, 0.0205], [-0.082, 0.0195]]
  const oval = Array.from({ length: 20 }, (_, i): V2 => { const a = (i * TAU) / 20, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** 4 + Math.abs(s) ** 4) ** -0.25; return [-0.027 + 0.0062 * c * k, 0.0046 * s * k] })
  const lip = (s: number) => { const e = [[-0.05, 0.0288], [-0.036, 0.0212], [-0.022, 0.0168], [0.02, 0.016], [tail - 0.03, 0.014], [tail - 0.006, 0.0112]]; return pipe(e.map(([x, y]): [number, number, number] => [x, s * y, 0.0022]), 0.0024, 20) }
  const crest = (s: number) => bar([0.014, s * 0.0085, 0.002], [tail - 0.006, s * 0.0062, 0.0026], 0.0026, 0.0022, 10)
  return merge([plate(p, 0, 0.0022, [], oval), lip(1), lip(-1), crest(1), crest(-1), move(new THREE.SphereGeometry(0.0118, 24, 8, 0, TAU, 0, PI / 2).rotateX(PI / 2).scale(1, 1, 0.55), 0, 0, 0.002)])
}
/** Clutch slave cylinder, its bracket and the rubber cover over the release fork. PHOTO: photo frame, solved from photos 1, 4, 6, 9 and 11. */
export const SLAVE_XY: V2 = [149, -149]
export function slaveCylinder() {
  const [x, y] = SLAVE_XY, t = (p: V2[], n = 32) => move(turned(p.map(([z, r]): V2 => [z, r])  , n), x, y, 0)
  const pad = plate([[-28, 0], [-24, 12], [24, 12], [28, 0], [26, -30], [-26, -30]], -5, 5).rotateY(PI / 2).translate(x + 1, y + 47, 29.5) // plate along the cylinder with the two bolts
  const body = merge([t([[-27, 0], [-27, 11], [-24, 13], [-12, 13.5], [-8, 16.5], [60, 16.5], [60, 9.6], [-10, 9.6], [-10, 0]]), pad, bar([x, y, -16], [x + 6, y + 21, -16], 6)])
  // moulded cover: round sections that lean in towards the housing, with a seam and a pinched slot
  const S: [number, number, number, number][] = [[148, -148, 58, 17.5], [147, -147, 62, 19], [145, -144, 66, 29], [139, -139, 76, 36], [131, -131, 90, 38], [123, -123, 106, 37], [113, -112, 121, 33], [104, -103, 132, 25], [99, -98, 138, 14], [97, -96, 140, 0.1]]
  const pos: number[] = [], N = 36
  const P = (k: number, i: number) => { const [cx, cy, z, r] = S[k], a = (i / N) * TAU; return [cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.92, z] }
  for (let k = 0; k < S.length - 1; k++) for (let i = 0; i < N; i++) { const a = P(k, i), b = P(k, i + 1), c = P(k + 1, i + 1), d = P(k + 1, i); pos.push(...a, ...b, ...c, ...a, ...c, ...d) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  const boot = merge([toCreasedNormals(g, 0.9), bar([166, -112, 84], [153, -104, 112], 2.2, 2.2, 8), t([[56, 16.6], [56, 19.5], [61, 19.5], [61, 16.6], [56, 16.6]])])
  const fittings = merge([...[14, 45].flatMap(z => [bar([x + 6, y + 51, z], [x + 7.5, y + 51, z], 8.5, 8.5, 24), bar([x + 7.5, y + 51, z], [x + 13, y + 51, z], 6, 6, 6), bar([x - 24, y + 51, z], [x + 6, y + 51, z], 3.9, 3.9, 12)])])
  return { body: place(body), boot: place(boot), fittings: place(fittings),
    union: place(merge([ring(7, 0, -44, -28.5, 6).translate(x, y, 0), t([[-52, 0], [-52, 5], [-44, 5], [-44, 0]], 16), ring(4.2, 0, -28.5, -20, 16).translate(x, y, 0)])), oring: place(new THREE.TorusGeometry(5, 0.9, 6, 24).translate(x, y, -26.2)),
    pins: place(merge([-1, 1].map(s => bar([x + s * 4.9, y - 14, -23], [x + s * 4.9, y + 12, -23], 1.25, 1.25, 10)))),
    bleeder: place(merge([bar([x + 6, y + 21, -16], [x + 7.6, y + 27, -16], 4.4, 4.4, 6), bar([x + 7.6, y + 27, -16], [x + 9, y + 32, -16], 2.6, 2.4, 12)])), cap: place(merge([bar([x + 8.1, y + 28.6, -16], [x + 9.6, y + 35, -16], 4, 3.4, 14)])),
  }
}
/** Speedometer drive on the differential and the sensor's driven gear. PHOTO: the sensor stands on the bulkhead side of the differential. */
export const VSS = (() => { const [x, y] = fromPhoto([SENSOR_PHOTO[0], 37]); return { z: -0.172 - SENSOR_PHOTO[2] / 1000, r: 0.0415, r2: 0.012, x, y, turn: TURN } })()

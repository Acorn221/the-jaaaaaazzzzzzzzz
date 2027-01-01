/**
 * Small parts outside the casing that Honda's 2008 UK parts catalogue draws (codes SAHEM0100, SAHEM0600, SAHEB2321, SAHEB2100, SAHEE1800).
 * PHOTO = measured on photographs of a gearbox; EST = judged. Shapes only: this runs on the building thread.
 */
import * as THREE from 'three'
import { ENGINE_AT } from '../../data/layout'
import { arc } from './details'
import { bar, hull, merge, pipe, plate, ring, turned, type V2 } from '../../geo/gears'
import { FACE_Z, place, toPhoto } from './face'
import { bolt } from './small'

type G = THREE.BufferGeometry
type V3 = THREE.Vector3Tuple
/** Moves a geometry drawn in x, y, z on to the given axes at `o`. */
const on = (g: G, o: V3, x: V3, y: V3, z: V3) => g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x), new THREE.Vector3(...y), new THREE.Vector3(...z)).setPosition(...o))
const box = (w: number, h: number, d: number, x: number, y: number, z: number) => new THREE.BoxGeometry(w, h, d).translate(x, y, z)
/** Twelve-point flange bolt head on z, from its seat at z0 towards -z. */
export const twelve = (r: number, z0: number, h: number, flange: number) => merge([ring(flange, 0, z0 - 0.0014, z0, 24), ring(r, 0, z0 - h, z0 - 0.0014, 6), ring(r, 0, z0 - h, z0 - 0.0014, 6).rotateZ(Math.PI / 6)])

// ---- breather tube and its bracket. Photo frame, mm --------------------------------------------------------------------------------------
/** PHOTO 6 and 11: bolt hole, within 2.5 mm, and the hole that holds the tube's clip, within 3.1. The bracket lies square to N; the clip hole then falls within 1 mm of its plane. */
const HOLE: V3 = [82.8, -149, 76.2], CLIP: V2 = [-14.8, 14.8], N: V3 = [0.502, -0.865, 0], T: V3 = [0.865, 0.502, 0], Z: V3 = [0, 0, 1]
/** Foot and seat of the casting's boss under the bracket. */
export const BREATHER_BOSS: [V3, V3] = [[66, -120, 76.2], HOLE]
const out = (u: number, w: number, k: number): V3 => [HOLE[0] + T[0] * u + N[0] * k, HOLE[1] + T[1] * u + N[1] * k, HOLE[2] + w]
export function breatherParts(nipple: V3) {
  const flat = (g: G) => on(g, HOLE, T, Z, [T[1], -T[0], 0]) // T x Z, which is N
  const [cu, cw] = CLIP, arm = plate(hull([[0, 0, 8.5], [-6, 7, 6]]), 0, 1.8, [[0, 0, 3.3]]), eye = plate(hull([[-6, 7, 6], [cu, cw, 8.5]]), 0, 1.8, [[cu, cw, 3.4]])
  // DRAWING and PHOTO: square loop folded down beside the bolt
  const loop = merge([box(2, 13, 3, 9.5, 0, -2), box(1.8, 3.2, 11, 10.4, -5, -7), box(1.8, 3.2, 11, 10.4, 5, -7), box(1.8, 13, 3, 10.4, 0, -12)])
  // white plastic clip: barbed foot through the plate, open ring round the tube
  const RIDE = 9.5, clip = merge([flat(merge([box(6.2, 6.2, 5.5, cu, cw, -2.6), box(10, 10, 1.6, cu, cw, 2.6)])), on(arc(6.6, 4.4, 0.5, Math.PI * 2 - 0.5, -3.5, 3.5, 20).rotateZ(Math.PI / 2), out(cu, cw, RIDE), T, N, [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]])])
  const p = out(cu, cw, RIDE), end: V3 = [92, -166, 62], q = (x: number, y: number, z: number): V3 => [...toPhoto([x - ENGINE_AT[0], y - ENGINE_AT[1]]), (FACE_Z - z + ENGINE_AT[2]) * 1000] // from car axes
  const CLAMP = q(1.35, 0.4965, -0.2105) // under the shift cable
  const route: V3[] = [nipple, q(1.3185, 0.4845, -0.2125), q(1.331, 0.4915, -0.2095), CLAMP, q(1.392, 0.512, -0.2085), q(1.411, 0.528, -0.2075), q(1.43, 0.537, -0.194), [p[0] - 2, p[1] - 2, p[2] + 16], p, [p[0] + 7, p[1] - 0.5, p[2] - 13], end]
  const CLAMP_AT = new THREE.Vector3(...CLAMP), ahead = new THREE.Vector3(...q(1.392, 0.51, -0.207)).sub(new THREE.Vector3(...q(1.331, 0.4915, -0.2095))).normalize(), grip = arc(6.4, 4.1, 0.45, Math.PI * 2 - 0.45, -2.75, 2.75, 20)
  const clamp = merge([grip, box(5, 7, 5, -8, 0, 0)]).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), ahead)).translate(...CLAMP_AT.toArray())
  const d = new THREE.Vector3(...end).sub(new THREE.Vector3(...route[route.length - 2])).normalize(), at = (k: number): V3 => [end[0] + d.x * k, end[1] + d.y * k, end[2] + d.z * k]
  return {
    bracket: place(merge([flat(merge([arm, eye, loop]))])), bolt: place(merge(bolt(out(0, 0, 1.8), N, 3, 12))), clamp: place(clamp), clip: place(clip),
    tube: place(pipe(route, 4.2, 90)), plug: place(merge([bar(at(-9), at(4), 2.4, 2.4, 14), bar(at(0), at(1.6), 4, 4, 18)])), // DRAWING: a short pipe in the free end
  }
}

// ---- stay for the wiring harness, under the rear bolt of the cable bracket. Photo frame, mm ----------------------------------------------
export const STAY_T = 2
export function harnessStay([x, y, z]: V3) { // DRAWING: eye on top, a curved guard down one side, an ear with a hole at its foot. Sizes EST
  const top = plate(hull([[0, 0, 9.5], [0, 7, 8]]), -STAY_T, 0, [[0, 0, 4.4]]).rotateX(-Math.PI / 2)
  const guard = arc(14.5, 12.9, -0.35, Math.PI + 0.35, 0, 24, 18).rotateX(-Math.PI / 2).rotateX(Math.PI).translate(0, 0, 0)
  const ear = merge([plate(hull([[0, 0, 5.5], [0, 11, 5.5]]), -0.8, 0.8, [[0, 0, 2.8]]).rotateY(Math.PI / 2).translate(14, 24, 2)])
  return place(merge([top, guard, ear]).translate(x, y, z))
}

// ---- damper in the clutch line. Powertrain axes from car axes -----------------------------------------------------------------------------
const car = (g: G) => g.translate(-ENGINE_AT[0], -ENGINE_AT[1], -ENGINE_AT[2])
/** Middle of the hose's banjo eye, where the hose's crimped end begins, and the port of the pipe to the slave cylinder. Car axes; EST, in free space ahead of the thermostat housing. */
export const DAMPER = { eye: [1.541, 0.604, -0.072] as V3, hose: [1.541, 0.63, -0.072] as V3, port: [1.562, 0.598, -0.046] as V3 }
export function fluidDamper() {
  const [x, y, z] = DAMPER.eye, X = (g: G) => g.rotateY(Math.PI / 2), round = (p: V2[], n = 40) => X(turned(p, n)).translate(0, y, z) // [x, r]
  const x0 = x + 0.0075, lobes = [Math.PI / 2, Math.PI * 7 / 6, Math.PI * 11 / 6].map((a): [number, number, number] => [0.0235 * Math.cos(a), 0.0235 * Math.sin(a), 0.0052])
  const cover = X(plate(hull([[0, 0, 0.0205], ...lobes]), x0 + 0.017, x0 + 0.0195)).translate(0, y, z)
  const screws = lobes.map(([u, v]) => bar([x0 + 0.0195, y + v, z - u], [x0 + 0.0225, y + v, z - u], 0.0034, 0.003, 12))
  const [px, py, pz] = DAMPER.port
  return {
    body: car(merge([round([[x + 0.0055, 0], [x + 0.0055, 0.0088], [x0 + 0.002, 0.0088], [x0 + 0.002, 0.019], [x0 + 0.017, 0.0205], [x0 + 0.017, 0]]), X(plate(hull([[0, 0, 0.0088], [0.0185, 0.0105, 0.0055]]), x + 0.0073, x + 0.0157)).translate(0, y, z), cover, round([[x0 + 0.0195, 0], [x0 + 0.0195, 0.0195], [x0 + 0.027, 0.015], [x0 + 0.0285, 0]]), ...screws, bar([px, py, z], [px, py, pz], 0.0062, 0.0062, 6)])),
    banjo: car(merge([bar([x - 0.0055, y, z], [x - 0.0071, y, z], 0.0092, 0.0092, 24), bar([x - 0.0071, y, z], [x - 0.013, y, z], 0.0075, 0.0075, 6), bar([x - 0.0055, y, z], [x + 0.016, y, z], 0.0049, 0.0049, 16)])),
    washers: car(merge([-0.0055, 0.004].map(k => X(ring(0.0082, 0.0051, x + k, x + k + 0.0015, 28)).translate(0, y, z)))),
    eye: car(merge([X(ring(0.0088, 0.0051, x - 0.004, x + 0.004, 32)).translate(0, y, z), bar([x, y + 0.008, z], [x, y + 0.016, z], 0.0038, 0.0038, 14), bar([x, y + 0.014, z], [x, DAMPER.hose[1] + 0.004, z], 0.0074, 0.0074, 20)])),
    // face plate with a notch round the damper's neck, shelf under it, then an upright with two holes on the clutch housing
    bracket: car(merge([X(plate([[-0.023, -0.023], [0.023, -0.023], [0.023, 0.016], [0.015, 0.019], [0.0095, 0.019], [0.0095, 0], ...Array.from({ length: 9 }, (_, i): V2 => { const a = -(i * Math.PI) / 8; return [0.0095 * Math.cos(a), 0.0095 * Math.sin(a)] }), [-0.0095, 0.019], [-0.015, 0.019], [-0.023, 0.016]], x + 0.0055, x + 0.0073, [[0.0185, 0.0105, 0.0028]])).translate(0, y, z),
      box(0.0382, 0.0018, 0.03, x - 0.0119, y - 0.0232, z - 0.008), X(plate(hull([[0.0005, 0, 0.0075], [0.0155, 0, 0.0075], [0.006, -0.045, 0.0075], [0.023, -0.072, 0.0075]]), x - 0.031, x - 0.0292, [[0.006, -0.045, 0.0033], [0.023, -0.072, 0.0033]])).translate(0, y - 0.029, z)])),
    bolts: car(merge([...bolt([x + 0.0055, y + 0.0105, z - 0.0185], [-1, 0, 0], 0.003, 0.01), ...[[0.006, -0.045], [0.023, -0.072]].flatMap(([u, v]) => bolt([x - 0.0292, y - 0.029 + v, z - u], [1, 0, 0], 0.003, 0.014))])),
  }
}

// ---- heat cover behind the right-hand inner joint. Powertrain axes about the differential's axis ------------------------------------------
/** DRAWING: a strap that bulges to the rear, a flange with two bolts above, an ear with one bolt below. EST: size and place, between the exhaust pipe underneath and the block in front. */
export function heatCover() {
  const r = 0.0492, t = 0.0014, z0 = -0.089, z1 = -0.061, m = (z0 + z1) / 2, strap: V2[] = [[0.083, 0.0508], [0, r]], n = 22
  for (let i = 1; i < n; i++) { const a = Math.PI / 2 + (i * Math.PI) / n; strap.push([r * Math.cos(a), r * Math.sin(a)]) }
  strap.push([0, -r], [0.07, -0.0445], [0.0985, -0.0445])
  const thick = strap.map(([x, y], i): V2 => { const [a, b] = [strap[Math.max(0, i - 1)], strap[Math.min(strap.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - ((b[1] - a[1]) / l) * -t, y + ((b[0] - a[0]) / l) * -t] })
  return {
    cover: merge([plate([...strap, ...thick.reverse()], z0, z1), plate(hull([[-0.024, 0, 0.0085], [0.024, 0, 0.0085]]), 0.083, 0.0844, [[-0.024, 0, 0.0033], [0.024, 0, 0.0033]]).rotateY(Math.PI / 2).translate(0, 0.0585, m), box(0.0014, 0.02, 0.022, 0.098, -0.035, m)]),
    bolts: merge([...[-0.024, 0.024].flatMap(u => bolt([0.083, 0.0585, m + u], [-1, 0, 0], 0.003, 0.014)), ...bolt([0.0973, -0.033, m], [-1, 0, 0], 0.003, 0.014)]),
  }
}
/** DRAWING: three pins in the clutch face of the flywheel, one between the two bolts of each pair. Sizes EST. */
export const flywheelPins = (r: number) => merge([0, 1, 2].map(k => { const a = (k * 2 * Math.PI) / 3; return turned([[-0.211, 0], [-0.211, 0.0024], [-0.21, 0.0031], [-0.2, 0.0031], [-0.2, 0]], 16).translate(r * Math.cos(a), r * Math.sin(a), 0) }))

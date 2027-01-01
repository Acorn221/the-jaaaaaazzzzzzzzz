/**
 * Electronic throttle body and accelerator sensor of the manual car. Shapes only, built on another thread (build.ts): nothing here may need the page.
 * PARTS LIST (Honda, 2008 1.4 SE 5-speed, RHD; research/docs-ecu.md): throttle body 16400-PWE-G01, accelerator sensor 37975-PWE-G01 with its stay, bracket, cover and
 * rubber mounts, cable 17910-SAA-E14 with two clamps, coolant hoses 19506 and 19507, purge valve on two stays. The cable throttle with an idle valve belongs to the automatic.
 * PHOTO A: an equivalent throttle body on its own, scaled on its 8 mm brass pipe, good to about 6 mm. PHOTO B: a bare one on a 1.4 (LHD). PHOTO C: an LHD sensor off the car.
 * Where a comment gives no source, the size or place is EST.
 */
import * as THREE from 'three'
import { DEG } from '../../../sim/kinematics'
import { bar, bolt, box, circle, cyl, ext, poly, rbox, tube, type V2, type V3 } from '../../../geo/mech'
import { around, fin, hex, hose, link, lug, tub, turn } from './shapes'

type G = THREE.BufferGeometry
/** Middle of the throttle plate, upright powertrain axes, mm. The body stands on a 10 mm black block on the end of the intake's neck (z -205). */
export const TX = 4, TY = 467, TZ = -236
const BORE = 25 // EST: radius; no source gives the bore
const local = (p: V3): V3 => [p[0] - TX, p[1] - TY, p[2] - TZ]
/** Extrude along x a shape drawn in (-z, y), which is how the cover looks from the front of the car. */
const face = (s: THREE.Shape, x0: number, x1: number, bevel = 0): G => ext(s, x0, x1, bevel).rotateY(Math.PI / 2)
const plug = (s: THREE.Shape, x0: number, x1: number): G => lug(s, x0, x1).rotateY(Math.PI / 2)
const round = (a: number, b: number, r: number, holes: THREE.Path[] = []) => { const p: V2[] = []; for (const [x, y, t] of [[a - r, b - r, 0], [r - a, b - r, 90], [r - a, r - b, 180], [a - r, r - b, 270]]) for (let i = 0; i <= 6; i++) p.push([x + r * Math.cos((t + i * 15) * DEG), y + r * Math.sin((t + i * 15) * DEG)]); return poly(p, holes) }

/** Gear train behind the cover: motor pinion, double middle gear, sector on the spindle. Sizes and tooth counts EST; [y, z] of each axis. */
export const MOTOR: V2 = [-46, -12], MIDDLE: V2 = [-24.5, 17.3], RATIO = [17 / 5, 24 / 6] as const
const gear = (r: number, n: number, x0: number, x1: number, hole = 0) => { const p: V2[] = []; for (let i = 0; i < n; i++) for (const [t, q] of [[0, -0.9], [0.22, -0.9], [0.36, 0.9], [0.64, 0.9], [0.78, -0.9]]) { const a = ((i + t) / n) * Math.PI * 2; p.push([(r + q) * Math.cos(a), (r + q) * Math.sin(a)]) } return plug(poly(p, hole ? [circle(0, 0, hole)] : []), x0, x1) }

// hoses, powertrain axes. They exist and warm the body [PARTS LIST]. PHOTO B shows one going down in front of the runners to a steel pipe across the engine; the other's route is EST.
const FORWARD: V3[] = [[22, 428, -223], [22, 410, -223], [31, 396, -228], [62, 389, -235], [92, 372, -228], [106, 322, -211], [114, 255, -184], [115, 216, -156], [101, 209, -150]]
const BACK: V3[] = [[23, 422, -267], [23, 422, -281], [18, 412, -292], [2, 396, -295], [-40, 372, -290], [-110, 332, -276], [-168, 297, -272]]
// purge valve's hoses [PARTS LIST: 36165, 36167 and 36168-PWE-G00]. Routes and ends EST: one into the intake's neck behind the plate, one down on to the charcoal canister (chassis/canister.ts)
const PURGE: V3[] = [[-35, 511, -230], [-47, 503, -221], [-45, 488, -205], [-32, 478, -195.5], [-26, 476, -193]]; export const VAPOUR: V3[] = [[-35, 523, -230], [-57, 532, -223], [-100, 524, -215], [-133, 507, -240], [-157, 470, -268], [-174, 438, -310], [-184, 425, -370], [-186, 410, -408], [-186, 383, -419], [-186, 369, -406], [-186, 368, -381]]
const ring = (at: V3, to: V3, r = 8.1, w = 6): G => { const d = new THREE.Vector3(...to).sub(new THREE.Vector3(...at)).normalize(); return tub([[r, -w / 2], [r, w / 2]], [[r - 1, -w / 2], [r - 1, w / 2]], 'y', 20).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(...local(at)) }

export function throttle() {
  const bolts: V2[] = [[29, 22], [-29, 22], [29, -22], [-29, -22]], u = -MOTOR[1], v = MOTOR[0], body = () => circle(0, 0, BORE)
  const POST: V3[] = [[20, 0, 6], [-18, 0, 6]] // PHOTO B: two round posts joined by a low rib, on top near the flange
  const nipple = (at: V3, axis: 'x' | 'y' | 'z', s: number, len: number) => tub([[4, 0], [4, len - 5], [4.7, len - 3.5], [4.7, len - 2], [4, len]], [[3, 0], [3, len - 5], [3, len - 3.5], [3, len - 2], [3, len]], 'z', 20).applyMatrix4(new THREE.Matrix4().makeRotationX(s < 0 ? Math.PI : 0)).applyMatrix4(axis === 'y' ? new THREE.Matrix4().makeRotationX(-Math.PI / 2) : new THREE.Matrix4()).translate(...at)
  return {
    // PHOTO A: 73 mm from flange to spigot end and 115 mm from cover to shaft boss
    shell: fin([ext(round(36, 29, 8, [body()]), -15, 21, 1), ...bolts.map(([x, y]) => cyl(7, 42, 'z', [x, y, 0])), tub([[33, -15], [30, -20]], [[BORE + 0.5, -15], [BORE + 0.5, -20]]),
      face(link(0, 0, 33, u, v, 19), 38, 53, 1), cyl(17.5, 34, 'x', [23, v, -u]), cyl(12, 5, 'x', [37, 0, 0]), rbox(20, 12, 14, 2, [47, -46, -29]), // gear housing, motor housing below the bore, shelf under the plug
      ...POST.map(([x, , z]) => tub([[6.5, 27], [5.5, 31], [5.5, 40]], [[2, 27], [2, 31], [2, 40]], 'y', 24).translate(x, 0, z)), box(38, 5, 3.5, [1, 31, 6]),
      cyl(8, 11, 'y', [18, -33, 13]), cyl(7.5, 10, 'z', [19, -45, -24]), turn([[9, -36], [9, -39], [4.5, -39.5], [4.5, -46]], 'x', 24)]),
    // PHOTO B: turned bright, with a bead near its end. PHOTO A: 54 mm across, allow 6; 56.4 here so that the air duct already modelled fits
    spigot: fin([tub([[28.2, -52], [29.2, -50.5], [29.2, -47], [28.2, -45.5], [28.2, -15]], [[BORE, -52], [BORE, -50.5], [BORE, -47], [BORE, -45.5], [BORE, -15]], 'z', 64)]),
    // black cover over the gears, facing forward [PHOTO B]: cooling ribs round its upper part, a plain face over the motor
    cover: fin([face(link(0, 0, 34, u, v, 20), 53, 57, 1), face(link(0, 0, 31, u, v, 17.5), 57, 63, 1.5), tub([[32.5, 57], [31.5, 68]], [[29.8, 57], [29.8, 68]], 'x', 48), ...Array.from({ length: 13 }, (_, i) => { const a = (-20 + i * 17) * DEG; return bar([65.5, 15 * Math.sin(a), -15 * Math.cos(a)], [65.5, 30.5 * Math.sin(a), -30.5 * Math.cos(a)], 2.2, 6, 4) }),
      face(link(4, -14, 17, u, v, 16), 63, 67, 1), turn([[7, 67], [7, 68.4], [5.6, 69.2]], 'x', 24).translate(0, v + 8, -u), turn([[4.5, 67], [4.5, 68.6]], 'x', 20).translate(0, -12, -14)]),
    black: fin([ext(round(37, 32, 6, [body()]), 21, 31, 1), // PHOTO B: square black block between the plenum and the body; its real thickness is greater, the intake's neck takes the rest
      // purge valve, moved from the old bracket onto the two stays
      rbox(30, 22, 24, 3, [6, 53.5, 6]), cyl(9, 16, 'x', [-16, 54, 6]), cyl(3.6, 22, 'x', [-32, 56, 6]), cyl(3.6, 22, 'x', [-32, 44, 6]), rbox(9, 20, 12, 2, [-20, 50, 6]), cyl(10, 7, 'x', local([-267, 526, -150]), 10, 24)]),
    steel: fin([...bolts.flatMap(([x, y]) => bolt([x, y, -21], '-z', 6)), ...POST.flatMap(([x, , z]) => [box(15, 1.6, 15, [x, 40.8, z]), cyl(4, 2.4, 'y', [x + (x > 0 ? 4 : -4), 42.8, z + 9], 3, 16)]), box(1.6, 18, 13, [22, 49, 6]), box(1.6, 18, 13, [-10, 49, 6]), box(6, 1.6, 13, [-12, 40.8, 6]),
      cyl(10.5, 2.5, 'y', [-4.5, -30, -11], 10.5, 32), // PHOTO A: round plug in the water jacket
      ...[[1, 0], [0.55, 1], [-0.55, 1], [-1, 0]].map(([c, s]) => rbox(9, 5, 5, 1, [53, 33 * s + (s ? -4 : 0), -33 * c]))]),
    brass: fin([nipple([18, -36, 13], 'y', -1, 21), nipple([19, -45, -26], 'z', -1, 20), cyl(4, 14, 'x', local([105, 209, -150]), 4, 18)]),
    rubber: fin([hose(FORWARD.map(local), 7, 18, 7), hose(BACK.map(local), 7, 18, 7), hose(PURGE.map(local), 5, 16, 7), hose(VAPOUR.map(local), 5, 16, 7)]),
    clips: fin([ring([22, 418, -223], [22, 410, -223]), ring([23, 422, -275], [23, 422, -282]), ring([108, 211, -152], [101, 209, -150])]),
    tee: fin([tube([local([-196, 318, -287]), local([-168, 268, -257])], 12.6, 2, 24)]),
    motor: fin([cyl(14, 40, 'x', [21, v, -u]), cyl(5, 6, 'x', [44, v, -u])]),
    plate: fin([cyl(BORE - 0.2, 1.6, 'z', [0, 0, 0], BORE - 0.2, 48), ...[-9, 9].map(x => cyl(2.6, 1.6, 'z', [x, 0, -4.2])), cyl(3.9, 92, 'x', [4, 0, 0])]),
    sector: fin([plug(poly([...Array.from({ length: 27 }, (_, i): V2 => { const a = (-240 + i * 5) * DEG, r = 24 + (i % 2 ? 0.9 : -0.9); return [r * Math.cos(a), r * Math.sin(a)] }), ...Array.from({ length: 13 }, (_, i): V2 => { const a = (-100 + i * 17) * DEG; return [10 * Math.cos(a), 10 * Math.sin(a)] })]), 44, 49)]),
    pinion: fin([gear(5, 10, 50, 56)]),
    middle: fin([gear(17, 34, 50.5, 55), gear(6, 12, 43.5, 50.5), cyl(2, 14, 'x', [49.5, 0, 0])]),
  }
}

// ---------------------------------------------------------------- accelerator sensor and cable: car axes, mm, fixed to the body
// OWNER of a UK 2007 manual: just below and behind the battery, the cable behind the engine in front of the bulkhead. The exact spot is EST, in the free room there.
/** Middle of the quadrant, car axes, mm */
export const SENSOR: V3 = [1175, 700, -300]
export const QUAD = 22 // EST: groove radius
const WALL = 1122 // front of the bulkhead sheet (bay/layout.ts BAY.bulkhead, 10 mm thick), which 14 mm of felt covers
const RUN: V3[] = [[1096, 800, 403], [1117, 800, 398], [1135, 802, 388], [1158, 808, 335], [1164, 820, 260], [1158, 837, 150], [1156, 840, 80], [1155, 840, 0], [1155, 840, -60], [1156, 836, -118], [1163, 806, -166], [1172, 754, -196], [SENSOR[0], SENSOR[1] + QUAD + 1, -221], [SENSOR[0], SENSOR[1] + QUAD, -238]]
export function pedalSensor() {
  const [X, Y, Z] = SENSOR, U = -Z, at = (x: number, y: number, z: number): V3 => [X + x, Y + y, Z + z]
  // profile of the cover from the front: a round lobe over the quadrant and a lower one towards the cable [PHOTO C]
  const arch = (r: number, q: number): V2[] => [[U - 58, Y + 8 + q], [U - 58, Y + 20 + q], [U - 52, Y + 27 + q], [U - 28, Y + 27 + q], ...Array.from({ length: 19 }, (_, i): V2 => { const a = (112 - i * 7.2) * DEG; return [U + r * Math.cos(a), Y + r * Math.sin(a)] }).slice(1), [U + r, Y - 12]]
  const outer = arch(31, 2), inner = arch(29, 0).map(([u, y], i): V2 => [Math.max(u, U - 56), i === 18 + 4 ? Y - 12 : y])
  const cans = (x: number, y: number, z: number): G[] => [cyl(5, X + 11 - WALL, 'x', [(WALL + X + 11) / 2, y, z]), cyl(10, 16, 'x', [WALL + 22, y, z], 10, 24), cyl(10.5, 2, 'x', [x, y, z], 10.5, 24)]
  const FEET: V2[] = [[Y - 20, Z + 40], [Y - 22, Z - 42], [Y - 128, Z - 30]]
  return {
    black: fin([face(poly([...outer, ...[...inner].reverse()]), X - 18, X + 9), face(poly([...outer, [U + 31, Y - 12], [U - 30, Y - 12]]), X - 20, X - 18), face(poly([...outer.slice(0, -1), [U + 31, Y + 9], [U - 58, Y + 9]]), X + 11.7, X + 13.4), // cover
      cyl(17, 24, 'x', at(23, 0, 0), 17, 40), cyl(18.5, 3, 'x', at(36, 0, 0), 18.5, 40), box(12, 10, 14, at(17, -13, -12)), // sensor can
      tube([at(18, -16, -18), at(24, -24, -30), at(30, -20, -46), at(31, 4, -55), at(30, 41.5, -54)], 3.6, 40, 12)]), // short lead to the plug
    rubber: fin([hose(RUN, 3.2, 12), cyl(11, 10, 'x', [1117, 800, 398]), ...FEET.map(([y, z]) => cyl(10, 15, 'x', [WALL + 7.5, y, z], 10, 24)), cyl(4.6, 18, 'z', [X, Y + QUAD, Z + 74])]),
    zinc: fin([face(poly([[U - 60, Y - 30], [U + 52, Y - 30], [U + 52, Y + 6], [U + 34, Y + 16], [U - 30, Y + 16], [U - 60, Y + 30]], [circle(U, Y, 8)]), X + 9, X + 11.5, 0.4),
      // cable abutment, stop lever's clip, tab for the plug, and the arm: a pressed channel running down to a third mount
      box(14, 26, 2.5, [X + 3, Y + QUAD - 2, Z + 60]), box(16, 2, 9, [X + 19, Y - 8, Z - 55]), box(2, 22, 10, [X + 11, Y - 4, Z - 52]), ...[-1, 1].map(s => bar([X + 14, Y - 26, Z - 22 + s * 12], [X + 14, Y - 132, Z - 30 + s * 9], 7, 2, 2)), bar([X + 10.5, Y - 26, Z - 22], [X + 10.5, Y - 138, Z - 30], 2, 24, 18),
      ...FEET.flatMap(([y, z]) => cans(X + 13, y, z).filter((_, i) => i !== 1))]),
    steel: fin([...FEET.flatMap(([y, z]) => bolt([X + 14, y, z], 'x', 6)), ...[-24, 24].flatMap(d => bolt([X + 11.5, Y - (d < 0 ? 4 : 6), Z + d], 'x', 5)), cyl(3.4, 34, 'z', [X, Y + QUAD, Z + 62]), ...[55, 65].map(d => hex(10, 5, [X, Y + QUAD, Z + d])), // threaded end with two nuts
      cyl(0.9, 50, 'z', [X, Y + QUAD, Z + 24], 0.9, 8), ...[80, -60].flatMap(z => [tub([[4.8, z - 6], [4.8, z + 6]], [[3.2, z - 6], [3.2, z + 6]], 'z', 18).translate(z > 0 ? 1156 : 1155, 840, 0), box(20, 1.6, 12, [1143, 835.5, z]), box(1.6, 22, 12, [1137.4, 827, z]), ...bolt([1138, 822, z], 'x', 5)])]), // two cable clamps on the bulkhead
    quadrant: fin([plug(poly(Array.from({ length: 40 }, (_, i): V2 => { const a = (i / 40) * 360, r = a < 205 ? QUAD - 1.5 : 11; return [r * Math.cos(a * DEG), r * Math.sin(a * DEG)] })), -2.5, 2.5), ...[-3.5, 2.5].map(x => plug(poly(Array.from({ length: 40 }, (_, i): V2 => { const a = (i / 40) * 360, r = a < 205 ? QUAD + 2 : 12; return [r * Math.cos(a * DEG), r * Math.sin(a * DEG)] })), x, x + 1)), cyl(4, 26, 'x', [3, 0, 0], 4, 18)]),
  }
}

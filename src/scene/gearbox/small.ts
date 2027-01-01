/**
 * Small parts of the gearbox, one entry per part of items.ts, in metres. Order, count and direction follow the workshop manual's drawings
 * (each item's page is in items.ts). Sizes marked MANUAL are printed there; all others are EST, chosen to fit between their neighbours.
 * Parts on a shaft are built in place along z, about the shaft's own axis; the clutch is towards +z.
 */
import * as THREE from 'three'
import { bar, circle, coil, gearOutline, hull, merge, pipe, plate, ring, sector, turned, type V2 } from '../../geo/gears'
import { arc, around, ballBearing, move, needleBearing } from './details'
import { CO, SENSOR_PHOTO, SI, place } from './face'
import * as L from './layout'
import { damper, drilled, hub, STEP_34, STEP_5 } from './synchro'

type G = THREE.BufferGeometry
const TAU = Math.PI * 2, polar = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]
/** Solid of revolution about z from a closed [z, r] outline, wound either way. */
const lathe = (p: V2[], seg = 40) => sector(p, 0, TAU, seg)
/** Dished washer: `zi` and `zo` are the +z faces of its inner and outer edge. */
export const dish = (ri: number, ro: number, zi: number, zo: number, t: number) => lathe([[zi, ri], [zo, ro], [zo - t, ro], [zi - t, ri]])
/** Open shim, a flat ring with a gap (as Honda draws both 72 mm shims). */
const shim = (ro: number, ri: number, z: number, t: number, at: number) => arc(ro, ri, at + 0.09, at + TAU - 0.09, z - t, z, 48)
/** Caged needle roller bearing that runs straight on the shaft or collar. */
export function rollers(ri: number, ro: number, z0: number, z1: number) {
  const r = (ro - ri) / 2 - 0.00008, mid = (ro + ri) / 2, n = Math.floor((TAU * mid) / (r * 3.1)), l = z1 - z0 - 0.0036
  return merge([...around(n, a => { const g = new THREE.CylinderGeometry(r, r, l, 6, 1, true); g.rotateX(Math.PI / 2); return move(g, ...polar(mid, a), (z0 + z1) / 2) }), ring(mid + r * 0.8, mid - r * 0.8, z0, z0 + 0.0017, 40), ring(mid + r * 0.8, mid - r * 0.8, z1 - 0.0017, z1, 40)])
}
const hex = (a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, r: number) => bar(a, b, r, r, 6)
/** Flange bolt along `d` from its seat at p: hexagon and flange on the outside, shank inwards. All in the caller's units. */
export function bolt(p: THREE.Vector3Tuple, d: THREE.Vector3Tuple, r: number, len: number, k = 1): G[] {
  const q = (t: number): THREE.Vector3Tuple => [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]
  return [bar(q(0), q(0.3 * r), r * 2.05, r * 2.05, 18), hex(q(0.3 * r), q(1.9 * r), r * 1.62 * k), bar(q(0), q(-len), r * 0.97, r * 0.9, 10)]
}

export function smallParts() {
  const { a: A, b: B, c: C } = L.SYNC, [S1, S2, S3, S4, S5] = L.SPAN, Z = L.BEARING, end = L.END, R35 = L.SHAFT_R.main, z5h = C.z - L.BOSS // outer face of the 5th hub
  // ---- mainshaft ----
  const z4 = S4[0], flange = S5[0], seat = 0.02405
  const shaft = merge([
    turned(([[-0.168, 0], [-0.168, 0.00745], [-0.186, 0.00745], [-0.187, 0.0095], [-0.2225, 0.0095], [-0.2235, 0.0106], [-0.2535, 0.0106], [-0.2555, 0.013], [-0.2768, 0.013], [-0.2768, 0.0158], [L.PLANE[0] + 0.0095, 0.0158], [L.PLANE[0] + 0.0085, 0.0125], [L.PLANE[1] + 0.008, 0.0125], [L.PLANE[1] + 0.007, 0.02], [S3[0], 0.02], [S3[0], R35], [S3[1], R35], [S3[1], 0.0145], [S5[1] + STEP_5, 0.0145], [S5[1] + STEP_5, 0.0128], [z5h, 0.0128], [z5h, 0.013], [end + 0.0072, 0.013], [end + 0.0072, 0.0065], [end + 0.022, 0.0065], [end + 0.024, 0]] as V2[]).reverse()),
    plate(gearOutline(20, 0.01005), -0.2225, -0.188), plate(gearOutline(24, 0.0159), z4 - STEP_34 + 0.0004, S3[1]), plate(gearOutline(24, 0.0134), z5h, S5[1] + STEP_5 - 0.0002), // no higher than the 29 mm seat, or the distance collar could not pass over it
  ])
  // MANUAL: two seats of 24.05. SAA2E01E34150400000MAAD04, scaled on its length: one oil hole in each half, 6.5 mm from the flange on the 5th gear side and 16.4 mm on the 4th gear side
  const collar45 = merge([drilled(0.0147, R35, S4[1] + 0.0001, S4[1] + seat, [{ z: S4[1] + 0.0164, a: 0, r: 0.0019 }]), ring(0.0245, 0.0147, flange, S4[1]), drilled(0.0147, R35, flange - seat, flange - 0.0001, [{ z: flange - 0.0065, a: 0, r: 0.0019 }])])
  const cone = (() => { // cone inside the outer synchro ring, flange against the bearing side, a deep collar inside the ring (LDAD01: about a quarter as deep as the flange is wide, as far as the hub leaves room), three different tabs and the finger beside the 5th fork's rod
    const f0 = z5h - 0.0095, f1 = z5h - 0.0088, tip = z5h + 0.0032, a = L.ANG_C + 0.215 // EST: far enough back for the 5th sleeve's full travel
    // DRAWING SAHEM0400: one straight finger beside the 5th fork's rod, a second one 142 degrees on, two hooked tabs between them and a bent lug. Angles read off the drawing, +/- 10 degrees
    const straight = (b: number, ro: number) => arc(ro, 0.034, b - 0.055, b + 0.055, f0, f1, 3), hook = (b: number, w: number, ro: number, h: number, lip: number) => [arc(ro, 0.034, b - w, b + w, f0, f1, 6), arc(ro, ro - 0.0011, b - w, b + w * 0.55, f1, f1 + h, 5), ...(lip ? [arc(ro + lip, ro - 0.0011, b - w, b - w * 0.2, f1 + h - 0.0008, f1 + h, 4)] : [])]
    return merge([lathe([[tip, 0.0222], [tip, 0.0246], [tip - 0.0006, 0.025], [z5h - 0.0008, 0.0251], [f1, 0.0254], [f1, 0.0345], [f0, 0.0345], [f0, 0.0222]], 48), straight(a, 0.0485), arc(0.0485, 0.0462, a - 0.055, a + 0.055, f1, f1 + 0.0062, 3), straight(a + 2.48, 0.0425), ...hook(a + 1.62, 0.15, 0.0415, 0.005, 0), ...hook(a + 3.23, 0.09, 0.0418, 0.0042, 0.0014), ...hook(a - 0.885, 0.2, 0.0412, 0.0028, 0), arc(0.0372, 0.034, a + 0.28, a + 1.1, f0, f1, 14)])
  })()
  const guideM = merge([ring(0.0345, 0.0052, end + 0.0045, end + 0.0055, 48), ring(0.0052, 0.004, end + 0.0045, end + 0.0145, 24), arc(0.0362, 0.034, -0.12, 0.12, end + 0.0045, end + 0.0055, 4)])
  // stamped trough along the wall by the 5-R rod, with a branch towards guide plate M
  const gutter = (() => {
    const rib = (x: number, y: number, z0: number, z1: number, w: number, a: number) => { const s: V2[] = [[-w / 2, 0.009], [-w / 2, 0], [w / 2, 0], [w / 2, 0.009], [w / 2 - 0.0011, 0.009], [w / 2 - 0.0011, 0.0011], [-w / 2 + 0.0011, 0.0011], [-w / 2 + 0.0011, 0.009]]; const g = plate(s, z0, z1); g.rotateZ(a); return move(g, x, y, 0) }
    const b = plate([[-0.006, 0], [0.006, 0], [0.006, 0.0011], [-0.006, 0.0011]], -0.0145, 0.0145); b.rotateX(Math.PI / 2); b.rotateZ(0.35)
    return merge([rib(0.0325, 0.0485, end + 0.017, -0.318, 0.015, -0.45), rib(0.0325, 0.0485, -0.318, -0.31, 0.021, -0.45), move(b, 0.029, 0.041, end + 0.0177)])
  })()
  // ---- countershaft ----
  const bi = Z.counterRear, bo = { ...bi, w: 0.014, z: bi.z - 0.0145 }, back = bo.z - bo.w / 2, brg0 = bi.z + bi.w / 2, half = (L.PLANE[2] - L.FACE / 2 + L.PLANE[3] + L.FACE / 2) / 2
  const slit = (r: number): V2[] => { const h = Math.asin(0.0016 / r); return [...Array.from({ length: 23 }, (_, i) => polar(r, h + (i / 22) * (TAU - 2 * h))), [0.0087, -0.0016], [0.0087, 0.0016]] }
  const nb = Z.counterFront.z + Z.counterFront.w / 2 // face of the needle bearing towards the clutch
  const counter = merge([
    turned(([[nb + 0.0002, 0], [nb + 0.0002, 0.0165], [nb - 0.0002, 0.017], [nb - 0.0204, 0.017], [nb - 0.0204, 0.0195], [S1[0], 0.0215], [S1[0], L.SHAFT_R.counter - 0.0028], [S1[1], L.SHAFT_R.counter - 0.0028], [S1[1], 0.0149], [L.PLANE[4] + L.FACE / 2, 0.0149], [L.PLANE[4] + L.FACE / 2, 0.0139], [brg0 + 0.0001, 0.0139], [brg0 + 0.0001, 0.01249], [back - 0.0002, 0.01249], [back - 0.0002, 0.0088], [back - 0.0152, 0.0088], [back - 0.0152, 0]] as V2[]).reverse()),
    plate(gearOutline(24, 0.01572), L.PLANE[4] + L.FACE / 2 + 0.0002, S1[1] - 0.0002), plate(gearOutline(24, 0.0148), brg0 + 0.0002, L.PLANE[4] + L.FACE / 2 - 0.0008), // SAHEM0500: 5th gear has its own, smaller spline. The long one stays inside 34 mm: the 2nd gear collar slides over it
    drilled(L.SHAFT_R.counter - 0.0025, L.SHAFT_R.counter, S1[1], S1[0], [{ z: S1[0] - 0.006, a: 0, r: 0.0015 }], true), ring(L.SHAFT_R.counter, 0.0155, S1[1], S1[1] + 0.0002), // SAHEM0500: one oil hole in the plain part beside the final gear
    ...Array.from({ length: 20 }, (_, i) => plate(slit(i % 2 ? 0.0103 : 0.011), back - 0.0002 - (i + 1) * 0.00075, back - 0.0002 - i * 0.00075)), // SAHEM0500: thread with the groove for the nut's tab
  ])
  const c2 = S2[0] - 0.027545 // MANUAL: collar 27.53 to 27.56
  // SAHEM0500: flange against the washer, hexagon, round collar. SIDE VIEW MAAD01: the hexagon is 7.5 mm high; width across from the PHOTO, 34 mm over the corners. SAA2E01E34150200000LDAD12: the collar is driven into the shaft's groove
  const nut = merge([sector([[back - 0.0018, 0.0111], [back - 0.0018, 0.0178], [back - 0.0028, 0.0182], [back - 0.0038, 0.0166], [back - 0.0038, 0.0111]], 0, TAU, 40), plate(circle(0.0172, 0, 0, 6), back - 0.0112, back - 0.0037, [[0, 0, 0.0111]]), sector([[back - 0.0112, 0.0111], [back - 0.0112, 0.0149], [back - 0.0119, 0.0143], [back - 0.0119, 0.0111]], 0, TAU, 40), arc(0.0136, 0.0111, 0.17, TAU - 0.17, back - 0.0142, back - 0.0118, 30), arc(0.0117, 0.0091, -0.13, 0.13, back - 0.0142, back - 0.0118, 4)])
  // ---- differential ----
  const DB = L.DIFF_BRG, dR = ballBearing({ ...DB, z: DB.R, shield: 1 }), dL = ballBearing({ ...DB, z: DB.L, shield: -1 }), brg = { main: ballBearing(Z.mainFront), rear: ballBearing({ ...Z.mainRear, shield: -1 }), front: needleBearing(Z.counterFront), inn: ballBearing(bi), out: ballBearing({ ...bo, groove: L.SNAP_Z - bo.z, shield: -1 }) }
  const open = (b: { steel: G; cage: G }) => ({ steel: b.steel, cage: b.cage })
  return {
    shaft, collar45, cone, guideM, gutter, counter, nut,
    washer36: dish(0.0132, 0.018, -0.2732, -0.2738, 0.0011), washer26: ring(0.0183, 0.0132, -0.2767, -0.2751, 40),
    needle3: rollers(R35, 0.0195, S3[1] + 0.00195, S3[1] + 0.02595), needle4: rollers(R35, 0.0195, S4[1] + 0.00002, S4[1] + 0.02402), needle5: rollers(R35, 0.0195, flange - 0.02402, flange - 0.00002),
    hub34: hub('b', 0.0155), hub5: hub('c', 0.013), hub12: hub('a', 0.01532),
    collar5: ring(0.0175, 0.0131, z5h - 0.012, z5h, 40), // MANUAL: 12.00 to 12.05
    shimMain: shim(0.036, 0.0295, end + 0.0068, 0.0012, 1.9),
    guideC: merge([ring(0.026, 0.006, nb + 0.0005, nb + 0.0013, 40), ring(0.0072, 0.006, nb - 0.0071, nb + 0.0005, 24), ...around(3, a => arc(0.0285, 0.0255, a - 0.12, a + 0.12, nb + 0.0005, nb + 0.0013, 3))]),
    needle1: rollers(L.SHAFT_R.counter, 0.0215, S1[1] + 0.0025, S1[1] + 0.0245), needle2: rollers(0.02, 0.0225, S2[1] + 0.0025, S2[1] + 0.025), // SAA2E01E34150200000MAAD04, scaled on its length: groove round the middle of the bore, an oil hole on each side of it
    collar2: (() => { const m = (c2 + S2[0]) / 2, end = (z: number, d: number) => sector([[z, 0.0179], [z, 0.0197], [z + d * 0.0003, 0.02], [m - d * 0.0021, 0.02], [m - d * 0.0021, 0.01701], [z + d * 0.0009, 0.01701]], 0, TAU, 40); return merge([end(c2, 1), end(S2[0], -1), drilled(0.0182, 0.02, m - 0.0021, m + 0.0021, [{ z: m, a: 0, r: 0.0014 }, { z: m, a: Math.PI, r: 0.0014 }]), ring(0.0183, 0.01701, m - 0.0021, m - 0.0015, 40), ring(0.0183, 0.01701, m + 0.0015, m + 0.0021, 40)]) })(),
    damper1: damper(1), damper2: damper(-1),
    boss3: ring(0.021, 0.0171, half + 0.0001, c2 - 0.0001, 36), boss4: ring(0.021, 0.0171, L.PLANE[3] - L.FACE / 2, half - 0.0001, 36),
    snap: arc(0.0284, 0.0251, 0.16, TAU - 0.16, L.SNAP_Z - 0.0008, L.SNAP_Z + 0.0008, 44), washer22: dish(0.0113, 0.0178, back - 0.0009, back - 0.0003, 0.0009),
    brg: { main: open(brg.main), rear: brg.rear, front: open(brg.front), inn: open(brg.inn), out: brg.out, dR, dL },
    shimDiff: shim(0.036, 0.0295, DB.L - 0.0086, 0.0011, 2.4),
  }
}

// ---- reverse: rocking fork, lock cam. Positions EST, in the free space beside the mainshaft and by the ring gear --------------------------
const REACH = 0.062, UV: V2 = [0.507, 0.862], BASE = -0.265
/** Depth of the brackets' feet in the photo frame, mm */
export const FOOT_DEPTH = [93, 96.5]
/** Reverse fork: pivot in shaft axes, direction from the idler to the pivot, length of the claw's arm. */
export const REV_PIVOT = { x: L.IDLER[0] + UV[0] * REACH, y: L.IDLER[1] + UV[1] * REACH, z: (L.REV_Z + L.IDLER_OUT) / 2 + 0.0167, angle: Math.atan2(UV[1], UV[0]), reach: REACH }
/** The claw works on the clutch side of the idler, where its boss is. */
export const CLAW = L.IDLER_W / 2 + 0.0024
export function reverseParts() {
  // built with +x from idler to pivot, y sideways, z along the shafts, origin on the pivot
  const F = BASE - REV_PIVOT.z, r = REACH, claw: V2[] = []
  for (let i = 0; i <= 14; i++) claw.push([-r + 0.0205 * Math.cos(-2.1 + (i / 14) * 4.2), 0.0205 * Math.sin(-2.1 + (i / 14) * 4.2)]); for (let i = 14; i >= 0; i--) claw.push([-r + 0.0142 * Math.cos(-2.1 + (i / 14) * 4.2), 0.0142 * Math.sin(-2.1 + (i / 14) * 4.2)])
  const arm = merge([plate(claw, -0.0015, 0.0015), plate(hull([[-r + 0.019, 0, 0.007], [0, -0.0045, 0.006]]), -0.0013, 0.0013), bar([0, -0.0125, 0], [0, 0.0025, 0], 0.0062), plate(hull([[0, -0.0045, 0.006], [0.0135, -0.0045, 0.004]]), -0.0013, 0.0013), bar([0.0135, -0.013, 0], [0.0135, -0.002, 0], 0.0036)])
  const up = plate(hull([[0, 0, 0.0085], [-0.015, F, 0.002], [0.015, F, 0.002]]), 0.0032, 0.0057, [[0, 0, 0.0032]]); up.rotateX(Math.PI / 2); up.scale(1, -1, 1) // upright cheek in the plane of the rocker
  const feet: V2[] = [[-0.0175, 0.0125], [0.0175, 0.0125]]
  const bracket = merge([flipped(up), plate(hull([[-0.0175, 0.0125, 0.0065], [0.0175, 0.0125, 0.0065], [-0.013, 0.005, 0.001], [0.013, 0.005, 0.001]]), F - 0.0025, F, feet.map(([x, y]) => [x, y, 0.0033])), bar([0, -0.0135, 0], [0, 0.0085, 0], 0.0031)])
  const over = (g: G) => flipped(g.scale(1, -1, 1)), bolts = merge(feet.flatMap(([x, y]) => bolt([x, y, F - 0.0025], [0, 0, -1], 0.003, 0.0225)))
  return { arm: over(arm), bracket: over(bracket), bolts: over(bolts) } // the feet are on the side away from the mainshaft
}
/** A mirrored geometry with its triangles turned the right way out again. */
function flipped(g: G) { const p = g.attributes.position.array; for (let n = 0; n < p.length; n += 9) for (let m = 0; m < 3; m++) { const s = p[n + 3 + m]; p[n + 3 + m] = p[n + 6 + m]; p[n + 6 + m] = s } g.computeVertexNormals(); return g }
export const LOCK_CAM = { x: -0.083, y: 0.0605, z: BASE - 0.0035, angle: -0.42 }
const footAt = (o: { x: number; y: number; angle: number }, x: number, y: number): V2 => [o.x + x * Math.cos(o.angle) - y * Math.sin(o.angle), o.y + x * Math.sin(o.angle) + y * Math.cos(o.angle)]
/** The four feet, in shaft axes; the casting has a boss under each. */
export const BRACKET_FEET: V2[] = [footAt(REV_PIVOT, -0.0175, -0.0125), footAt(REV_PIVOT, 0.0175, -0.0125), footAt(LOCK_CAM, -0.013, 0), footAt(LOCK_CAM, 0.013, 0)]
export function lockCam() {
  const feet: V2[] = [[-0.013, 0], [0.013, 0]], side = plate([[-0.009, 0], [0.012, 0], [0.007, 0.034], [0.002, 0.041], [-0.006, 0.041], [-0.01, 0.034]], 0, 0.0022, [], [[-0.004, 0.008], [0.004, 0.008], [0.001, 0.02], [-0.003, 0.02]]); side.rotateX(-Math.PI / 2) // stands along -z
  const cam = plate([[-0.012, 0.03], [-0.004, 0.027], [0.01, 0.031], [0.02, 0.04], [0.0195, 0.046], [0.0145, 0.046], [0.008, 0.038], [-0.002, 0.04], [-0.009, 0.044], [-0.014, 0.04]], 0.0026, 0.0052); cam.rotateX(-Math.PI / 2)
  return { plate: merge([plate(hull([[-0.013, 0, 0.0065], [0.013, 0, 0.0065]]), -0.0025, 0, feet.map(([x, y]) => [x, y, 0.0033])), side, cam, bar([-0.001, 0.004, -0.035], [-0.001, -0.0075, -0.035], 0.0036)]), bolts: merge(feet.flatMap(([x, y]) => bolt([x, y, -0.0025], [0, 0, -1], 0.003, 0.0225))) }
}
export const MAGNET = { x: -0.008, y: -0.0925, z: -0.2495 }
/** Magnet block with the tall plate it stands on, in a slot of the clutch housing. */
export const magnet = () => merge([move(new THREE.BoxGeometry(0.011, 0.006, 0.013), 0, 0, -0.0065), move(new THREE.BoxGeometry(0.007, 0.0045, 0.004), -0.001, 0, -0.015), move(new THREE.BoxGeometry(0.004, 0.0028, 0.034), 0.0073, 0, -0.017)])

// ---- 5-R shift piece ----------------------------------------------------------------------------------------------------------------
/** Arm of the 5-R shift piece that reaches the pin of the reverse fork, in shaft axes; z relative to the piece. */
export function reverseArm(): G {
  const [x, y] = L.ROD_XY.C, px = REV_PIVOT.x + 0.0135 * UV[0] - 0.0105 * UV[1], py = REV_PIVOT.y + 0.0135 * UV[1] + 0.0105 * UV[0], dz = REV_PIVOT.z - L.SHIFT_Z
  const jaw = (z: number) => bar([px - 0.004, py + 0.004, z], [px + 0.003, py - 0.003, z], 0.0032, 0.0032, 10), ex = px + 0.004, ey = py + 0.0085
  return merge([plate(hull([[x + 0.004, y, 0.006], [ex, ey, 0.0052]]), 0.002, 0.0065), bar([ex, ey, 0.004], [ex, ey, dz + 0.0145], 0.0042, 0.0036, 12), jaw(dz + 0.0132), jaw(dz - 0.0078), bar([ex, ey, dz + 0.0132], [px, py, dz + 0.0132], 0.003, 0.003, 10), bar([ex, ey, dz - 0.0078], [px, py, dz - 0.0078], 0.003, 0.003, 10)])
}
/** DRAWING SAA2E01E34150100000LCAD01 and SAA2E01E34150339122MFAD01: hexagon on a narrow flange, plain neck, coarse-looking thread, stepped point. 8 x 24 mm along x, its seat at 0.0128. */
export function setBolt(pitch: number): G {
  const n = Math.round(0.0125 / pitch), z0 = -0.0035, thread: V2[] = Array.from({ length: n }, (_, i) => [[z0 + i * pitch, 0.00335], [z0 + (i + 0.5) * pitch, 0.004]] as V2[]).flat()
  const g = merge([turned([[-0.0112, 0], [-0.0112, 0.0021], [-0.0105, 0.0027], [z0 - 0.0008, 0.0027], ...thread, [z0 + n * pitch, 0.0037], [0.0128, 0.0037], [0.0128, 0.0078], [0.0141, 0.0076], [0.0141, 0]], 28), plate(circle(0.0072, 0, 0, 6), 0.0141, 0.0192), turned([[0.0192, 0.0061], [0.01975, 0.0056], [0.01975, 0]], 24)])
  return g.rotateY(Math.PI / 2)
}
/** 8 mm special bolt with its dished washer, square to the 5th rod. Origin on the rod's axis, head towards +x. */
export const pieceBolt = () => ({
  bolt: setBolt(0.001),
  washer: dish(0.0042, 0.0078, 0.0126, 0.0121, 0.0009).rotateY(Math.PI / 2),
})

// ---- change lever, in the shift shaft's axes: +y along the shaft towards the outside, origin on the opening ------------------------------
const stand = (g: G) => g.rotateX(-Math.PI / 2)
export const SPRING = { top: -0.0045, rest: -0.0045 - L.SHIFT_T0 - 0.0132 } // underside of the collar; length when the 3-4 rod is chosen
export function leverParts() {
  const y = L.SHIFT_T0
  return {
    collar: stand(lathe([[-0.0045, 0.0085], [-0.0045, 0.0118], [-0.001, 0.0118], [-0.001, 0.0165], [0.0002, 0.0165], [0.0002, 0.0085]])),
    spring: coil(0.0128, 0.0009, SPRING.rest - 0.0018, 4.5), // stretched each frame between collar and plate
    plate: stand(lathe([[y + 0.0104, 0.0088], [y + 0.0104, 0.0125], [y + 0.0118, 0.0135], [y + 0.0118, 0.0185], [y + 0.0132, 0.0185], [y + 0.0132, 0.0128], [y + 0.0118, 0.0118], [y + 0.0118, 0.0088]])),
    bolt: move(setBolt(0.00125).rotateZ(Math.PI), 0, y, 0), washer: move(dish(0.0042, 0.0078, -0.0119, -0.0114, 0.0009).rotateY(Math.PI / 2), 0, y, 0),
    seal: stand(lathe([[0.0293, 0.0092], [0.0293, 0.015], [0.0363, 0.015], [0.0363, 0.0105], [0.035, 0.0101], [0.033, 0.0091]])),
    dustSeal: move(lathe([[-0.0025, 0.0081], [-0.0025, 0.0115], [0.0025, 0.0115], [0.0025, 0.0092], [0.001, 0.0081]], 28).rotateY(Math.PI / 2), -0.0215, 0.03, -0.024),
    roller: bar([-0.006, 0.0165, -0.027], [-0.006, 0.0363, -0.027], 0.002, 0.002, 12), rollerBolt: merge(bolt([-0.006, 0.0445, -0.027], [0, 1, 0], 0.003, 0.008)),
    cover: merge([stand(sector([[0, 0.0086], [0, 0.0105], [0.0145, 0.0105], [0.0145, 0], [0.013, 0], [0.013, 0.0086]], 0.6, 4.7, 26)).translate(-0.0335, 0.0245, -0.0335)]),
    dowels: merge([0, 3].map(i => { const [x, z] = polar(0.0385, (i * Math.PI) / 3); return bar([x, -0.005, z], [x, 0.005, z], 0.004, 0.004, 14) })), // MANUAL: 8 x 10
  }
}
/** Detent for one rod, along +x from the rod's axis: ball, spring, washer and set screw. `out` = distance to the seat of the screw. */
export function detentParts(out: number) {
  const b0 = L.ROD_R + 0.0026, b1 = Math.max(b0 + 0.016, out - 0.012), s = coil(0.0027, 0.0006, b1 - b0 - 0.0035, 6); s.rotateZ(-Math.PI / 2)
  return { ball: move(new THREE.SphereGeometry(0.00397, 14, 10), b0, 0, 0), spring: move(s, (b0 + b1) / 2 + 0.00175, 0, 0), washer: ring(0.0095, 0.0062, out, out + 0.0015, 26).rotateY(Math.PI / 2), screw: merge([bar([b1, 0, 0], [out + 0.0015, 0, 0], 0.0058, 0.0058, 16), bar([out + 0.0015, 0, 0], [out + 0.0032, 0, 0], 0.0098, 0.0098, 22), hex([out + 0.0032, 0, 0], [out + 0.0098, 0, 0], 0.008)]) }
}

// ---- speed sensor, standing on the differential's box. Photo frame, millimetres ----------------------------------------------------------
/** Origin for the sensor's parts: its axis, with y up out of the casing. */
export function sensorParts() {
  const [sx, sy, sz] = SENSOR_PHOTO, seat = sy - 5, P = (g: G) => place(g.translate(sx, 0, sz)), t = (p: V2[], n = 28) => { const g = lathe(p, n); g.rotateX(Math.PI / 2); return g } // [z, r] with z becoming -y, up out of the casing
  const up = (k: number) => -seat + k // height above the seat, along +z before turning
  const body = merge([t([[up(-16), 0], [up(-16), 5], [up(-13), 7], [up(-13), 10.5], [up(-9.5), 10.5], [up(-9.5), 8.6], [up(-6), 8.6], [up(-6), 11.3], [up(0), 11.5], [up(0), 15], [up(4), 15], [up(4), 12], [up(20), 11], [up(20), 0]]), bar([0, seat - 20, 0], [0, seat - 34, 0], 8.5, 8, 6), bar([0, seat + 15, 0], [0, 37 + 13, 0], 2.4, 2.4, 12), (() => { const g = plate(hull([[0, 0, 13], [-27, 12, 7]]), 0, 4, [[-27, 12, 3.4]]); g.rotateX(-Math.PI / 2); return g.translate(0, seat - 4, 0) })()])
  const y = 37 // the driven gear's middle
  return {
    body: P(body), ring: P(t([[up(-9.3), 8.8], [up(-9.3), 11.3], [up(-6.2), 11.3], [up(-6.2), 8.8]])), bolt: P(merge(bolt([-27, seat - 4, -12], [0, -1, 0], 3, 20))),
    spring: P(coil(4, 0.6, 3.2, 3).translate(0, y + 8.7, 0)), washer: P(t([[-(y + 11.3), 2.6], [-(y + 11.3), 5.4], [-(y + 10.5), 5.4], [-(y + 10.5), 2.6]], 22)), ering: P((() => { const g = arc(4.6, 1.9, 0.6, TAU - 0.6, 0, 0.7, 20); g.rotateX(Math.PI / 2); return g.translate(0, y + 12.4, 0) })()),
  }
}
/** Pivot of the release fork, on +x at the fork's pivot radius with z absolute; and the wire spring that clips the fork to it, in the fork's own axes. */
export const forkPivot = (x: number, z: number) => ({
  bolt: merge([move(new THREE.SphereGeometry(0.0062, 18, 10), x, 0, z + 0.002), bar([x, 0, z + 0.001], [x, 0, z - 0.004], 0.0042, 0.0042, 16), hex([x, 0, z - 0.004], [x, 0, z - 0.0085], 0.0088), bar([x, 0, z - 0.0085], [x, 0, z - 0.02], 0.005, 0.005, 14)]),
  spring: pipe([[0.026, 0.0075, -0.0008], [0.012, 0.0085, -0.0012], [0.004, 0.0082, -0.0016], [-0.006, 0.0062, -0.0016], [-0.0088, 0, -0.0016], [-0.006, -0.0062, -0.0016], [0.004, -0.0082, -0.0016], [0.012, -0.0085, -0.0012], [0.026, -0.0075, -0.0008]], 0.0009, 40),
})
// ---- fifth gear of the countershaft: a ridge towards 4th gear and a ring-shaped recess towards the bearings (DRAWING) ---------------------
/** Hub of the gear, z relative to its middle; the ridge fills the space up to 4th gear (its height is EST). */
export const fifthHub = () => { const f = L.FACE / 2, up = L.PLANE[3] - L.FACE / 2 - L.PLANE[4] - 0.0001; return merge([lathe([[f, 0.0168], [f, 0.019], [up, 0.019], [up, 0.0216], [f, 0.0216], [f, 0.0246], [-f, 0.0246], [-f, 0.0242], [-f + 0.0026, 0.0238], [-f + 0.0026, 0.0208], [-f + 0.001, 0.0204], [-f + 0.001, 0.0168]], 48), plate(circle(0.017), -f + 0.001, f, [], gearOutline(24, 0.0152)), ...cutFace(0.0204, 0.0162, -f)]) }
/** SAHEM0500: end of a gear's boss, crossed by three oil grooves. z = its face, away from the engine. */
export const cutFace = (ro: number, ri: number, z: number) => around(3, a => arc(ro, ri, a + 0.08, a + TAU / 3 - 0.08, z, z + 0.0011, 12))

// ---- clutch side ---------------------------------------------------------------------------------------------------------------------
/** MANUAL: the bearing sits 1.8 to 2.2 mm below the face; bore from the 14.87 to 14.89 mm tip of the shaft. 15 x 28 x 7: seller listing for the number on Honda's 2008 UK page. */
export const PILOT = { z: -0.1805, ro: 0.014, ri: 0.0075, w: 0.007 }
export const pilot = () => ballBearing(PILOT)
/** Moving parts of the slave cylinder on its axis: z = 0 at the release fork, +z towards the closed end. */
export const SLAVE_SPRING = { end: 0.0835, rest: 0.0315 } // closed end of the bore; length at rest
export function slaveParts() {
  const cone = () => { const p = Array.from({ length: 73 }, (_, i) => { const t = i / 72, a = t * TAU * 6, r = 0.0052 + 0.0032 * t; return new THREE.Vector3(r * Math.cos(a), r * Math.sin(a), t * SLAVE_SPRING.rest) }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 110, 0.0007, 5) } // small end to the piston
  const bellows: V2[] = [[0.0185, 0.0147], [0.0165, 0.0162]]; for (let i = 0; i < 4; i++) bellows.push([0.0155 - i * 0.0026, 0.0152 - i * 0.0014], [0.0142 - i * 0.0026, 0.0112 - i * 0.0014])
  const inner = bellows.map(([z, r]): V2 => [z, r - 0.0011]).reverse()
  return {
    spring: cone(), cup: lathe([[0.0474, 0.003], [0.0474, 0.0088], [0.0522, 0.0095], [0.0522, 0.008], [0.049, 0.0068], [0.049, 0.003]], 32), // lip towards the spring
    piston: merge([lathe([[0.0282, 0.0042], [0.0282, 0.0093], [0.0472, 0.0093], [0.0472, 0.0028], [0.0505, 0.0028], [0.0505, 0], [0.034, 0], [0.034, 0.0042]], 32)]),
    boot: lathe([...bellows, [0.0045, 0.0042], [0.0045, 0.0037], ...inner], 32), rod: merge([bar([0, 0, 0.0035], [0, 0, 0.0338], 0.0036, 0.0036, 16), move(new THREE.SphereGeometry(0.0048, 16, 10), 0, 0, 0.0035)]),
  }
}
/** Plate under the flywheel with its three bolts: closes the bottom of the bell on the engine's side. Photo frame, mm. The two bolts into the housing sit in the tapped holes measured on a photo. DRAWING KCAD05: small ears round them, the top edge folded over along its whole length, a third bolt up into the engine. Outline follows the bell; its bends and the third bolt's place are EST. */
export function lowerPlate(outline: V2[], holes: V2[]) {
  // Ends upright, 0.5 mm inside the opening in the oil pan's flange (x -75 to 102, engine/castingShapes.ts). The top edge lies just under the pan's floor, which leans 5 degrees with the engine.
  const end = (X: number, y: number): V2 => [(X - y * SI) / CO, y], under = (X: number): V2 => { const Y = -83.2 - Math.tan((5 * Math.PI) / 180) * X; return [X * CO + Y * SI, X * SI - Y * CO] }
  const low = outline.filter(([x, y]) => y > 92 && Math.abs(x) < 96).sort((a, b) => a[0] - b[0]), T0 = under(-74.5), T1 = under(101.5), L0 = end(-74.5, low[0][1] - 3), L1 = end(101.5, low[low.length - 1][1] - 3)
  const o: V2[] = [T0, L0, ...low.map(([x, y]): V2 => [x, y - 3]).filter(p => p[0] > L0[0] + 0.5 && p[0] < L1[0] - 0.5), L1, T1], tilt = Math.atan2(T1[1] - T0[1], T1[0] - T0[0]), n: V2 = [-Math.sin(tilt), Math.cos(tilt)], B = under(4)
  const edge = holes.reduce((e, [x, y]) => e.flatMap((p, i) => { const q = e[i + 1]; return q && p[1] > 100 && q[1] > 100 && p[0] <= x && q[0] > x ? [p, ...[-8, -5, 0, 5, 8].map((d): V2 => [x + d, Math.max(p[1] + (q[1] - p[1]) * (x + d - p[0]) / (q[0] - p[0]), y + Math.sqrt(64 - d * d))])] : [p] }), o)
  const fold = new THREE.BoxGeometry(Math.hypot(T1[0] - T0[0], T1[1] - T0[1]), 1.6, 15).rotateZ(tilt).translate((T0[0] + T1[0]) / 2 + n[0] * 0.8, (T0[1] + T1[1]) / 2 + n[1] * 0.8, -9.4)
  return { plate: place(merge([plate(edge, -2.4, -0.8, holes.map(([x, y]): [number, number, number] => [x, y, 3.3])), fold])), bolts: place(merge([...holes.flatMap(([x, y]) => bolt([x, y, -2.4], [0, 0, -1], 3, 13)), ...bolt([B[0] + n[0] * 1.6, B[1] + n[1] * 1.6, -10], [n[0], n[1], 0], 3, 12)])) }
}
export const engineDowels = (at: V2[]) => merge(at.map(([x, y]) => move(ring(0.007, 0.0062, -0.182, -0.162, 24), x, y, 0))) // MANUAL: 14 x 20

// ---- gearbox end of the gear cables ----------------------------------------------------------------------------------------------------
const split = (a: THREE.Vector3Tuple, d: THREE.Vector3Tuple) => merge([-1, 1].map(s => bar([a[0] + d[0] * -0.0075 + d[2] * s * 0.0006, a[1], a[2] + d[2] * -0.0075 + d[0] * s * 0.0006], [a[0] + d[0] * 0.009 + d[2] * s * 0.0022, a[1], a[2] + d[2] * 0.009 + d[0] * s * 0.0022], 0.0006, 0.0006, 6)))
/** Two washers and a split pin on each lever's stud, in the lever's own axes. DRAWING SAA2E01E34150339122KBAD01: both washers lie outside the cable's eye (drawn with the cables), under the pin. 1.6 and 0.5 mm: Honda's 2008 UK catalogue; which of the two lies next to the eye is EST. */
export const cableEnds = () => ({
  shiftWashers: merge([[0.0717, 0.0016], [0.0734, 0.0005]].map(([y, t]) => stand(ring(0.0088, 0.0043, y, y + t, 24)).translate(0.034, 0, 0))), shiftPin: split([0.034, 0.0758, 0], [1, 0, 0]),
  selectWashers: merge([[-0.0414, 0.0016], [-0.042, 0.0005]].map(([x, t]) => move(ring(0.0085, 0.0041, 0, t, 24).rotateY(Math.PI / 2), x, -0.032, -0.012))), selectPin: move(split([0, 0, 0], [0, 0, 1]), -0.045, -0.032, -0.012),
})
/** Spring clips that hold the cables' sleeves in the bracket's two slots. Photo frame, mm. */
export const cableClips = () => place(merge([[-150, -156, 84, 13.5], [-209, -103, 126, 13]].flatMap(([x, y, z, r]) => [move(new THREE.BoxGeometry(2 * r + 12, 7, 1.4), x, y - r - 6, z - 6.4), ...[-1, 1].map(s => move(new THREE.BoxGeometry(4.2, 2 * r + 4, 1.4), x + s * (r - 0.5), y - 2, z - 6.4))])))

/**
 * Gearbox dimensions. MANUAL = Honda workshop manual for earlier cars of this shape (hondafitjazz.com, SAA2E pages, L13A 5MT), not confirmed for 2008.
 * DRAWING = scaled off the exploded views in that manual. EST = judged, no source found.
 */
import { COUNTER, DIFF, ENGINE_AT, FINAL_CD } from '../../data/layout'
import { CAR, GEARBOX } from '../../data/spec'
export const CD = GEARBOX.centreDistance
/** Direction mainshaft -> countershaft, and countershaft -> diff */
export const BETA = Math.atan2(COUNTER[1], COUNTER[0])
export const BETA_D = Math.atan2(DIFF[1] - COUNTER[1], DIFF[0] - COUNTER[0])
/** Pitch radii [mainshaft, countershaft] of a forward pair */
export const pitch = (i: number): [number, number] => { const [a, b] = GEARBOX.teeth[i]; return [(CD * a) / (a + b), (CD * b) / (a + b)] }
export const FINAL_R = GEARBOX.final.map(n => (FINAL_CD * n) / (GEARBOX.final[0] + GEARBOX.final[1])) as [number, number]

/** Overall thickness of each free gear including its synchro cone (MANUAL, middle of the tolerance) */
export const THICK = GEARBOX.thickness
export const COLLAR_FLANGE = 0.0039 // MANUAL: collar 52.0 long, two 24.05 bearing seats
const COLLAR_5 = 0.012 // MANUAL
/** Lengthways positions. PHOTO: two frames of an open Jazz gearbox, each solved from the joint's bolt holes (11 and 7 holes, 1 to 4 px). They agree that the final
 * gear's outer face stands 5.5 mm (+/- 1) beyond the joint face and the bearing beside it 25.8 mm. Levels along the countershaft in the first frame give
 * tooth faces of 17.1 +/- 0.7 mm. SIDE VIEWS: SAA2E01E34150200000MAAD01 and 03 (scaled on the 52 mm bearing) and SAA2E01E34150400000MAAD01, 03 and 06 (on the 72 mm one)
 * give the 1st/2nd hub 23.5, 22.2, 23.1, 22.5 and 21.4 mm; the shafts in the photo, solved from their own bearing, 24.4 +/- 2.5. The other two hubs come out between 10 and 15 mm
 * and the two shafts' drawings disagree by 3 mm, so those keep 10.6. */
const HUB = 0.0106, HUB_A = 0.0228, RIM = 0.016 // boss; the splined rim is wider and reaches over the gears' cones (rim EST)
export const BOSS = HUB / 2, BOSS_A = HUB_A / 2
export const FACE = 0.017, FINAL_W = 0.031 // PHOTO: final gear 31.6 +/- 5 mm wide, and 31 mm of its teeth can be seen
/** PHOTO: from the joint face and the right-hand seal (11 mm). The place of the end cap is worked out in housing.ts */
export const FINAL_Z = -0.289
const z1 = -0.3053, zA = z1 - THICK[0], z2 = zA - HUB_A, z3 = z2 - THICK[1] - 0.0002, zB = z3 - THICK[2], z4 = zB - HUB, zF = z4 - THICK[3], z5 = zF - COLLAR_FLANGE, zC = z5 - THICK[4], zE = zC - HUB
/** Synchro hub centres: a = 1st/2nd on the countershaft, b = 3rd/4th and c = 5th on the mainshaft (MANUAL order) */
export const SYNC = {
  a: { z: zA - BOSS_A, hub: 0.0278, r: 0.036, body: 0.0432, half: 0.014 }, // radii from DRAWING, sleeve length SIDE VIEWS (27.9 mm twice); hub = distance between the two rings, from the gears' cones
  b: { z: zB - BOSS, hub: RIM, r: 0.031, body: 0.039, half: 0.009 },
  c: { z: zC - BOSS, hub: RIM, r: 0.031, body: 0.039, half: 0.009 },
}
export const TRAVEL = 0.005 // EST
/** Centre of the teeth of each pair. Teeth are at the end of the gear away from its synchro. */
export const PLANE = [z1 - FACE / 2, z2 - THICK[1] + FACE / 2, z3 - FACE / 2, zF + FACE / 2, z5 - FACE / 2]
/** z range of each free gear */
export const SPAN: [number, number][] = [[z1, zA], [z2, z2 - THICK[1]], [z3, zB], [z4, zF], [z5, zC]]
export const COLLAR_5_Z: [number, number] = [zE, zE - COLLAR_5]
export const BEARING = {
  mainRear: { z: zE - COLLAR_5 - 0.00775, ro: 0.036, ri: 0.013, w: 0.0155 }, // MANUAL: 26 mm shaft, 72 mm shim; CATALOGUE 26 x 72 x 15.5
  mainFront: { z: -0.2655, ro: 0.026, ri: 0.013, w: 0.015 }, // MANUAL 26 mm shaft; CATALOGUE 26 x 52 x 15
  counterRear: { z: z5 - FACE - 0.0077, ro: 0.026, ri: 0.0125, w: 0.015 }, // MANUAL: 25 mm shaft, 52 mm snap ring, two bearings side by side. PHOTO: right against 5th gear. DRAWING LCAD11: the pair's outer face is about 34 mm nearer the engine than the mainshaft bearing's, PHOTO about 20; here it is 21
  counterFront: { z: -0.2625, ro: 0.0295, ri: 0.017, w: 0.02 }, // MANUAL: 34 mm needle bearing surface. CATALOGUE 34 x 59 x 20, beside the final drive pinion
}
/** 52 mm snap ring in the outer countershaft bearing; its groove is 12 to 33 % in from the locknut face (DRAWING SAA2E01E34150200000LDAD01) */
export const SNAP_Z = BEARING.counterRear.z - 0.0145 - 0.0039
export const END = zE - COLLAR_5 - 0.0225

/**
 * Reverse: straight teeth on the 1st/2nd sleeve, a straight gear on the mainshaft, and an idler that slides (MANUAL). SIDE VIEWS: the sleeve's teeth lie 7.8 mm from its middle
 * towards 1st gear; the mainshaft's are 14.5 to 15 mm long, start 14.5 mm from the middle of 1st gear, and have 23 mm of plain shaft behind them. The parked idler has to stand
 * clear of the sleeve in 2nd gear, which puts it beside that plain part: out of mesh with both.
 */
export const REV_M = 0.0022, IDLER_N = 30 // DRAWING, scaled against the 1st and final gears
export const REV_W = 0.0085, IDLER_W = 0.01
export const REV_Z = SYNC.a.z + 0.0078, IDLER_OUT = SYNC.a.z - 0.0067
export const REV_SPUR: [number, number] = [PLANE[0] - 0.0145, PLANE[0] - 0.0291]
export const REV_R = [GEARBOX.reverse[0], IDLER_N, GEARBOX.reverse[1]].map(n => (n * REV_M) / 2)
export const IDLER: [number, number] = (() => {
  const a = REV_R[0] + REV_R[1], b = REV_R[1] + REV_R[2], t = (a * a - b * b + CD * CD) / (2 * CD), h = Math.sqrt(a * a - t * t)
  const ux = COUNTER[0] / CD, uy = COUNTER[1] / CD
  const c = [1, -1].map(s => [ux * t - s * uy * h, uy * t + s * ux * h] as [number, number])
  const d = c.map(p => Math.hypot(p[0] - DIFF[0], p[1] - DIFF[1]))
  return d[0] > d[1] ? c[0] : c[1]
})()
export const BETA_MI = Math.atan2(IDLER[1], IDLER[0])
export const BETA_IC = Math.atan2(COUNTER[1] - IDLER[1], COUNTER[0] - IDLER[0])

/** Shaft radii under the free gears, before the needle rollers (MANUAL) */
export const SHAFT_R = { main: GEARBOX.mainshaftD / 2, counter: GEARBOX.countershaftD / 2 }
export const ROD_R = 0.0065 // EST. Honda's 12.9 to 13.0 mm is the width of the shift arm's finger, not the rod
export const FORK_W = [0.0075, 0.0075, 0.0068] // MANUAL
/** Selector rods: three in a group by the shift lever opening, as the manual draws them (positions EST) */
export const ROD_A: [number, number] = [COUNTER[0] / 2 + 0.0495 * Math.cos(BETA - Math.PI / 2), COUNTER[1] / 2 + 0.0495 * Math.sin(BETA - Math.PI / 2)] // clears 1st gear
export const ROD_B = 0.0545, ANG_B = BETA + 4.93, ANG_C = BETA + 4.43
export const ROD_XY = { A: ROD_A, B: [ROD_B * Math.cos(ANG_B), ROD_B * Math.sin(ANG_B)], C: [ROD_B * Math.cos(ANG_C), ROD_B * Math.sin(ANG_C)] } as Record<'A' | 'B' | 'C', [number, number]>
/** Shift shaft: it slides along its axis to select a rod and turns to move it. GATE = height of each rod's slot along the shaft. */
export const SHIFT_Z = -0.357, ARM_R = 0.034, SHIFT_T0 = -0.04, GATE = { A: -0.012, B: 0, C: 0.012 } // EST
/** PHOTO: the two set screws on top of the casing, triangulated from two photos */
export const DETENT_Z = { A: -0.435, B: -0.463, C: -0.285 } // C: Honda draws the 5th rod's notches at its lower end

/**
 * The differential bearings and seals. DRAWING (SAA2E01E34150100000LCAD01, scaled on the ring gear): the bearing's outer face is 22 mm from the ring gear
 * on the gearbox side and 55 mm on the clutch side, where the carrier and the speed sensor's drive gear sit.
 * The journal ends follow from Honda's driveshaft lengths, see Driveshafts.
 */
export const OUT_SHOULDER = CAR.trackF / 2 - 0.008 // EST: behind the hub flange and wheel bearing
export const SHAFT_LEN = { L: 0.502, R: 0.7895 } // MANUAL 501 to 506 and 787 to 792 mm: outer joint shoulder to the end of the 35 mm seal journal
export const DIFF_END = { L: SHAFT_LEN.L - OUT_SHOULDER - ENGINE_AT[2], R: OUT_SHOULDER - SHAFT_LEN.R - ENGINE_AT[2] }
export const DIFF_BRG = { L: -0.31825, R: -0.204, ro: 0.036, ri: 0.0175, w: 0.017 } // MANUAL: 72 mm shim and 35 mm seal; 35 x 72 x 17 is the standard bearing (6207) of that size
/** PHOTO: outer faces 11 and 164 mm behind the engine face */
export const DIFF_SEAL = { L: -0.332, R: -0.187 }

export const CLUTCH = { od: 0.19, area: GEARBOX.clutchArea, thick: GEARBOX.clutchDiscT } // area and thickness MANUAL; diameter EST
export const CLUTCH_ID = 0.134 // seller listing for the 2008 part number, 190 x 134 mm: 142.5 cm2, which agrees with Honda's 143 cm2 table and not with the 136 cm2 design page
export const FLYWHEEL = { teeth: 109, ringR: 0.1285 } // 109 teeth: seller listings for the part number on Honda's 2008 UK page. Radius EST
/** Differential: pin and bores from the MANUAL; bevel sizes EST */
export const BEVEL = { z: -0.257, side: 0.026, spider: 0.0260 * (12 / 18), nSide: 18, nSpider: 12, pin: GEARBOX.diffPinionShaftD / 2, shaft: GEARBOX.driveshaftBoreD / 2, taper: 0.7 }
/** Release bearing at rest. */
export const REL_Z = -0.24

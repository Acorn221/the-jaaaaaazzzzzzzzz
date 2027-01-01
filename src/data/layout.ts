/**
 * Shared packaging contract. Car axes: x forward, y up, z to the car's right (UK driver's side), metres, ground y=0.
 * Powertrain axes: same directions, origin on the crankshaft axis at ENGINE_AT.
 * The engine is transverse: crank along z, timing chain at +z, gearbox at -z, intake at the front (+x), exhaust at the rear (-x).
 * Forward rotation of the crank, mainshaft, diff and wheels is NEGATIVE about z (rotation.z = -phase); the countershaft turns the other way.
 */
import { GEARBOX } from './spec'
/**
 * z: PHOTO/DRAWING. Taking the intake runners' 80 mm spacing as the scale, the cylinders' centre is 109 mm (Jazz bay photo), 104 mm (GD3 photo)
 * and 114 mm (Honda's harness drawing) to the right of the centre line. The left driveshaft (MANUAL 501 to 506 mm) with the differential
 * as drawn gives about 128 +/- 15 mm. 0.120 is the compromise, within the tolerance of both. PHOTO: the right diff seal is 11 mm behind the
 * engine face, which with the right driveshaft (MANUAL 787 to 792 mm) agrees with it.
 * x: DERIVED: it puts the differential on the front axle line, given DIFF. y: EST.
 */
export const ENGINE_AT: [number, number, number] = [1.403, 0.365, 0.12]
/** z of cylinders 1..4, powertrain axes */
export const CYL_Z = [0.12, 0.04, -0.04, -0.12]
export const Z = { chain: 0.185, frontPulley: 0.232, blockFront: 0.17, blockRear: -0.17, flywheel: -0.195, clutch: -0.222, bellhousingEnd: -0.27, gearsStart: -0.285, gearsEnd: -0.49, diff: -0.3 }
/**
 * Differential axis in powertrain axes (car x 1.225, y 0.317: on the axle line, 35 mm above the hubs).
 * PHOTO: 184 +/- 3 mm from the mainshaft, solved from five photos of the gearbox. Its direction, 15 +/- 4 degrees below the mainshaft,
 * is DERIVED: it sets the studs of the top mount upright in the car.
 */
export const DIFF: [number, number] = [-0.178, -0.048]
/** PHOTO: countershaft to differential, 116.9 +/- 3 mm, from the same five photos */
export const FINAL_CD = 0.1169
/** Countershaft axis: CD from the mainshaft (which is on the crank axis) and FINAL_CD from the diff, on the lower side */
export const COUNTER: [number, number] = (() => {
  const a = GEARBOX.centreDistance, b = FINAL_CD, d = Math.hypot(...DIFF), t = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(a * a - t * t)
  const ux = DIFF[0] / d, uy = DIFF[1] / d
  return [ux * t - uy * h, uy * t + ux * h]
})()

/**
 * Where things sit on the dashboard, in car axes (metres).
 * PHOTO: solved from photos of a 2008 1.4 SE together with the console, wheel and door cards (see form.ts), and checked against two
 * brochure photos. Expect 10 to 15 mm of error in x and y, 5 mm across.
 */
import { WHEEL } from '../controls/shared'
export type P2 = [number, number]
type V3 = [number, number, number]
/** The binnacle is centred on the steering wheel, as in photo 33. Solved at z 0.33. */
export const DRIVER_Z = WHEEL.z
/** Mount parts with rotation [0, -PI/2, 0], then an inner group turned by [-tilt, 0, 0]: local x is the car's right, y up, z towards the seats. */
export const ANCHORS = {
  /** PHOTO: a 2008 1.4 SE. The buttons were placed from two photos at once and agree with the 2005 brochure to 10 mm. The vents stand
      further forward than the radio, behind a ledge. `scale` fits the parts to their measured widths across, and up. */
  vents: { at: [0.6605, 0.985, 0.0088] as V3, tilt: 0.61, scale: [1.14, 1.08] as P2 },
  cdSlot: { at: [0.569, 0.95, 0] as V3, tilt: 0.628, scale: [0.94, 0.94] as P2 },
  heaterPanel: { at: [0.5108, 0.8475, 0.001] as V3, tilt: 0.03, scale: [1.02, 1] as P2 },
  knobs: { at: [0.527, 0.767, 0.001] as V3, tilt: 0.25, scale: [1, 1] as P2 },
  /** Speedometer ring centre. PHOTO */
  cluster: { at: [0.668, 0.967, DRIVER_Z] as V3, tilt: 0.25, scale: [1, 1] as P2 },
  /** End vents: centre on the car's right, mirror z for the left. PHOTO. The slats and the thumbwheel below them share one frame, turned in by `yaw`. */
  endVent: { at: [0.5945, 0.9045, 0.6175] as V3, tilt: 0.5, yaw: 0.1, size: [0.069, 0.112] as P2 },
}
/** Outline of the plate behind the dials, about the speedometer's centre: it follows the hood above and the two outer dials below. PHOTO. Shared by the plate and by the tunnel that joins it to the hood. */
export function plateOutline(s: { moveTo: (x: number, y: number) => unknown; lineTo: (x: number, y: number) => unknown; bezierCurveTo: (a: number, b: number, c: number, d: number, x: number, y: number) => unknown }) {
  s.moveTo(-0.176, -0.034); s.bezierCurveTo(-0.17, 0.045, -0.095, 0.076, 0, 0.076); s.bezierCurveTo(0.095, 0.076, 0.17, 0.045, 0.176, -0.034)
  s.bezierCurveTo(0.178, -0.07, 0.14, -0.084, 0.1, -0.084); s.lineTo(-0.1, -0.084); s.bezierCurveTo(-0.14, -0.084, -0.178, -0.07, -0.176, -0.034)
}

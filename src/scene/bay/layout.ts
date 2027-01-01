/**
 * Where everything under the bonnet sits, car axes, metres.
 * DRAWING = Honda workshop manual, right-hand-drive engine wire harness page (SAA2E09J54283225021DBAD01), scaled at about
 *           930 px/m across and 1.16 mm per px fore and aft; good to roughly 3 cm.
 * CHART   = Honda frame repair chart (SAA2E00J20100000000LEAD90/91), printed millimetres.
 * PHOTO   = GD3 (same body, right-hand drive) engine bay, Wikimedia Commons "Gd3engine.jpg": colours, caps, labels.
 * EST     = judged.
 */
import { CHART_BASE } from '../chassis/ride'

export type V3 = [number, number, number]
export const BAY = {
  /** CHART: damper centres 1092 apart, 30 behind the axle datum. Height scaled off the side view, so it does not follow CHART_BASE. */
  tower: [1.195, 0.832, 0.546] as V3,
  /** CHART: side rails 913 apart at the front, underside 166 and top 289 above the base line. */
  rail: { z: 0.457, y0: CHART_BASE + 0.166, y1: CHART_BASE + 0.289, w: 0.06, front: 1.8 },
  battery: [1.38, 0.774, -0.44] as V3, batterySize: [0.127, 0.2, 0.187] as V3, // DRAWING position. Case: listings for the 1.4 (type 054, B19) give 187 x 127 x 202 mm. Tray EST: it cannot go lower, the wheel well's roof is 6 mm under its outer edge; moved 2 cm forward of the drawing to clear the strut tower
  // Servo height: MANUAL (brake pedal page) draws the rod level, from a pin below the pedal pivot; its height and radius follow the pedal in interior/controls (EST)
  servo: [1.182, 0.695, 0.335] as V3, servoR: 0.088, brakeRes: [1.262, 0.853, 0.335] as V3, clutchRes: [1.236, 0.857, 0.247] as V3, // DRAWING + PHOTO, moved 4 cm inboard to clear the strut tower. Reservoir heights: camera solved on a photo of a right-hand-drive i-DSI (redriven r54), good to 2 to 3 cm; the caps stand about 5 cm under the scuttle's lip there
  washerCap: [1.648, 0.742, 0.43] as V3, radCap: [1.67, 0.752, -0.333] as V3, // DRAWING + PHOTO (blue cap right, radiator cap left). SOLVED on two photos (see nose.ts): the radiator cap 10 mm above the panel, behind its edge; the washer cap MEASURED in three photos (r54, m08, m16), 5 to 8 mm. Which way its point looks differs from car to car
  resonator: [1.514, 0.712, -0.4] as V3, snorkel: [1.592, 0.68, -0.345] as V3, // MANUAL (air cleaner page, L12A/L13A) and PHOTO P1: box behind the duct, duct from the air cleaner's inlet to the corner behind the lamp
  radiatorX: 1.735, // EST: close behind the condenser (body/Front.tsx, back edge x 1.762)
  bulkhead: 1.112, recess: { z0: -0.008, z1: 0.3, y0: 0.42, y1: 0.59, d: 0.045 }, // EST; the recess clears the exhaust manifold, and the heater's lower pipe crosses above it (hvac/matrix.ts)
}

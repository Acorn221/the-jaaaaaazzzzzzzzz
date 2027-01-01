/**
 * Where wires meet the bolt-on parts. Upright powertrain axes, millimetres from ENGINE_AT.
 * `at` is the mouth of the socket (or the face of the terminal nut), `dir` points out of it.
 * Which side each socket is on: DRAWING (workshop manual replacement pages). Exact positions EST.
 */
import type { V3 } from '../../../geo/mech'
import { CZ, DK, OX, PLUG, VZ, up } from '../dims'
export interface Socket { at: V3; dir: V3 }
const s = Math.sin(PLUG.tilt), c = Math.cos(PLUG.tilt)
/** How far the rear coils stand turned about their stems, so that the bolt ear lies towards the gearbox. PHOTO, see ignitionShape.ts */
export const COIL_TURN = Math.atan2(15, 23)
const coil = (z: number, k: 1 | -1): Socket => {
  const a = k < 0 ? COIL_TURN : 0, C = Math.cos(a), S = Math.sin(a)
  return { at: [...up(OX + k * (PLUG.x + s * 178 + c * 40 * C), DK + PLUG.y + c * 178 - s * 40 * C), z + k * PLUG.z + 40 * S], dir: [...up(k * c * C, -s * C), S] }
}
export const SOCKET = {
  coilFront: CZ.map(z => coil(z, 1)), coilRear: CZ.map(z => coil(z, -1)),
  /** DRAWING (page SAA2E95A20326927801KBAT00) and PHOTO: on the outer side, away from the head, standing up in front of the rail. Angle EST, from the room between the rail and the intake runners */
  injector: CZ.map((z): Socket => ({ at: [133, 300, z - VZ], dir: [0.62, 0.785, 0] })),
  /** PHOTOS, see fuelShape.ts */ egr: { at: [57.3, 436.5, 201], dir: [-0.9925, 0, -0.1219] } as Socket,
  /** Electronic throttle: one 6-pin plug at the lower edge of the cover, towards the gearbox [photo, research/docs-ecu.md] */ throttle: { at: [62, 414, -278], dir: [0.35, -0.35, -0.87] } as Socket,
  purge: { at: [36, 521, -230], dir: [1, 0, 0] } as Socket,
  alternator: { at: [162, 204, 80], dir: [0, 0, -1] } as Socket,
  starterS: { at: [143, 112, -76], dir: [0, 0, 1] } as Socket,
  compressorClutch: { at: [134, 1, 168], dir: [0, 0, -1] } as Socket,
}
/** Bolted cable terminals */
export const TERMINAL = {
  /** MANUAL: 6 x 1.0 mm nut */ alternatorB: { at: [127, 198, 78], dir: [0, 0, -1] } as Socket,
  /** MANUAL: 8 x 1.25 mm nut */ starterB: { at: [118, 129, -72], dir: [0, 0, 1] } as Socket,
}
/** Plug on the accelerator sensor's own short lead: car axes, metres, because the sensor is fixed to the body. EST */
export const PEDAL_SENSOR: Socket = { at: [1.205, 0.757, -0.354], dir: [0, 1, 0] }

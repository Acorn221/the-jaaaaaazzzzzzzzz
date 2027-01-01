/**
 * Engine measurements in millimetres, with their source.
 *  [P4]  scaled from the head section, Fig. 4 of Honda's L13A paper (4.28 px/mm on the 32 and 28 mm valve heads)
 *  [P2]  scaled from the end view, Fig. 2 of the same paper (cover gasket height used as the scale)
 *  [MC]  scaled from the chain case drawing in Honda's workshop manual (deck height used as the scale)
 *  [M]   counted or stated in the workshop manual
 *  [E]   estimated: no source found
 */
import { CYL_Z } from '../../data/layout'
import { ENGINE } from '../../data/spec'
import { DECK, VG } from '../../sim/kinematics'
import type { V2 } from '../../geo/mech'

export const DK = DECK * 1000, OX = ENGINE.cylOffset * 1000, CZ = CYL_Z.map(z => z * 1000)
/** Camshaft and rocker shaft axis */
export const CX = OX + VG.axisX * 1000
export const HEAD = ENGINE.headHeight * 1000
/** The engine leans back towards the bulkhead. [P2] */
export const TILT = (5 * Math.PI) / 180
const c = Math.cos(TILT), s = Math.sin(TILT)
/** Engine axes to upright car axes, and back */
export const up = (x: number, y: number): V2 => [x * c - y * s, x * s + y * c]
export const lean = (x: number, y: number): V2 => [x * c + y * s, -x * s + y * c]

export const CHAIN = { crank: 23, cam: 46, /** LISTED: Febi 174682, 126 links, for the GD1 with L13A1 */ pitch: 6.35 } // teeth [M]
/** Lane of the ports at the head's flanks, with the runners and injectors, from the cylinder centre [photos]. The valves stand further out: VALVE_Z in chamber.ts. */
export const VZ = 6
/** Spark plug seat: electrodes 19 across and 14 along from the bore centre [Fig. 6, its stretch taken out] */
export const PLUG = { x: 20, y: 6.1, z: 14, tilt: (16.5 * Math.PI) / 180 } // tilt [P2] keeps the coils' sideways place, matched to photos
/** Belt drive in upright axes: x, y, radius [P2] */
export const BELT = { crank: [0, 0, 82], idler: [36.4, 134, 38], alt: [155, 174, 27], pump: [142.6, 58, 61], comp: [158, -78.5, 52] } as const

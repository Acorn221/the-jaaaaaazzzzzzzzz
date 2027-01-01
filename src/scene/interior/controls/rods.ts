import { BAY } from '../../bay/layout'
import { MASTER } from '../../bay/clutch'
import type { V3 } from '../../chassis/geo'
import { WHEEL } from './shared'

/**
 * Push rods from the clutch pedal to its master cylinder and from the brake pedal to the servo.
 * DRAWING (SAA2E01E34116317041MBAD01, SAA2E00D14300014801MBAD01): a level rod, from a clevis pin below the pedal's pivot straight into the middle of
 * the cylinder. EST: how far below the pivot each pin is (Honda draws the brake's at about 27 % of the way to the pad) and how deep each rod reaches.
 */
export const PIVOT = [0.915, 0.77] as const
export const PEDAL_Z = [0.232, 0.335, 0.45] as const // EST; the accelerator's is PHOTO, see pedal.ts
/** Toe board surface the pedal heights are measured from, square to it: a point on it and its normal */
export const TOE = { at: [0.903, 0.25] as const, n: [0.8192, -0.5735] as const }
/** Pad face centre for a pedal of the given height at the given level, relative to the pivot */
export const padAt = (h: number, y: number): [number, number] => [TOE.at[0] - (h + (y - TOE.at[1]) * TOE.n[1]) / TOE.n[0] - PIVOT[0], y - PIVOT[1]]
/**
 * Levels of the clutch and brake pads' centres. PHOTO: the brake pad of a UK 2008 automatic, found from two photos of the same car, is at y 0.446 to 0.474, z 0.33,
 * about 28 mm either way in height. In a cabin photo of a 2008 manual SE the pads are higher than y 0.45 or behind the wheel rim, because the carpet below shows bare.
 * DRAWING (SAA2E00D14300014801MBAD01, scaled on its 141 mm) would give y 0.37, but it is squeezed in height: it also puts the servo 115 mm lower than the engine bay photos do.
 * EST: the exact levels. They are at the low end of the photos so that the pressed clutch pad stays clear of the steering joint's cover.
 */
export const PAD_Y = 0.455, BRAKE_Y = 0.445
/**
 * Lower joint of the steering column, car axes, EST: beyond the pads, close to the toe board, so that the shaft crosses the pedal arms high up and a
 * 100 mm wide shoe has room on either pad (clear.test.ts). The pinion in chassis/rack/layout.ts points at it.
 */
export const JOINT_LOW: V3 = [1.0146, 0.4964, 0.2902]
/** Lower end of the steering column, 0.36 down from the wheel (EST) */
export const COLUMN_END = 0.36, SHAFT_TOP: V3 = [WHEEL.at[0] + COLUMN_END * Math.cos(WHEEL.tilt), WHEEL.at[1] - COLUMN_END * Math.sin(WHEEL.tilt), WHEEL.z]
/** Clutch pad's face: 150 mm high with a stroke of 130 to 140 mm (MANUAL, right-hand drive); its level is EST, see Controls.tsx */
export const CLUTCH_FACE = padAt(0.15, PAD_Y), CLUTCH_TURN = 0.13 / Math.hypot(...CLUTCH_FACE)
/** Brake pad's face: 141 mm high (MANUAL); furthest turn in radians, EST */
export const BRAKE_FACE = padAt(0.141, BRAKE_Y), BRAKE_TURN = 0.2
/** How far each pad sits to the right of its pivot, EST: the clutch arm bends to the left below its push rod, so that the pad passes the steering joint. PHOTO for the brake */
export const CLUTCH_PAD_Z = -0.054, BRAKE_PAD_Z = 0
/** Sideways bend of an arm at height `y` below the pivot, as a share of the pad's offset */
export const armBend = (y: number) => { const t = Math.min(1, Math.max(0, (-0.1 - y) / 0.1)); return t * t * (3 - 2 * t) }
export interface Rod { /** clevis pin from the pivot, pedal released */ pin: readonly [number, number]; z: number; /** rear face and axis of the cylinder */ seat: V3; /** radius of the opening, and depth to its end */ bore: number; depth: number; /** how far in the rod's tip is, released */ reach: number }
export const CLUTCH_ROD: Rod = { pin: [-0.002, -0.045], z: PEDAL_Z[0], seat: MASTER, bore: 0.0105, depth: 0.082, reach: 0.02 }
export const BRAKE_ROD: Rod = { pin: [-0.002, -0.075], z: PEDAL_Z[1], seat: [BAY.servo[0] - 0.05, BAY.servo[1], BAY.servo[2]], bore: 0.014, depth: 0.1, reach: 0.02 }
/** Clevis pin, car axes, with the pedal turned by `a` */
export const pinX = (r: Rod, a: number) => PIVOT[0] + r.pin[0] * Math.cos(a) - r.pin[1] * Math.sin(a)
export const pinY = (r: Rod, a: number) => PIVOT[1] + r.pin[0] * Math.sin(a) + r.pin[1] * Math.cos(a)
/** Length from the pin to the tip */
export const rodLength = (r: Rod) => Math.hypot(r.seat[0] + r.reach - pinX(r, 0), r.seat[1] - pinY(r, 0))
/** Slope of the rod that keeps its tip on the cylinder's axis */
export const rodTilt = (r: Rod, a: number) => Math.asin((r.seat[1] - pinY(r, a)) / rodLength(r))

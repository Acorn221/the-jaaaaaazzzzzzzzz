/**
 * Fixed points of the bare body, car axes, metres. CHART = Honda's frame repair chart (SAA2E00J201...LEAD90 and LEAD91): printed millimetres.
 * The chart measures fore and aft from two vertical lines (car x 1.225 and -0.775) and up from a base line whose own height is not printed: see chassis/ride.ts.
 */
import { CHART_BASE } from '../chassis/ride'
export type V3 = [number, number, number]
export const BASE = CHART_BASE
export interface ChartPoint { x: number; z: number; h: number; d?: number; side: 'both' | 'R' | 'L'; scaled?: string }
/** z is the distance from the centre line; h the height above the base line and d the hole, both in mm. `scaled` names figures read off the drawing instead of printed. */
// The top view has the car's right side at the top of the page: the engine mount d is above its centre line, the gearbox mount c4 below.
export const CHART = {
  a: { x: 1.6, z: 0.4565, h: 166, d: 16, side: 'both' },
  b: { x: 1.195, z: 0.546, h: 592, d: 48, side: 'both', scaled: 'height' },
  c4: { x: 1.4, z: 0.445, h: 289, d: 13, side: 'L' },
  d: { x: 1.443, z: 0.481, h: 340, d: 11, side: 'R' },
  d1: { x: 1.327, z: 0.471, h: 351, d: 11, side: 'R' },
  g: { x: 0.875, z: 0.47, h: -65, d: 25, side: 'both' },
  i: { x: 0.625, z: 0.233, h: -65, d: 11, side: 'both' },
  j: { x: 0.525, z: 0.505, h: -63, d: 51.2, side: 'both' },
  k: { x: 0.325, z: 0.4725, h: -44, d: 15, side: 'both' },
  l: { x: -0.025, z: 0.4855, h: -52, d: 15, side: 'both' },
  m: { x: -0.21, z: 0.3685, h: -80, d: 13, side: 'both' },
  n: { x: -0.37, z: 0.38, h: -54, d: 26.2, side: 'both' },
  o: { x: -0.665, z: 0.473, h: -45, d: 9, side: 'both' },
  p: { x: -0.665, z: 0.1925, h: -45, d: 11, side: 'both', scaled: 'hole size' },
  q: { x: -0.911, z: 0.332, h: 123, d: 13, side: 'L' },
  s: { x: -1.102, z: 0.48, h: 98, d: 17, side: 'both' },
  t: { x: -1.115, z: 0.336, h: 164, d: 26.2, side: 'R' },
  u: { x: -1.167, z: 0.5625, h: 436, d: 20, side: 'both' },
  v: { x: -1.399, z: 0.31, h: 27, d: 13, side: 'L' },
  v1: { x: -1.399, z: 0.21, h: 27, d: 13, side: 'R' },
  w: { x: -1.63, z: 0.4945, h: 189, d: 20, side: 'both' },
} as const satisfies Record<string, ChartPoint>
export type ChartId = keyof typeof CHART
/** Car position of a chart point on one side: s 1 = right, -1 = left. */
export const chartAt = (id: ChartId, s = 1): V3 => [CHART[id].x, BASE + CHART[id].h / 1000, CHART[id].z * s]
/** Flats the doors bolt to, right side, facing outwards: centre, then size along x and y. EST, agreed with the door hinges in body/doors. */
export const PADS = {
  hingeFLow: { at: [0.845, 0.44, 0.745], size: [0.05, 0.064] }, hingeFTop: { at: [0.845, 0.73, 0.745], size: [0.05, 0.064] }, checkF: { at: [0.845, 0.61, 0.745], size: [0.04, 0.05] },
  hingeRLow: { at: [-0.2, 0.5, 0.7215], size: [0.046, 0.064] }, hingeRTop: { at: [-0.2, 0.79, 0.7215], size: [0.046, 0.064] }, checkR: { at: [-0.2, 0.68, 0.7215], size: [0.04, 0.05] },
  strikerF: { at: [-0.174, 0.672, 0.722], size: [0.05, 0.062] }, strikerR: { at: [-1.082, 0.8, 0.726], size: [0.05, 0.062] },
} as const satisfies Record<string, { at: V3; size: [number, number] }>
/**
 * Sill box, right side: inner wall, flat underside, the welded pinch flange below it, jacking notches and drain plugs.
 * PHOTO (underside of a 2006 US Fit with the same body, NHTSA test 5664, photos 26, 28 and 30, camera fitted to chart points): the flat underside lies 45 to 60 mm below the
 * chart's base line, give or take 15; plugs at these places to about 10 mm; the flange stands about 0.71 from the centre line. EST: everything else. `outer` is as far out as the sill's trim allows.
 */
export const SILL = { front: 0.86, rear: -0.84, inner: 0.655, outer: 0.729, top: 0.325, floor: 0.188, pinch: 0.712, low: 0.164, seam: 0.182, skirt: 0.214, jack: [0.62, -0.62], plugs: [0.42, 0.31, 0.14, -0.1, -0.27, -0.39, -0.5] } as const

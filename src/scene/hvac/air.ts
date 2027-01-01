/**
 * Where the air goes for a setting of the heater controls: a diagram, not measured or calculated airflow. Metres, car axes.
 * Basis: the outlets follow the symbols printed on the air direction knob; the rest follows the flaps, ducts and openings built in this folder.
 * EST: the way through the casing, whose inside no source shows. How much air takes each way is not known, so every way is drawn alike.
 */
import * as THREE from 'three'
import { ANCHORS } from '../interior/dash/anchors'
import { DRUM } from './casing'
import { FAN, FILTER } from './blower'
import { MIX } from './flaps'
import type { V3 } from './shapes'

export interface Setting { /** Air direction, fan and temperature knobs */ stops: number[]; fresh: boolean; ac: boolean }
/** Grey: as it comes in. Blue: cooled by the evaporator. Orange: warmed by the matrix. Purple: the two mixed. */
export type Air = 'plain' | 'cool' | 'warm' | 'mixed'
export interface Way { id: string; air: Air; line: V3[] }
export type Outlet = 'face' | 'feet' | 'screen'
/** The five symbols on the knob, from left to right */
export const OUTLETS: Outlet[][] = [['face'], ['face', 'feet'], ['feet'], ['feet', 'screen'], ['screen']]
const last = 7, TOP: V3 = [DRUM.x, DRUM.y, -0.039]
const v = ANCHORS.vents.at, e = ANCHORS.endVent.at, both = (id: string, f: (s: number) => V3[]) => [-1, 1].map(s => ({ id: id + (s < 0 ? '-left' : '-right'), line: f(s) }))

const OUT: Record<Outlet, { id: string; line: V3[] }[]> = {
  face: [
    ...both('centre', s => [TOP, [0.885, 0.93, -0.02 + s * 0.03], [0.862, 0.981, s * 0.06], [0.775, 0.977, 0.005 + s * 0.056], [v[0] + 0.03, v[1] - 0.012, v[2] + s * 0.0545], [v[0] - 0.12, v[1] + 0.05, v[2] + s * 0.07]]),
    ...both('end', s => [TOP, [0.889, 0.94, s * 0.05], [0.889, 0.971, s * 0.112], [0.912, 0.968, s * 0.3], [0.906, 0.963, s * 0.45], [0.845, 0.95, s * 0.591], [0.71, 0.901, s * 0.608], [e[0], e[1], s * e[2]], [e[0] - 0.13, e[1] + 0.03, s * e[2]]]),
  ],
  screen: both('screen', s => [TOP, [0.965, 0.93, s * 0.04], [0.985, 0.968, s * 0.085], [1.026, 0.9875, s * 0.2], [1.034, 0.988, s * 0.29], [1.036, 1.01, s * 0.3], [0.95, 1.07, s * 0.31], [0.83, 1.15, s * 0.31]]),
  feet: [
    { id: 'foot-left', line: [TOP, [0.852, 0.8, -0.09], [0.845, 0.66, -0.12], [0.862, 0.54, -0.135], [0.856, 0.518, -0.182], [0.846, 0.464, -0.2], [0.835, 0.38, -0.215]] },
    { id: 'foot-right', line: [TOP, [0.852, 0.8, 0.0], [0.845, 0.72, 0.035], [0.9, 0.56, 0.05], [0.937, 0.538, 0.065], [0.931, 0.516, 0.084], [0.92, 0.458, 0.093], [0.905, 0.38, 0.1]] },
    ...both('rear', s => [TOP, [0.845, 0.76, -0.03], [0.84, 0.6, -0.013], [0.813, 0.551, -0.013], [0.787, 0.495, s * 0.03], [0.786, 0.455, s * 0.076], [0.781, 0.33, s * 0.093], [0.768, 0.272, s * 0.14], [0.7, 0.262, s * 0.175], [0.55, 0.245, s * 0.225], [0.42, 0.262, s * 0.256], [0.06, 0.3, s * 0.258], [-0.03, 0.325, s * 0.258], [-0.16, 0.34, s * 0.258]]),
  ],
}

/** Every way air takes at this setting. With the fan off the ways are the same; the scene shows them still and faint. */
export function waysOf(q: Setting): Way[] {
  const fan = (q.stops[1] ?? 0) > 0, cool: Air = q.ac && fan ? 'cool' : 'plain', hot = Math.min(last, Math.max(0, q.stops[2] ?? 0)), x = FAN.x, z = FAN.z, top: V3 = [FILTER.x, 0.8, z]
  const w: Way[] = []
  w.push({ id: q.fresh ? 'fresh' : 'cabin', air: 'plain', line: q.fresh ? [[1.12, 1.0, z], [1.045, 0.985, z], [1.02, 0.94, z], [0.99, 0.86, z], top] : [[0.8, 0.8, z], [0.9, 0.87, z], [0.965, 0.865, z], top] })
  w.push({ id: 'blower', air: 'plain', line: [top, [FILTER.x, FILTER.y, z], [x, 0.7, z], [x, 0.66, z + 0.01], [x + 0.03, 0.648, z + 0.055], [0.995, 0.64, -0.212], [1.02, 0.645, -0.15], [1.034, 0.657, -0.05]] })
  w.push({ id: 'evaporator', air: cool, line: [[1.034, 0.657, -0.05], [0.985, 0.657, -0.045], [0.94, 0.66, -0.04]] })
  // the temperature flap: past the matrix, through it, or some of each
  if (hot < last) w.push({ id: 'past-matrix', air: cool, line: [[0.94, 0.66, -0.04], [0.925, 0.72, -0.04], [MIX.x + 0.035, MIX.y + 0.02, -0.04], TOP] })
  if (hot > 0) w.push({ id: 'matrix', air: 'warm', line: [[0.94, 0.66, -0.04], [0.9, 0.655, -0.035], [0.862, 0.655, -0.035], [0.832, 0.69, -0.037], [0.84, 0.765, -0.039], [0.875, 0.81, -0.039], TOP] })
  const out: Air = hot >= last ? 'warm' : hot > 0 ? 'mixed' : cool
  for (const o of OUTLETS[Math.min(4, Math.max(0, q.stops[0] ?? 0))]) for (const { id, line } of OUT[o]) w.push({ id, air: out, line })
  return w
}

export const GAP = 0.036
/** Places and headings for the arrows, `step` apart along every way, so that moving them on by one step closes the loop. */
export function track(line: V3[], gap = GAP) {
  const c = new THREE.CatmullRomCurve3(line.map(p => new THREE.Vector3(...p)), false, 'centripetal'), n = Math.max(2, Math.round(c.getLength() / gap))
  return { n, at: (k: number, p: THREE.Vector3, d: THREE.Vector3) => { const u = Math.min(1, Math.max(0, k / n)); c.getPointAt(u, p); c.getTangentAt(u, d) } }
}
/** Finer steps between arrows, worked out once for each setting, so that a frame only looks them up. */
export const FINE = 6

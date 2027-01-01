/**
 * Inner face of the front wheel housing, where it closes the corner of the footwell. One surface serves the steel, the carpet on it and the wheel arch liner.
 * DERIVED: it follows the space the 185/55 R15 tyre sweeps over full lock and 60 to 70 mm of travel either way (corner/kin.ts), at least 6 mm clear of it.
 * PHOTO (footwells of a 2008 UK car and a 2008 US car): carpet runs on past the accelerator to the side trim, with no box beside the pedal.
 * Honda's repair chart gives the rail under it but no line for this panel, so the exact face, its lean and its radii are EST.
 */
import * as THREE from 'three'
import type { Mesh } from '../../geo/body'
import { floorTop } from './geo'

/** Steel seen from above, right side: [x, z], from the side trim forwards. */
export const PLAN: [number, number][] = [[0.853, 0.664], [0.8575, 0.645], [0.8665, 0.622], [0.88, 0.598], [0.9, 0.568], [0.92, 0.54], [0.94, 0.511], [0.96, 0.4885], [0.98, 0.471], [1.0, 0.461], [1.02, 0.4575], [1.04, 0.457], [1.116, 0.457]]
/** How far the panel leans forward with height, as the round tyre falls away from it. */
const LEAN: [number, number][] = [[0.4, 0], [0.45, 0.012], [0.5, 0.032], [0.55, 0.056], [0.6, 0.075], [0.68, 0.082]]
const TOP = 0.675, FRONT = 1.116
export const CARPET = 0.012, LINER = -0.003
const at = (t: [number, number][], v: number) => { if (v <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (v <= t[i][0]) { const f = (v - t[i - 1][0]) / (t[i][0] - t[i - 1][0]); return t[i - 1][1] + (t[i][1] - t[i - 1][1]) * f } return t[t.length - 1][1] }
const curve = new THREE.CatmullRomCurve3(PLAN.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal')
const FINE = curve.getPoints(240).map((p): [number, number] => [p.x, p.z])
/** Half width of the footwell between the housings at x and height y, to the steel. */
export const housingZ = (x: number, y = 0.3) => at(FINE, x - at(LEAN, y))
/** The panel, right side, moved `into` metres into the cabin, with a hollow of radius `foot` where it meets the floor. */
export function housingWall(into: number, foot = 0, low = 0): Mesh {
  const NU = foot ? 56 : 40, NV = foot ? 26 : 12, m: Mesh = { p: [], n: [], i: [] }, P = new THREE.Vector3(), T = new THREE.Vector3()
  for (let i = 0; i <= NU; i++) {
    curve.getPoint(i / NU, P); curve.getTangent(i / NU, T); const l = Math.hypot(T.x, T.z), a = T.z / l, b = -T.x / l, y0 = floorTop(Math.min(P.x, FRONT - 0.002), 0.44) + (into > 0 ? into : 0) - low // a, b: into the cabin
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, h = (TOP - y0) * v ** 1.6, y = y0 + h, r = h < foot ? foot - Math.sqrt(foot * foot - (foot - h) ** 2) : 0
      m.p.push(Math.min(FRONT, P.x + at(LEAN, y) + a * (into + r)), y, P.z + b * (into + r)); m.n.push(a, 0, b)
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const q = i * (NV + 1) + j, s = q + NV + 1; m.i.push(q, s, q + 1, q + 1, s, s + 1) }
  return m
}

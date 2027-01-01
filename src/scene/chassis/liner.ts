import * as THREE from 'three'
import { linerGeo } from './geo'
import { ARCHES, cut, panelZ, refine, toGeometry } from '../../geo/body'
import { RAIL } from '../frame/rail'
import { LINER, housingZ } from './arch'

// The plastic liners of the wheel arches, as plain geometry, so that they can be tested without a page.
/** Liners sit just outside the body's arch radius */
export const LINER_GAP = 0.008
/** Inner wall of the front and rear wheel wells. The rear one leaves room for the spring seat (z 0.4945) and silencer, which sit inboard of it. */
export const WELL = [0.455, 0.53]
/** The front liner stops where the side rail's box takes its place, inboard at the foot of the toe board. */
function offRail(g: THREE.BufferGeometry) {
  const m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  const off = cut(refine(m, x => x < 1.02, 4), (x, y, z) => Math.max(z - 0.46, y - RAIL.top(x))).outside
  const edge = (x: number, y: number, z: number) => (x < 1.116 ? z - housingZ(x, y) + LINER : 1) // 1: all of it stays further forward
  return toGeometry(cut(refine(off, (x, y, z) => x < 1.116 && Math.abs(edge(x, y, z)) < 0.02, 2), edge).outside)
}
/**
 * The front liner is cut away round the strut, open towards the engine. PHOTO (front arch of a 2008 Fit, liner fitted): the plastic ends behind the spring and the body's steel shows there.
 * EST: the outline, at least 8 mm clear of strut and spring over full lock and travel (arch.test.ts), and no longer than that needs: past `rear` and `front` the footwell's housing and the bulkhead's rim would show. x is the strut's middle at the liner's height.
 */
export const STRUT_GAP = { x: 1.203, z: 0.576, r: 0.098, rear: 1.118, front: 1.2925 }
function roundStrut(g: THREE.BufferGeometry) {
  const { x: a, z: b, r, rear, front } = STRUT_GAP, m = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  const f = (x: number, y: number, z: number) => (y < 0.5 ? 1 : Math.max(Math.hypot(x - a, Math.max(0, z - b)) - r, rear - x, x - front))
  return toGeometry(cut(refine(m, (x, y, z) => y > 0.5 && Math.abs(x - a) < r + 0.03 && z < b + r + 0.03, 3), f).outside)
}
/** The finished arch liners, front and rear, without the opening for the engine mount */
export const archLiners = () => ARCHES.map(([x, y, rad], i) => linerGeo(x, y, rad + LINER_GAP, Math.PI * (i ? 0.62 : 0.44), i ? Math.PI * 1.505 : Math.PI * 1.56, panelZ, WELL[i])).map((g, i) => (i ? g : roundStrut(offRail(g))))

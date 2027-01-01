/**
 * Bonnet hinge. Metres, car axes, bonnet shut. The half on the bonnet: a strip under the frame with two bolts, a bend that dips under the seal and passes its end to the pin.
 * The half on the body: a foot plate on the shelf behind the strut tower, two bolts from above, its outer edge turned up to the pin.
 * DRAWING: Honda's "Hood Adjustment" for both shapes. PHOTO: r54 and a right-hand-drive car with the scuttle panel off; cameras tied to the frame chart's damper centres.
 * Pin to 20 mm, front body bolt to 15 mm. EST: rear body bolt, thickness, widths, how the bend runs.
 */
import * as THREE from 'three'
import { topY } from '../../geo/body'
import { merge, plate, shape, type P2 } from './geom'
import { AXIS } from './hinges'

/** Middle and width of the strip across the car, and the inner face of the wing's wall the body half stands on. */
export const ARM_Z = 0.622, WIDE = 0.022, HINGE_WALL = 0.6365
/** Bolts on the bonnet (x) and on the body. */
export const ARM_BOLTS = [1.262, 1.319], HINGE_BOLTS: [number, number, number][] = [[1.193, 0.903, 0.628], [1.145, 0.9136, 0.6]]
/** Top of the shelf the foot plate stands on: it rises a little towards the back. */
export const SLOPE = 0.22, shelfY = (x: number) => 0.9004 - SLOPE * (x - 1.193)
/** Underside of the bonnet's frame, which the strip lies on. */
export const seat = (x: number) => topY(x, ARM_Z) - 0.0262
const T = 0.0032
/** M6 flange bolt head, standing on y = 0. */
export const hexBolt = () => merge([new THREE.CylinderGeometry(0.0072, 0.0072, 0.0014, 24).translate(0, 0.0007, 0), new THREE.CylinderGeometry(0.0055, 0.0058, 0.005, 6).translate(0, 0.0038, 0)])
export const flipZ = (g: THREE.BufferGeometry) => { const q = (g.index ? g.toNonIndexed() : g.clone()).scale(1, 1, -1); for (const a of Object.values(q.attributes) as THREE.BufferAttribute[]) for (let i = 0; i < a.count; i += 3) for (let k = 0; k < a.itemSize; k++) { const v = a.getComponent(i + 1, k); a.setComponent(i + 1, k, a.getComponent(i + 2, k)); a.setComponent(i + 2, k, v) } return q }
export function bonnetArm() {
  const [px, py] = AXIS.bonnet, flat = [1.342, 1.32, 1.3, 1.28, 1.262, 1.248].map((x): P2 => [x, seat(x) - T / 2])
  const mid = new THREE.CatmullRomCurve3([...flat, [1.238, 0.9315], [1.222, 0.922], [1.2, 0.9172], [1.178, 0.9168], [1.163, 0.9165], [1.1455, 0.9185], [1.1315, 0.928], [1.1265, 0.945], [1.1325, 0.9645], [px, py]].map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getSpacedPoints(90)
  const side = (k: number): P2[] => mid.map((p, i) => { const t = mid[Math.min(90, i + 1)].clone().sub(mid[Math.max(0, i - 1)]).normalize(); return [p.x - t.y * k, p.y + t.x * k] })
  const strip = plate(shape([...side(T / 2), ...side(-T / 2).reverse()]), WIDE, 0.0007).translate(0, 0, ARM_Z - WIDE / 2), eye = new THREE.CylinderGeometry(0.0082, 0.0082, WIDE, 28).rotateX(Math.PI / 2).translate(px, py, ARM_Z)
  const bolts = ARM_BOLTS.map(x => { const s = (seat(x + 0.005) - seat(x - 0.005)) / 0.01; return hexBolt().rotateX(Math.PI).rotateZ(Math.atan(s)).translate(x, seat(x) - T, ARM_Z) }), arm = merge([strip, eye]), b = merge(bolts)
  return { arm: merge([arm, flipZ(arm)]), bolts: merge([b, flipZ(b)]) }
}

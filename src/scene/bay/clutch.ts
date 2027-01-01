import * as THREE from 'three'
import { bevelled, cyl, merge, rbox, tube } from '../chassis/geo'
import { BAY, type V3 } from './layout'

/**
 * Clutch hydraulics. MANUAL (clutch hydraulic pages; drawn for left-hand drive and marked "RHD similar") gives the order of the parts:
 * reservoir on a bracket from the cowl, hose, master cylinder on the bulkhead beside the servo (its two studs go through the bulkhead, the nuts are on the pedal side: SAA2E01E34116317031KBAD02), steel pipe that loops up and
 * follows the bulkhead, clip and bracket, flexible hose, steel pipe, slave cylinder. Honda's 2008 UK parts drawing (B-23-21) ends the hose in an eye on
 * the hydraulic damper, which gearbox/extras.ts draws; the last pipe starts at the damper's port.
 * The right-hand-drive route across the car is EST, found through the free space between the modelled parts.
 */
export const MASTER: V3 = [1.122, 0.7265, 0.232]
/** Nut on a stud along x: flange, hexagon for 8 mm thread, and the stud, `root` long behind that face. `s` 1 forwards, -1 backwards; `at` is the middle of the face it sits on */
export const studNut = (at: V3, s: 1 | -1, root = 0.007) => merge([cyl(0.0086, 0.0016, 24).translate(0, 0.0008, 0), cyl(0.0074, 0.0062, 6).translate(0, 0.0046, 0), cyl(0.0039, 0.011 + root, 16).translate(0, (0.011 - root) / 2, 0)]).rotateZ(-s * Math.PI / 2).translate(...at)
/** Faces under the clutch master cylinder's two nuts, on the pedal bracket's plate. MANUAL: one on each side of the push rod, on the pedal side. EST: how far apart */
export const CLUTCH_NUTS: V3[] = [-1, 1].map(s => [1.103, MASTER[1], MASTER[2] + s * 0.0235])
/** Faces under the brake master cylinder's two nuts, on the ears of its flange. MANUAL (SAA2EM0D14300014781KDAD02): on the servo's two studs, one on each side. EST: how far apart, and level */
export const BRAKE_NUTS: V3[] = [-1, 1].map(s => [BAY.servo[0] + 0.059, BAY.servo[1], BAY.servo[2] + s * 0.0365])
/** The brake cylinder's flange: round in the middle, with a rounded ear on each side for its stud. DRAWING; sizes EST */
export const brakeFlange = () => { const e = Math.abs(BRAKE_NUTS[1][2] - BAY.servo[2]), arc = (c: number, r: number, from: number, to: number) => Array.from({ length: 9 }, (_, i): [number, number] => { const t = from + ((to - from) * i) / 8; return [c + r * Math.cos(t), r * Math.sin(t)] })
  return bevelled([...arc(e, 0.0105, -1.25, 1.25), ...arc(0, 0.0255, 1.25, Math.PI - 1.25), ...arc(-e, 0.0105, Math.PI - 1.25, Math.PI + 1.25), ...arc(0, 0.0255, Math.PI + 1.25, 2 * Math.PI - 1.25)], 0.008, 0.001).translate(0, 0, -0.004).rotateY(Math.PI / 2).translate(BAY.servo[0] + 0.055, BAY.servo[1], BAY.servo[2]) }
/** Slave cylinder's pipe union, measured from gearbox/details.ts slaveCylinder(). */
export const SLAVE_PORT: V3 = [1.545, 0.523, 0]
const dir = (a: V3, b: V3) => new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
/** Part built along +y, moved to `at` and turned to point along `d`. */
const along = (g: THREE.BufferGeometry, at: V3, d: THREE.Vector3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)).translate(...at)

export function clutch(pipe: V3[], hose: V3[], last: V3[]) {
  const [mx, my, mz] = MASTER, [cx, cy, cz] = BAY.clutchRes, X = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2), e = pipe.length - 1
  const P = (q: V3[]) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(p => new THREE.Vector3(...p)), false, 'centripetal'), 40 * q.length, 0.0026, 8)
  const nut = (at: V3, d: THREE.Vector3) => along(cyl(0.0055, 0.013, 6), at, d)
  return {
    clutchBody: merge([X(cyl(0.0135, 0.082, 28)).translate(mx + 0.045, my, mz), X(cyl(0.0155, 0.012, 28)).translate(mx + 0.012, my, mz), rbox(0.006, 0.026, 0.062, 0.0025).translate(mx + 0.005, my, mz), cyl(0.0075, 0.014, 20).translate(mx + 0.062, my + 0.0175, mz), X(cyl(0.0085, 0.014, 6)).translate(mx + 0.092, my, mz)]),
    clutchSteel: merge([
      nut(pipe[0], dir(pipe[0], pipe[1])), nut(pipe[e], dir(pipe[e], pipe[e - 1])), nut(last[0], dir(last[0], last[1])), nut(last[last.length - 1], dir(last[last.length - 1], last[last.length - 2])),
    ]),
    clutchPipe: merge([P(pipe), P(last)]),
    clutchHose: merge([tube(hose, 0.0058, 50, 12), tube([[cx, cy - 0.034, cz], [cx, cy - 0.06, cz], [cx - 0.012, cy - 0.095, cz], [mx + 0.064, my + 0.045, mz], [mx + 0.062, my + 0.018, mz]], 0.0055, 30, 12)]),
    // reservoir band and its bracket back to the cowl, then the plate with a spring clip where the steel pipe meets the flexible hose
    clutchBrackets: merge([
      cyl(0.0222, 0.014, 32).translate(cx, cy + 0.002, cz), rbox(cx - 0.018 - BAY.bulkhead, 0.013, 0.003, 0.001).translate((cx - 0.018 + BAY.bulkhead) / 2, cy + 0.002, cz), rbox(0.003, 0.03, 0.028, 0.001).translate(BAY.bulkhead + 0.0245, cy + 0.002, cz),
      along(merge([rbox(0.026, 0.003, 0.03, 0.001), rbox(0.019, 0.0025, 0.013, 0.0008).translate(0, 0.0035, 0)]), hose[0], dir(hose[0], hose[1])),
    ]),
    clutchClips: merge([0.3, 0.7].map(t => { const c = new THREE.CatmullRomCurve3(pipe.map(p => new THREE.Vector3(...p)), false, 'centripetal'), p = c.getPointAt(t); return along(rbox(0.012, 0.011, 0.012, 0.003), [p.x, p.y, p.z], c.getTangentAt(t)) })),
  }
}

/**
 * Front wiper motor, tube frame and linkage under the scuttle panel. Metres, car axes.
 * PHOTO: right-hand-drive 1.3 i-DSI with the panel off: motor lying across the car at the driver's end behind the tube, a cast pivot at each end, bush and bolt beyond the inner one.
 * DRAWING: Honda workshop manual, wiper motor pages ("RHD type is similar"), for the crank and the two rods.
 * The pivots are the ones the arms already turn on. Tube and motor sizes are EST, scaled from the distance between the pivots (0.48 m).
 */
import * as THREE from 'three'
import { normalAt, topY, warp } from '../../geo/body'
import { COWL } from '../body/marks'
import { rbox, bolt, done, plan, rect, round, type V3 } from './shapes'
import { bar, cyl, lathe, tube } from '../../geo/mech'
type G = THREE.BufferGeometry
const V = (a: readonly number[]) => new THREE.Vector3(a[0], a[1], a[2])
/** Pivot on the skin, its axis, and the point on the axis where the lever sits. */
const find = () => COWL.pivots.map(([plan, z], i) => {
  let x: number = plan; for (let k = 0; k < 20; k++) x += plan - warp(x, 0, z)[0]
  const at = new THREE.Vector3(x, topY(x, z), z), n = V(normalAt(at.x, at.y, at.z)).normalize(), base = at.clone().addScaledVector(n, i ? -0.035 : -0.0275)
  return { at, n, base }
})
let known: ReturnType<typeof find> | undefined
/** Worked out at first use: it needs the whole roof line, which takes a phone about a second. */
export const pivots = () => known ??= find()
/** Driver's foot of the frame. PHOTO (right-hand-drive car, panel off, camera solved): ahead of the pivot and 5 cm below it, on the shelf behind the strut tower; good to 15 mm. */
export const FOOT: V3 = [1.183, 0.9095, 0.578]
export const LEVER = 0.04, CRANK = { at: [1.156, 0.982, 0.402] as V3, r: 0.03 }
const up = new THREE.Vector3(0, 1, 0)
const onAxis = (g: G, at: THREE.Vector3, n: THREE.Vector3) => g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, n)).translate(at.x, at.y, at.z)
/** Lever tip for an angle about the pivot's axis; 0 points to the back of the car. */
export function tip({ n, at: base }: { n: THREE.Vector3; at: THREE.Vector3 }, a: number, out = new THREE.Vector3()) {
  out.set(-1, 0, 0).addScaledVector(n, n.x).normalize().applyAxisAngle(n, a); return out.multiplyScalar(LEVER).add(base)
}

export function buildWiperDrive() {
  const frame: G[] = [], motor: G[] = [], gear: G[] = [], rub: G[] = [], [D, P] = pivots(), mz = 0.402
  // tube with flattened ends, let into the two castings
  const pt = (o: THREE.Vector3, x: number, y: number, z: number): V3 => [o.x + x, o.y + y, o.z + z]
  frame.push(tube([pt(D.base, 0.011, -0.001, -0.014), [1.198, 0.9675, 0.53], [1.223, 0.971, 0.465], [1.2405, 0.9735, 0.41], [1.251, 0.9765, 0.3], [1.256, 0.978, 0.2], pt(P.base, 0.006, -0.001, 0.024)], 0.0092, 56, 14))
  for (const [q, i] of [[D, 0], [P, 1]] as const) {
    frame.push(onAxis(lathe([[0.0062, -0.0105], [0.0135, -0.0105], [0.0145, -0.008], [0.0125, 0.004], [0.0105, 0.012], [0.0105, 0.0165], [0.0062, 0.0165]], 'y', [0, 0, 0], 24).translate(0, 0.0085, 0), q.base, q.n), onAxis(cyl(0.0052, 0.05, 'y', [0, 0.018, 0], 0.0052, 18), q.base, q.n))
    // ribbed arm to the tube and the ear with its rubber bush beyond the pivot
    const s = i ? -1 : 1, ear = i ? V([q.base.x - 0.012, q.base.y - 0.003, q.base.z - 0.043]) : V(FOOT)
    for (const h of [-0.0065, 0.0065]) frame.push(bar(pt(q.base, 0.008 + h, 0.002, -s * 0.006), pt(q.base, (i ? 0.007 : 0.017) + h, 0, -s * 0.034), 0.0055, 0.0038, 14))
    frame.push(bar(pt(q.base, i ? -0.002 : 0.006, i ? 0 : -0.004, i ? -0.008 : 0), i ? [ear.x, ear.y, ear.z + 0.008] : [ear.x - 0.004, ear.y + 0.004, ear.z + 0.003], 0.0075, 0.0055, 14), cyl(0.0125, 0.008, 'y', [ear.x, ear.y, ear.z], 0.0125, 28))
    rub.push(cyl(0.0098, 0.0125, 'y', [ear.x, ear.y, ear.z], 0.0098, 24), onAxis(cyl(0.0175, 0.0035, 'y', [0, i ? 0.026 : 0.0195, 0], 0.0165, 30), q.base, q.n)); motor.push(...bolt([ear.x, ear.y + 0.0062, ear.z], [0, 1, 0], 0.0045, 0.004, 1.5))
  }
  // mounting plate from the gear case to the tube
  gear.push(plan(round([[1.168, mz - 0.024], [1.2425, mz - 0.018], [1.239, mz + 0.022], [1.168, mz + 0.03]], 0.006), 0.9615, 0.9645, 0.0005))
  for (const z of [mz - 0.006, mz + 0.02]) motor.push(...bolt([1.226, 0.9645, z], [0, 1, 0], 0.0045, 0.004, 1.4))
  // gear case: round over the wheel, square over the worm, with a ribbed lid below
  gear.push(cyl(0.0265, 0.033, 'y', [1.156, 0.9465, mz], 0.0265, 40), plan(round(rect(1.1285, mz - 0.037, 1.18, mz + 0.012), 0.006), 0.931, 0.963, 0.002), cyl(0.0105, 0.016, 'y', [1.156, 0.971, mz], 0.008, 24))
  for (const [x, z] of [[1.133, mz + 0.021], [1.179, mz + 0.021], [1.134, mz - 0.031], [1.176, mz - 0.031]]) gear.push(cyl(0.0048, 0.034, 'y', [x, 0.946, z], 0.0048, 14))
  // motor can with its rounded end and terminal cap
  const can = lathe([[0, 0], [0.008, 0], [0.0085, 0.0035], [0.0195, 0.005], [0.024, 0.009], [0.0255, 0.015], [0.0255, 0.086], [0.0275, 0.0865], [0.0275, 0.0915], [0, 0.0915]], 'z', [1.1535, 0.9478, mz - 0.128], 32)
  motor.push(...[]); const body = done([can])
  rub.push(rbox(0.026, 0.015, 0.022, 0.0025, [1.152, 0.938, mz + 0.04]), tube([[1.152, 0.938, mz + 0.05], [1.153, 0.941, mz + 0.075], [1.158, 0.95, mz + 0.105], [1.162, 0.9555, mz + 0.14]], 0.0045, 30, 10))
  const eye = (x: number) => [cyl(0.0085, 0.0062, 'y', [x, 0, 0], 0.0085, 24), cyl(0.0045, 0.0092, 'y', [x, 0, 0], 0.0035, 16)]
  return {
    frame: done(frame), can: body, gear: done(gear), screws: done(motor), rubber: done(rub),
    /** lever and crank lie along +x from their own axis; a rod is one metre long along +x and is drawn at its true length */
    lever: done([rbox(LEVER + 0.012, 0.0035, 0.013, 0.0015, [LEVER / 2, 0, 0]), cyl(0.0095, 0.006, 'y', [0, 0.001, 0], 0.0095, 24)]),
    crank: done([rbox(CRANK.r + 0.012, 0.0035, 0.014, 0.0015, [CRANK.r / 2, 0, 0]), ...bolt([0, 0.0016, 0], [0, 1, 0], 0.005, 0.0045, 1.3)]),
    rod: done([cyl(0.0036, 1, 'x', [0.5, 0, 0], 0.0036, 14)]), eye: done(eye(0)),
  }
}

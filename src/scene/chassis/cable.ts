/**
 * Rear end of each handbrake cable, right side (z > 0), in axes from the trailing arm's pivot. The sheath is held by a
 * clip under the floor, bends freely to a clip under the arm, then rides on the arm to its end beside the caliper; only the bare inner
 * cable goes on to the lever. The route is ESTIMATED: it is the one lane that clears the beam, spring, damper and brake pipe.
 */
import * as THREE from 'three'
import { CAR } from '../../data/spec'
import { tube, type V3 } from './geo'
import { PIVOT, RW, type RearPose } from './corner/kin'

export const SHEATH = 0.005
/** Clip under the floor, and clip under the arm. The floor clip was found by search: it is nearly in line with the pivot, so the free length hardly squashes and its bend stays wide. */
export const BODY_CLIP: V3 = [0.095, 0.0234, -0.17], ARM_CLIP: V3 = [-0.135, -0.05, -0.024]
/** Free length of sheath between them. PHOTO (NHTSA test 5664, photos 28 and 30): it hangs below the front edge of the axle's plate, crossing it about 0.51 m from the car's middle. EST: the length, by search: shorter, and it cannot dip under that edge. */
export const FLEX_L = 0.335
/** Sheath on the arm, from its clip to its end; the last point is where the inner cable comes out */
export const ON_ARM: V3[] = [ARM_CLIP, [-0.165, -0.034, -0.017], [-0.2, -0.01, -0.0085], [-0.24, 0.018, -0.0055], [-0.285, 0.037, -0.004], [-0.335, 0.0415, 0.006]] // it stops short of the caliper: LISTING (ABS K17262, K17263), the inner cable is 191 mm longer than its sheath
const dir = (a: V3, b: V3) => new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
/** Direction of the sheath leaving each clip, into the free length. The fixed run in Pipes.tsx ends in the same direction. */
const OUT_BODY = new THREE.Vector3(0, -0.342, 0.94).normalize(), OUT_ARM = dir(ON_ARM[1], ARM_CLIP)
/** Where the sheath ends, in the rear wheel's axes, for the inner cable that corner/Corners.tsx draws to the lever */
export const SHEATH_END: V3 = (() => { const e = ON_ARM[ON_ARM.length - 1]; return new THREE.Vector3(e[0] - (CAR.rearX - PIVOT[0]), e[1] - (RW[1] - PIVOT[1]), e[2] - (CAR.trackR / 2 - PIVOT[2])).applyAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 180).toArray() as V3 })() // the hub has 1 degree of negative camber

export const armSheath = () => tube(ON_ARM, SHEATH, 60, 8)
/** The free length's two ends and directions in body axes, for the arm's present angle; `rel` is the arm's turn against the body. */
export class CableEnds {
  a = new THREE.Vector3(...BODY_CLIP).add(new THREE.Vector3(...PIVOT)); da = OUT_BODY.clone(); z = new THREE.Vector3(); dz = new THREE.Vector3(); rel = new THREE.Quaternion()
  set(p: RearPose) {
    this.rel.copy(p.body).invert().multiply(p.quat)
    this.z.set(...ARM_CLIP).applyQuaternion(this.rel); this.z.x += PIVOT[0]; this.z.y += PIVOT[1]; this.z.z += PIVOT[2]
    this.dz.copy(OUT_ARM).applyQuaternion(this.rel); return this
  }
}

import * as THREE from 'three'
import { cyl, FLOOR, merge, rbox, type V3 } from '../../chassis/geo'
import { PINION } from '../../chassis/rack/layout'
import { JOINT_LOW, SHAFT_TOP } from './rods'

/**
 * Plastic cover over the lower steering joint, 53320-SAA-E50. DRAWING (manual SAA2EK0F18100057111KCAD14 and the US catalogue, both left-hand drive, which take
 * another part): a tube that rises from a flared skirt on the toe board, a domed top with a round hole for the shaft and a slit beside it, and an ear on one side.
 * EST: the whole shape and its size. Scaled from those sketches the skirt is 90 to 95 mm across; the top would be 70 to 90 mm, ours is 55 mm to clear the clutch pad.
 * One clip: the 2008 UK parts list has one in this view (90676-SB2-003) without saying what it holds; the manual draws two. The ear is on the brake side, mirrored from the drawing.
 */
const V = THREE.Vector3, PI = Math.PI
/** Soft lip inside the hole, 0.7 mm off the 19 mm shaft, so that the steel joint does not show through the gap. The drawing shows no lip. EST */
const LIP_R = 0.0102
/** Width of the slit; the drawing shows one, without a size. EST */
const SLIT = 0.001
export const COVER_R = 0.0275, SKIRT_R = 0.047 // covers the boot's lip (0.0455) and the corners of the carpet's opening (0.0444)
/** The skirt's upper edge is cut straight this far above the shaft, clear of the panel under the dash; it still covers the boot's lip. EST */
const TOP = 0.0457
/** Where the shaft crosses the steel of the toe board, and the board's direction out into the cabin */
export const crossing = () => {
  const a = new V(FLOOR[1][0], FLOOR[1][1], 0), u = new V(FLOOR[2][0], FLOOR[2][1], 0).sub(a).normalize(), out = new V(u.y, -u.x, 0), J = new V(...JOINT_LOW), P = new V(...PINION), dir = J.clone().sub(P).normalize()
  return { at: P.clone().addScaledVector(dir, a.clone().sub(P).dot(out) / dir.dot(out)), out: out.x > 0 ? out.negate() : out, dir, J, along: u }
}
export function jointCover() {
  const { at, out, dir, J, along } = crossing(), up = new V(...SHAFT_TOP).sub(J).normalize(), L = J.distanceTo(at), rise = dir.dot(out), pos: number[] = [], idx: number[] = [], N = 64
  // rings from the skirt to the hole: centre, facing, radius. The skirt lies on the carpet, 6.9 mm from the steel square to the slope, and over the boot's lip
  const mid = dir.clone().add(up).normalize(), on = (h: number) => at.clone().addScaledVector(dir, h / rise), leg = (t: number) => at.clone().addScaledVector(dir, L * t), arm = (d: number) => J.clone().addScaledVector(up, d)
  const rings: [THREE.Vector3, THREE.Vector3, number][] = [[on(0.0069), out, SKIRT_R], [on(0.0095), out, SKIRT_R - 0.0004], [on(0.0125), out, SKIRT_R - 0.002], [on(0.0165), out, SKIRT_R - 0.005], [on(0.0205), out.clone().lerp(dir, 0.25).normalize(), 0.0385], [leg(0.7), out.clone().lerp(dir, 0.55).normalize(), 0.0325],
    [leg(0.85), dir, COVER_R], [J.clone(), mid, COVER_R], [arm(0.02), up, COVER_R], [arm(0.029), up, COVER_R], [arm(0.036), up, 0.0245], [arm(0.0395), up, 0.0185], [arm(0.0405), up, 0.0125], [arm(0.039), up, 0.012], [arm(0.0375), up, LIP_R]]
  const slit = N / 2, last = rings.length - 2 // runs from the hole down the side that faces the driver; the lip behind it is whole
  rings.forEach(([c, n, r], j) => {
    const b = new V(0, 0, 1).addScaledVector(n, -n.z).normalize(), a = new V().crossVectors(b, n)
    for (let i = 0; i <= N; i++) { const edge = j > 8 && j <= last ? (i === slit ? -1 : i === slit + 1 ? 1 : 0) : 0, w = edge ? ((slit + 0.5) / N) * 2 * PI + (edge * SLIT) / 2 / r : (i / N) * 2 * PI, p = c.clone().addScaledVector(a, Math.cos(w) * r).addScaledVector(b, Math.sin(w) * r), high = p.clone().sub(at).dot(along) + TOP; if (j < 4 && high < 0) p.addScaledVector(along, -high); pos.push(p.x, p.y, p.z) }
  })
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < N; i++) { if (j > 8 && j < last && i === slit) continue; const k = j * (N + 1) + i; idx.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2) }
  const body = new THREE.BufferGeometry(); body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); body.setIndex(idx); body.computeVertexNormals(); body.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2))
  // ear flat on the carpet with its push clip; it starts at the skirt's edge so that it stays clear of the boot's lip
  const turnTo = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), out), put = (g: THREE.BufferGeometry, d: number, z: number, h: number) => { const p = on(h).addScaledVector(along, d); return g.applyQuaternion(turnTo).translate(p.x, p.y, p.z + z) }
  const spots: V3[] = [[0, SKIRT_R + 0.0095, 0]]
  return {
    cover: merge([body, ...spots.map(([d, z]) => put(rbox(0.024, 0.0026, 0.022, 0.001), d, z, 0.0083))]),
    clips: merge(spots.flatMap(([d, z]) => [put(cyl(0.0085, 0.0022, 24), d, z, 0.0107), put(cyl(0.0055, 0.0035, 20), d, z, 0.0126), ...[0, PI / 2].map(q => put(rbox(0.007, 0.0012, 0.0016, 0.0004).rotateY(q), d, z, 0.0144))])),
  }
}

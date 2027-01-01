import * as THREE from 'three'
import type { Slice } from '../../store'

/** Everything on the far side of this plane is left out of the picture. It lies far away while nothing is cut, so that a material that still holds it draws whole. */
export const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 1e6)
export const rest = () => { plane.normal.set(0, 1, 0); plane.constant = 1e6 }
/** Whether this point, in the world, has been cut away: a click or the zoom goes past it. */
export const cutAway = (p: THREE.Vector3) => plane.constant < 1e5 && plane.distanceToPoint(p) < -1e-4
const AXIS = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) }
/** Puts the plane where the slice is, with the car standing at `car`. */
export function lay(s: Slice, car: THREE.Matrix4) { plane.normal.copy(AXIS[s.axis]).multiplyScalar(s.side); plane.constant = -s.side * s.at; plane.applyMatrix4(car) }

const known = new WeakMap<THREE.BufferGeometry, boolean>(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), mid = new THREE.Vector3()
/** Whether a shape is solid all round, so that its cut face can be filled in. A bent sheet, such as a door skin, is not: filled, all of its back would show.
    For a closed surface the areas of its faces, as vectors, add up to nothing, and those areas times their places add up to the volume, the same along all
    three axes. That holds for hardly any open shape, and needs no search for edges. */
export function closed(g: THREE.BufferGeometry): boolean {
  const was = known.get(g); if (was !== undefined) return was
  const p = g.attributes.position, ix = g.index, count = ix ? ix.count : p?.count ?? 0; if (!count) return false
  if (!g.boundingBox) g.computeBoundingBox(); g.boundingBox!.getCenter(mid)
  const s = [0, 0, 0], t = [0, 0, 0, 0, 0, 0, 0, 0, 0]; let area = 0
  for (let i = 0; i < count; i += 3) {
    a.fromBufferAttribute(p, ix ? ix.getX(i) : i).sub(mid); b.fromBufferAttribute(p, ix ? ix.getX(i + 1) : i + 1).sub(mid); c.fromBufferAttribute(p, ix ? ix.getX(i + 2) : i + 2).sub(mid)
    const x = (a.x + b.x + c.x) / 3, y = (a.y + b.y + c.y) / 3, z = (a.z + b.z + c.z) / 3
    n.crossVectors(b.sub(a), c.sub(a)); area += n.length(); const q = [n.x, n.y, n.z], m = [x, y, z]
    for (let j = 0; j < 3; j++) { s[j] += q[j]; for (let k = 0; k < 3; k++) t[j * 3 + k] += q[j] * m[k] }
  }
  const v = (t[0] + t[4] + t[8]) / 3, size = g.boundingBox!.max.distanceTo(g.boundingBox!.min), slack = Math.max(v * 0.03, area * size * 2e-5)
  const ok = v > 0 && Math.hypot(...s) < area * 2e-3 && t.every((x, i) => Math.abs(x - (i % 4 ? 0 : v)) < slack)
  known.set(g, ok); return ok
}

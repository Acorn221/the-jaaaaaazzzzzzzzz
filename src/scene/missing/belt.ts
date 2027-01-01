/**
 * Height adjuster of a front belt on the centre pillar: slotted guide, release button and the ring the belt runs through. Metres.
 * UK list: 81460-S4K-A02 adjuster, 81461-S4K-A02 its cover. DRAWING: US catalogue, front seat belts: a tall flat plate with a slider on it, a boot-shaped cover over the slider, and a rounded ring held by one bolt.
 * EST: all sizes; the position is the belt's upper end in interior/Shell.tsx.
 */
import * as THREE from 'three'
import { cyl } from '../chassis/geo'
import { disc, done, grow, rect, round, side, type V2, type V3 } from './shapes'
import { tube } from '../../geo/mech'
type G = THREE.BufferGeometry
/** `foot` and `head`: two points on the trim's face, the adjuster runs from one to the other; `hang`: where the belt leaves the ring. All on the car's right. */
export function buildBelt(foot: V3, head: V3, hang: V3): Record<'plate' | 'slot' | 'ring' | 'bolt', G> {
  const a = new THREE.Vector3(...foot), b = new THREE.Vector3(...head), up = b.clone().sub(a), L = up.length(); up.normalize()
  const fwd = new THREE.Vector3(1, 0, 0).addScaledVector(up, -up.x).normalize(), m = new THREE.Matrix4().makeBasis(fwd, up, new THREE.Vector3().crossVectors(fwd, up)).setPosition(a.clone().add(b).multiplyScalar(0.5))
  // from here on: x forward, y up the pillar from the middle, -z towards the seat
  const h = new THREE.Vector3(...hang).applyMatrix4(m.clone().invert()), hx = h.x, hy = h.y, w = 0.019, H = L / 2
  const frame = round(rect(-w, -H, w, H), 0.012, 10), slit = round(rect(-0.0065, -H + 0.018, 0.0065, H - 0.018), 0.0062, 8)
  // button over the slider: narrow neck above, wide pad below, as in the drawing
  const pad: V2[] = round([[-0.0135, hy + 0.03], [0.0135, hy + 0.03], [0.0155, hy + 0.058], [0.0125, hy + 0.082], [-0.0125, hy + 0.082], [-0.0155, hy + 0.058]], 0.006, 8)
  // the ring lies on its own bolt and hangs over the belt: rounded triangle with a slot along its foot
  const z = h.z, tri = round([[hx - 0.0345, hy - 0.012], [hx + 0.0345, hy - 0.012], [hx + 0.0335, hy + 0.012], [hx + 0.0155, hy + 0.036], [hx - 0.0155, hy + 0.036], [hx - 0.0335, hy + 0.012]], 0.01, 8), eye = round(rect(hx - 0.0265, hy - 0.0045, hx + 0.0265, hy + 0.0035), 0.0035, 6)
  const roll = tube(Array.from({ length: 13 }, (_, i): V3 => [hx - 0.027 + (0.054 * i) / 12, hy - 0.0065, z]), 0.0048, 24, 14)
  const cap = disc(hx, hy + 0.0215, 0.0115, 40), place = (g: G) => g.applyMatrix4(m)
  return {
    plate: place(done([side(frame, -0.0035, 0.004, 0.0014, [slit]), side(pad, -0.0135, -0.003, 0.0028), side(grow(pad, -0.0055), -0.015, -0.0125, 0.0008)])),
    slot: place(done([side(slit, -0.0002, 0.001, 0.0001)])),
    ring: place(done([side(tri, z - 0.0025, z + 0.0025, 0.0018, [eye]), roll, side(cap, z - 0.0075, z - 0.002, 0.0018)])),
    bolt: place(done([cyl(0.0065, Math.max(0.004, -z), 20).rotateX(Math.PI / 2).translate(hx, hy + 0.0215, z / 2)])),
  }
}

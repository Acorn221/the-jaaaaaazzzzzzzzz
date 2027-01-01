import type { Area, Box, Place } from '../../ui/find/places'
import { turned } from './flight'
import { rig, type Pose } from './rig'

const FROM: Record<Area, [number, number, number]> = {
  bay: [0.8, 0.9, 0.3], engine: [0.9, 0.6, 0.4], gearbox: [0.6, 0.6, 1], corner: [0.4, 0.2, 1], under: [0.2, -1, 0.3], cabin: [-1, 0.35, 0.1], doors: [-0.8, 0.3, 0.6], boot: [-1, 0.6, 0.1], outside: [0.7, 0.3, 0.9], steel: [0.6, 0.35, 1],
}
/** Where to stand to see a box, with enough round it to tell where on the car it is. With `eye`, the present stand in car axes, the direction of view stays as it is as far as the part can still be seen from there. For a `plain` part nothing in the way is faded, so it is seen from its own direction exactly. */
export function poseFor(b: Box, place: Place, eye?: readonly [number, number, number]): Pose {
  const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2] as [number, number, number], f = place.from ?? FROM[place.area], n = Math.hypot(...f)
  const best = [f[0] / n, f[1] / n, (c[2] < -0.15 ? -f[2] : f[2]) / n] as const, d = eye ? turned([eye[0] - c[0], eye[1] - c[1], eye[2] - c[2]], best, place.plain ? 0 : 35) : best, fov = place.area === 'cabin' ? 50 : 34, t = Math.tan((fov * Math.PI) / 360)
  const r = Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2, room = r * 1.08 + (place.area === 'cabin' ? 0.16 : 0.2)
  const dist = Math.max(0.35, room / (t * Math.min(rig.free.h, rig.free.w * rig.aspect)))
  return { at: [c[0] + d[0] * dist, c[1] + d[1] * dist, c[2] + d[2] * dist], look: c, fov }
}

import * as THREE from 'three'
import { merge, rbox, rest, type V3 } from './geo'
import { FEED_START, VAPOUR_START } from './pumpTop'
import { tankTop } from './tank'

/**
 * Fuel and rear brake pipes over the tank: up over its front edge towards the car's left corner, the fuel lines round to two clips and in to the pump, the brake pipes outside them and in behind the tank.
 * DRAWING (SAA2E07A20326428001MAAD02 and SAA2E00D14300014751MAAD01, left-hand drive, read to about 30 mm; the first clip sits 25 mm further forward here, where there is more room) and PHOTO v5664_28 for the slant at the front edge.
 * EST: that a right-hand drive car has the same route, that the brake pipes pass over the tank's left side and not beside it, and every height.
 */
const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Middle of a pipe of radius `r`: halfway between tank and floor, close to the floor where the tank's front falls away */
const over = (x: number, z: number, r: number): V3 => {
  let lo = -1; for (let i = 0; i < 9; i++) { const a = (i * Math.PI) / 4, d = i < 8 ? r : 0; lo = Math.max(lo, tankTop(x + d * Math.cos(a), z + d * Math.sin(a))) }
  const hi = rest(x, z, r, -1), mid = (lo + r + hi) / 2, near = hi - 0.0035 - 0.003 * ease(0.345, 0.375, x), f = ease(0.305, 0.335, x)
  return [x, mid + (Math.max(mid, near) - mid) * f, z]
}
/** The feed's way, from the bundle back to the second clip; the others run outside it */
const WAY = [[0.427, -0.222], [0.405, -0.241], [0.38, -0.266], [0.35, -0.294], [0.322, -0.3155], [0.302, -0.3245], [0.28, -0.33], [0.252, -0.331], [0.22, -0.321], [0.199, -0.299], [0.193, -0.268], [0.2, -0.235]]
const beside = (d: number, i: number) => { const p = WAY[Math.max(0, i - 1)], q = WAY[Math.min(WAY.length - 1, i + 1)], x = q[0] - p[0], z = q[1] - p[1], l = Math.hypot(x, z); return [WAY[i][0] - (z / l) * d, WAY[i][1] + (x / l) * d] as const }
/** From the pump to the bundle: 0 the feed, 1 the vapour line */
export function overTank(n: number): V3[] {
  const d = n ? 0.0135 : 0, run = [10, 9, 8, 7, 6, 5, 4, 3, 2].map(i => beside(d + (n && i < 6 ? 0.0004 * (6 - i) : 0), i)), y = (l: (readonly [number, number])[]) => l.map(([x, z]) => over(x, z, 0.004))
  return n ? [...VAPOUR_START, ...y([[0.186, -0.105], [0.181, -0.14], [0.178, -0.19], [0.178, -0.235]]), ...y(run)] : [...FEED_START, ...y([[0.298, -0.075], [0.29, -0.103], [0.273, -0.133], [0.251, -0.165], [0.227, -0.198]]), ...y([beside(0, 11), ...run])]
}
/** Rear brake pipes from the bundle to behind the tank, `k` 0 or 1 */
export function brakesOver(k: number): V3[] {
  const d = 0.0275 + k * 0.009, o = k * 0.009
  return [...[2, 3, 4, 5, 6, 7].map(i => beside(d + 0.003 * ease(1, 4, 6 - i), i)), [0.205, -0.361 - o], [0.15, -0.356 - o], [0.105 - o * 0.3, -0.338 - o], [0.075 - o * 0.7, -0.305 - o * 0.7], [0.055 - o, -0.26 - o * 0.2], [0.03 - o, -0.205 - o * 0.3], [-0.01 - o * 0.6, -0.158 - o * 0.7], [-0.07, -0.131 - o], [-0.13, -0.122 - o]].map(([x, z], i, l): V3 => (i === l.length - 1 ? [x, rest(x, z, 0.0145, -1), z] : over(x, z, 0.0025)))
}
/** Clips that hold both fuel lines on the tank. Place DRAWING as above, shape EST */
export const CLIPS = () => merge([9, 6].map(i => {
  const [ax, az] = beside(0, i), [bx, bz] = beside(0.0135, i), a = over(ax, az, 0.004), b = over(bx, bz, 0.004), x = (ax + bx) / 2, z = (az + bz) / 2, y = (a[1] + b[1]) / 2, foot = tankTop(x, z) - 0.001
  return merge([rbox(0.0275, 0.0104, 0.012, 0.0015).rotateY(-Math.atan2(bz - az, bx - ax)).translate(x, y, z), new THREE.CylinderGeometry(0.004, 0.0055, y - foot, 16).translate(x, (y + foot) / 2, z)])
}))

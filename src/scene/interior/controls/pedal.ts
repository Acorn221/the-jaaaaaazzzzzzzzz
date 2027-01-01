/** Shapes the pedals share, and the whole accelerator, so that clear.test.ts can measure what is drawn. Each pedal's origin is its pivot. */
import * as THREE from 'three'
import { bevelled, cyl, merge, rbox } from '../../chassis/geo'
import { dome, mirrored, mix, type V2 } from './build'
import { padAt } from './rods'

const PI = Math.PI
export const PAD_TILT = 0.45 // EST
/** Flat pressed arm through the points, tapering, `t` thick */
export const arm = (pts: V2[], w0: number, w1: number, t: number) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], 0))).getSpacedPoints(18), l: V2[] = [], r: V2[] = []
  c.forEach((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(18, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y), nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, w = mix(w0, w1, i / 18) / 2; l.push([p.x + nx * w, p.y + ny * w]); r.push([p.x - nx * w, p.y - ny * w]) })
  return bevelled([...l, ...r.reverse()], t, 0.0012).translate(0, 0, -t / 2)
}
export const rubberPad = (w: number, h: number, ribs: number) => merge([dome(mirrored([[0, h / 2], [w * 0.36, h / 2], [w / 2, h * 0.36], [w / 2, 0], [w * 0.46, -h * 0.38], [w * 0.32, -h / 2], [0, -h / 2]]), [[0.01, 0.0035], [0.6, 0.003], [0.9, 0.001], [1, -0.002], [1, -0.011], [0.8, -0.012]], 48),
  ...Array.from({ length: ribs }, (_, i) => { const t = (i + 0.5) / ribs - 0.5; return rbox(w * (0.86 - 0.5 * t * t), 0.0034, 0.004, 0.0012).translate(0, t * h * 0.86, 0.0036) })]).rotateY(-PI / 2)
/** `top` is how far behind the pad's face the arm passes its upper edge, `end` where it stops */
export const hang = (p: V2, top: number, end: number): V2[] => [[0, 0.012], [-0.002, -0.05], [-0.006, -0.12], [p[0] + top, p[1] + 0.055], [p[0] + end, p[1] + 0.004]]

/**
 * Accelerator. PHOTO: the pad's level, from the picture named at PAD_Y, and its place across the car: z 0.463 to 0.487 in the photos, about 20 mm either way.
 * PEDAL_Z holds the low end of that. EST: the height off the floor, all shapes, and the travel, 57 mm at the pad, set so that the pressed pad stays 10 mm off the carpet on the wheel housing.
 */
export const GAS = { height: 0.12, y: 0.43, turn: 0.16, padZ: 0 }
export const GAS_FACE = padAt(GAS.height, GAS.y)
export const gasArm = () => merge([arm(hang(GAS_FACE, 0.043, 0.025), 0.02, 0.018, 0.012), cyl(0.012, 0.022).rotateX(PI / 2).translate(0, 0, -0.005)])
export const gasPad = () => rubberPad(0.04, 0.115, 7)

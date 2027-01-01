/**
 * Oil filler cap 15610-PFB-000 with its packing 15613-PC6-000, and the neck it screws into. Millimetres.
 * PHOTO (valve cover bare, "m5", camera solved on the coil collars): the cap stands 189 mm towards the chain from the engine's middle, good to 3 mm. Its height and its place
 * across the engine hang together in that one picture (195 mm above the deck goes with -23, 225 with 5). The tower's side shows for 40 mm or more below the cap in both photos, which
 * the cover's flat top allows only near the upper end: 225 mm, good to about 8. Width 59 mm, about 3 either way. A right-hand drive car with everything fitted
 (redriven r54) shows the same cap clear of the engine cover. DRAWING (page 84968): threaded cap, ring packing, hollow threaded neck. The thread's size is EST.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bar, box, cyl, fin, lathe, type V2, type V3 } from '../../geo/mech'
import { DK } from './dims'

type G = THREE.BufferGeometry
/** Seat of the packing on the neck, leaned engine axes */
export const CAP: V3 = [5, DK + 225, 189.5]
export const CAP_R = 29.5
/** Bore of the neck; the cap's thread is a little smaller */
export const BORE = 20.5
const thread = (r: number, y0: number, y1: number, pitch: number, d: number): G => { const n = Math.round(((y1 - y0) / pitch) * 40), pts = Array.from({ length: n + 1 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return new THREE.Vector3(r * Math.cos(a), y0 + ((y1 - y0) * i) / n, r * Math.sin(a)) }); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, d, 6) }
export const PITCH = 4
/** The cap about its own axis, seat of the packing at y = 0. */
export function oilCap() {
  const R = CAP_R, skirt: V2[] = [[19, 0], [R - 1, 0], [R, 1], [R, 6.5], [R - 0.8, 7.6], [R - 3.4, 9], [16, 11.2], [0.01, 11.8]]
  // broad wedge to grip, with a slope at each end and a groove along its middle [photo]
  const w = new THREE.Shape(); w.moveTo(-26.5, 8); w.lineTo(-22, 17.5); w.quadraticCurveTo(-21, 20, -18, 20); w.lineTo(18, 20); w.quadraticCurveTo(21, 20, 22, 17.5); w.lineTo(26.5, 8); w.closePath()
  const grip = new THREE.ExtrudeGeometry(w, { depth: 9, bevelEnabled: true, bevelSize: 1.2, bevelThickness: 2.2, bevelSegments: 3 }).translate(0, 0, -4.5)
  const marks: G[] = [ // oil can on one side, open book on the other, in raised lines [photo]
    ...([[-6, -14, 5, -14], [5, -14, 5, -19], [5, -19, -4, -19], [-4, -19, -6, -14], [5, -17.5, 11, -13.5], [-5, -16, -9, -18.5], [-1, -19, -1, -21.5], [-3, -21.5, 1, -21.5]] as number[][]), ...([[-7, 13, 7, 13], [7, 13, 7, 20], [7, 20, -7, 20], [-7, 20, -7, 13], [0, 13, 0, 20]] as number[][]),
  ].map(([a, b, c, d]) => { const h = (x: number, z: number) => 11.8 - Math.max(0, Math.hypot(x, z) - 14) * 0.2; return bar([a, h(a, b), b], [c, h(c, d), d], 0.45, 0.45, 6) })
  const cap = fin([lathe(skirt, 'y', [0, 0, 0], 72), grip, ...marks, ...Array.from({ length: 48 }, (_, i) => box(0.9, 5, 1.6, [R + 0.1, 3.7, 0]).rotateY((i / 48) * Math.PI * 2)),
    lathe([[13.5, -13], [18.2, -13], [18.8, -12], [18.8, 0.5]], 'y', [0, 0, 0], 48), lathe([[16, 0.5], [16, -13], [13.5, -13]].reverse() as V2[], 'y', [0, 0, 0], 48), thread(18.9, -11.5, -2.5, PITCH, 0.9), cyl(16.2, 1, 'y', [0, -1, 0])])
  const packing = fin([lathe([[19.4, -0.2], [25, -0.2], [25.4, 0.8], [25, 1.9], [19.4, 1.9], [19.4, -0.2]], 'y', [0, 0, 0], 56).translate(0, -0.9, 0)])
  return { cap, packing }
}
/** Radius of the round tower the cap stands in: 1.13 times the cap's [photo, both cars] */
const TOWER = 33.4
/**
 * Filler tower, cast with the valve cover. `below(x, z)`: height of the cover's outside there, or of its flange where the tower stands proud of the end face; engine axes.
 * PHOTO: straight round sides, showing for at least 40 mm under the cap at the front; its edge stands up round the cap at the back and the gearbox side and is cut down at the front. How far it stands up is EST.
 */
export function neck(below: (x: number, z: number) => number, roof: number): G[] {
  const n = 144, P: number[] = [], I: number[] = [], [X, Y, Z] = CAP, R = TOWER, w = 11
  const step = (a: number, c: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (c - a))); return k * k * (3 - 2 * k) }
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), low = below(X + R * c, Z + R * q) - Y, on = Z + R * q < 208 ? 1 : 0
    const back = Math.abs(((((a - Math.PI * 1.32) * 180) / Math.PI + 540) % 360) - 180), h = 4.5 - 13 * step(96, 112, back) // middle of the tall part: rear, towards the gearbox
    // foot with a cast fillet, side, rounded edge, inside of the edge, floor of the channel round the seat
    for (const [r, y] of [[R + 7 * on, low - 1.5], [R + 3 * on, low + 0.8], [R + 1 * on, low + 3.2], [R, low + 7], [R, h - 0.8], [R - 0.7, h], [R - 2.1, h], [R - 2.8, h - 0.8], [R - 2.8, -11], [26.6, -11], [26.6, -2.4]]) P.push(X + r * c, Y + y, Z + r * q)
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < w - 1; k++) { const o = i * w + k, m = o + w; I.push(o, o + 1, m, m, o + 1, m + 1) }
  const side = new THREE.BufferGeometry(); side.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); side.setIndex(I)
  return [toCreasedNormals(side, 0.6), ...[lathe([[26.6, -2.4], [26, -1.8], [BORE + 1.2, -1.8], [BORE, -3], [BORE, -roof]], 'y', [0, 0, 0], 72), thread(BORE + 0.2, -13, -4, PITCH, 0.8)].map(g => g.translate(...CAP))]
}

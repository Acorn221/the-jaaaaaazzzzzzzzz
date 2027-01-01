/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import * as THREE from 'three'
import type { Cut } from './common'
import { bolt, box, cyl, rbox, type V2 } from '../../../geo/mech'
import { CZ, DK, OX, PLUG } from '../dims'
import { COIL_TURN } from './sockets'
import { fin, spring, tub, turn } from './shapes'

export type Side = 1 | -1
export type G = THREE.BufferGeometry
/** Turn a piece modelled along +y from the plug's tip into place on every cylinder. Side 1 is the intake side. */
const seatOf = (k: Side, f: () => G[]) => fin(CZ.flatMap(z => f().map(g => g.rotateZ(-PLUG.tilt).rotateY(k > 0 ? 0 : Math.PI).translate(OX + k * PLUG.x, DK + PLUG.y, z + k * PLUG.z))))
export const seat = seatOf
/** Slice through the plug axes. The half towards the front of the car goes, on both rows. */
export const cutOf = (k: Side): Cut => { const n: V2 = [-Math.cos(PLUG.tilt), k * Math.sin(PLUG.tilt)]; return [[n[0], n[1], 0], -(n[0] * (OX + k * PLUG.x) + n[1] * (DK + PLUG.y)) / 1000] }

// MANUAL: NGK BKR6E-11, gap 1.0-1.1 mm, 18 N·m. That type is M14 x 1.25, 19 mm reach, 16 mm hexagon.
// DRAWING: gasket, long hexagon, plain then ribbed insulator, ball terminal
export const threads: V2[] = Array.from({ length: 13 }, (_, i): V2[] => [[6.3, 2.4 + i * 1.25], [7, 3.02 + i * 1.25]]).flat()
export function plugs(k: Side) {
  return {
    shell: seat(k, () => [tub([[6, 0], [6.3, 1.6], ...threads, [6.3, 18.6], [9.4, 19], [9.4, 23.4], [7.8, 24]], [[4.4, 0], [4.4, 1.6], [5, 24]], 'y', 20), (() => { // hexagon with the insulator's bore through it
      const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * 1.0472; s[i ? 'lineTo' : 'moveTo'](9.24 * Math.cos(a), 9.24 * Math.sin(a)) } s.closePath(); const h = new THREE.Path(); h.absarc(0, 0, 6.2, 0, Math.PI * 2, true); s.holes.push(h)
      return new THREE.ExtrudeGeometry(s, { depth: 9.6, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(0, 24, 0)
    })(), tub([[7.9, 33.6], [7, 36]], [[5.4, 33.6], [5.4, 36]], 'y', 16)]),
    insulator: seat(k, () => [tub([[2, -1.5], [2.9, 1], [4, 10], [4.9, 14], [4.9, 24], [6, 25], [6, 34], [5.2, 36.5], [5.2, 42], ...[0, 1, 2, 3, 4].flatMap((i): V2[] => [[4.5, 43 + i * 3], [5.2, 44 + i * 3], [5.2, 45 + i * 3]]), [4.4, 58], [4, 59]], [[1.3, -1.5], [1.3, 1], [1.3, 59]], 'y', 20)]),
    metal: seat(k, () => [cyl(1.25, 20, 'y', [0, 7, 0]), cyl(1.25, 38, 'y', [0, 40, 0]), turn([[2.4, 59], [2.4, 61.4], [3.2, 62.4], [3.2, 65.6], [2, 67]], 'y', 20),
      // side electrode, 1.1 mm from the centre one. Which way it points depends on where the thread starts; drawn towards the bore's middle, over the bowl
      box(1.5, 5.2, 2.7, [-5.1, -2.5, 0]), box(6.6, 1.5, 2.7, [-2.55, -4.85, 0])]),
  }
}
// DRAWING: flat block with a bolt ear opposite the connector, ribbed stem, rubber boot. Sizes EST.
// PARTS LIST: front 30520-PWA-003 and rear 30521-PWA-003 differ. PHOTO (bare 1.4 engine, camera fitted, good to 5 mm): the front bolt is 31 mm inboard of the stem and 7 below
// the collar's top; the rear one is 23 inboard, 15 towards the gearbox and 14 above its ring. That the rear connector still points away from its bolt is EST.
const RING = 167 // top of the collar, along the plug's axis
/** Bolt seat of each row in the plug's own axes: distance from the stem and height. */
export const EAR = { 1: [31, RING - 7], [-1]: [Math.hypot(23, 15), RING + 14] } as const
export function coils(k: Side) {
  const [far, low] = EAR[k], seat = (_: Side, f: () => G[]) => seatOf(k, () => f().map(g => (k < 0 ? g.rotateY(COIL_TURN) : g)))
  return {
    boot: seat(k, () => [tub([[7.6, 46], [8.4, 48], [8.4, 74], [7.4, 80], [7.4, 86]], [[5.4, 46], [5.4, 48], [5.4, 66], [3.6, 70], [3.6, 86]], 'y', 16), tub([[14.6, 151], [14.6, 156], [11.5, 160], [11.5, 166]], [[9, 151], [9, 156], [9, 160], [9, 166]], 'y', 20)]),
    case: seat(k, () => [tub([[6.8, 82], [6.8, 112], [8.6, 114], [8.6, 118], [7.2, 120], [7.2, 134], [9, 136], [9, 140], [7.8, 142], [7.8, 168]], [[4.2, 82], [4.2, 112], [4.2, 168]], 'y', 16), rbox(36, 25, 29, 3, [3, 180, 0]), box(30, 2, 23, [3, 192.6, 0]), box(10, 15, 16, [25, 178, 0]), rbox(far - 6, 7, 17, 3, [-(far + 22) / 2, low + 3.5, 0]), box(8, 18, 15, [-17.5, (low + 183) / 2, 0])]),
    bolts: seat(k, () => bolt([-far, low + 7, 0], 'y', 6)),
    contact: seat(k, () => [spring(3, 92, 26, 0.45, 8, 3).translate(0, 68, 0)]),
    primary: seat(k, () => [tub([[9.2, -9], [9.2, 9]], [[7.6, -9], [7.6, 9]], 'y', 20).rotateX(Math.PI / 2).translate(3, 180, 0)]),
    secondary: seat(k, () => [-7, -3.5, 0, 3.5, 7].map(z => tub([[7.2, -1.3], [7.2, 1.3]], [[4.6, -1.3], [4.6, 1.3]], 'y', 20).rotateX(Math.PI / 2).translate(3, 180, z))),
    iron: seat(k, () => [box(7, 7, 25, [3, 180, 0]), ...[-1, 1].map(s => box(26, 7, 2.6, [3, 180, s * 12])), box(2.6, 7, 25, [16, 180, 0])]),
  }
}

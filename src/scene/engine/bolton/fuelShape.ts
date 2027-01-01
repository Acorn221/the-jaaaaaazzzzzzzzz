/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import * as THREE from 'three'
import { DEG } from '../../../sim/kinematics'
import type { Cut } from './common'
import { bar, bolt, box, circle, cyl, ext, poly, rbox, tube, type V2, type V3 } from '../../../geo/mech'
import { ENGINE_AT } from '../../../data/layout'
import { CZ, VZ } from '../dims'
import { fin, around, hex, hose, link, lug, spring, tub, turn } from './shapes'
import { SOCKET } from './sockets'

export type G = THREE.BufferGeometry
// ---------------------------------------------------------------- injectors and rail
// Honda paper Fig. 25: six-hole injector, short and wide, sectioned drawing used for the proportions. Overall length EST 60 mm.
// DRAWING: box-section rail with two raised blocks and a pulsation damper hanging under the middle, two bolts, pipe leaving at the gearbox end.
export const TIP: V3 = [98, 262, 0], TOP: V3 = [124, 316, 0]
export const AXIS = new THREE.Vector3(TOP[0] - TIP[0], TOP[1] - TIP[1], 0).normalize(), TURN = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), AXIS)
export const place = (g: G, z: number) => g.applyQuaternion(TURN).translate(TIP[0], TIP[1], z - VZ)
export const all = (f: () => G[]) => CZ.flatMap(z => f().map(g => place(g, z)))
/** Slice through the injector axes, keeping the engine side. */
export const INJ_CUT: Cut = [[-AXIS.y, AXIS.x, 0], (AXIS.y * TIP[0] - AXIS.x * TIP[1]) / 1000]
export function injectors() {
  const R0: V3 = [TIP[0] + AXIS.x * 64, TIP[1] + AXIS.y * 64, 0]
  return {
    body: fin(all(() => [tub([[4.4, 0], [5, 1.5], [5, 9], [8.6, 11], [8.6, 30], [6.4, 33], [6.4, 53], [5.4, 54], [5.4, 60]], [[0.6, 0], [2.4, 2], [2.4, 9], [2.8, 11], [2.8, 30], [2.8, 33], [2.8, 53], [3.2, 54], [3.2, 60]], 'y', 28)])),
    boss: fin(CZ.map(z => bar([TIP[0] + AXIS.x * 34, TIP[1] + AXIS.y * 34, z - VZ], [SOCKET.injector[0].at[0] - 7, SOCKET.injector[0].at[1] - 9, z - VZ], 5.5, 7, 12))),
    seals: fin(all(() => [new THREE.TorusGeometry(6, 1.7, 10, 24).rotateX(Math.PI / 2).translate(0, 57, 0), new THREE.TorusGeometry(5.8, 1.9, 10, 24).rotateX(Math.PI / 2).translate(0, 5.5, 0)])),
    coil: fin(all(() => [tub([[7.8, 14], [7.8, 28]], [[3.6, 14], [3.6, 28]], 'y', 24)])),
    core: fin(all(() => [spring(1.9, 9, 6, 0.4).translate(0, 27, 0), turn([[2.4, 38], [2.4, 46]], 'y', 16)])),
    needle: fin([place(turn([[0.4, 1.4], [1.3, 3], [1.3, 16], [2.5, 17], [2.5, 26]], 'y', 16), 0)]),
    spray: fin([...around(6, a => { const d = new THREE.ConeGeometry(3.2, 34, 10, 1, true).translate(0, -17, 0); d.rotateZ(0.13).rotateY(a); return place(d, 0) })]),
    rail: fin([rbox(19, 17, 292, 4, [R0[0], R0[1] + 3, -VZ]), ...[-23, 23].map(z => rbox(21, 22, 38, 4, [R0[0] - 1, R0[1] + 6, z - VZ])), ...CZ.map(z => place(tub([[8.6, 53], [8.6, 62]], [[6.6, 53], [6.6, 62]], 'y', 24), z)), ...[-62, 58].map(z => ext(link(0, 0, 10, 20, 0, 7, [[20, 0, 3.4]]), -3, 3).rotateX(Math.PI / 2).translate(R0[0] + 2, R0[1] + 13, z - VZ)), cyl(6, 8, 'z', [R0[0], R0[1] + 3, 144])]),
    damper: fin([turn([[17, -11], [18.5, -9], [18.5, -4], [17, -2], [8, 0], [8, 6]], 'y', 32).translate(R0[0] + 3, R0[1] - 6, -VZ)]),
    pipe: fin([hose([[R0[0], R0[1] + 3, -150], [R0[0] - 2, R0[1] + 6, -176], [70, 340, -196], [-40, 334, -200], [-150, 320, -186]], 4.5, 14), ...bolt([R0[0] + 22, R0[1] + 16, -62 - VZ], 'y', 6), ...bolt([R0[0] + 22, R0[1] + 16, 58 - VZ], 'y', 6)]),
  }
}

// ---------------------------------------------------------------- EGR valve
// DRAWING (page SAA2E07A20323525401KBAD01, valve without ETCS): flat flange with a gasket on two bolts either side of the port (21 N·m), round can,
// clamp ring standing out all round, ribbed cone narrowing upwards, hooded cap that runs out to the six-pin connector.
// PHOTOS (two views of a bare 1.4 engine, camera fitted to the coil collars): upright axis, ring 57 mm across at y 415, cap top at y 443, socket level and 7 degrees off
// straight back. Good to about 10 mm in height, 5 sideways. The flange height (from the bolt in the photo) and the 16 ribs are EST.
export const EX = 98, EZ = 206, HOOD = 41
/** Flange seen from above, about the axis: port, front bolt, rear bolt and a third corner [PHOTO], as x, z, radius. The rear ear is slim because the chain case stands right behind it. */
export const EGR_FLANGE: V3[] = [[0, 0, 22], [33, -5.7, 11], [-29, 5, 7.9], [26.7, -25.2, 4]]
/** Straight-sided outline round a set of circles. */
function round(c: V3[]): V2[] {
  const p = c.flatMap(([x, y, r]) => Array.from({ length: 28 }, (_, i): V2 => [x + r * Math.cos(i * Math.PI / 14), y + r * Math.sin(i * Math.PI / 14)])).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (q: V2[]) => { const o: V2[] = []; for (const k of q) { while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (k[1] - o[o.length - 2][1]) <= (o[o.length - 1][1] - o[o.length - 2][1]) * (k[0] - o[o.length - 2][0])) o.pop(); o.push(k) } return o.slice(0, -1) }
  return [...half(p), ...half([...p].reverse())]
}
export function egr() {
  const sy = SOCKET.egr.at[1], d = SOCKET.egr.dir, turnTo = Math.atan2(-d[2], d[0]), out = (g: G) => g.rotateY(turnTo).translate(0, sy, 0), F = 330
  const studs: V2[] = [[33, -5.7], [-29, 5]] // x and z of the bolts
  const rib = poly([[18, 418.5], [24.5, 418.5], [13.5, 436], [9, 436]])
  return {
    shell: fin([ext(poly(round(EGR_FLANGE.map(([x, z, r]): V3 => [x, -z, r])), [circle(0, 0, 11), ...studs.map(([x, z]) => circle(x, -z, 4.2))]), 0, 9, 1).rotateX(-Math.PI / 2).translate(0, F, 0),
      tub([[22, 338], [22.5, 352], [25.4, 362], [25.8, 394]], [[11, 338], [11, 340], [5, 341], [5, 394]], 'y', 40), tub([[25.8, 393], [26.4, 395], [26.4, 412]], [[21, 394], [24.5, 396], [24.5, 412]], 'y', 40)]), // PHOTO: bright metal right up to the ring
    dome: fin([tub([[21, 418], [12.6, 437], [0.02, 437]], [[19, 418], [11, 434], [0.02, 434]], 'y', 32), ...around(16, a => lug(rib, -0.8, 0.8).rotateY(a)),
      out(lug(link(0, 0, 12.5, 8, 0, 12.4), -6.5, 6.5, 1.5).rotateX(-Math.PI / 2)), out(rbox(HOOD - 14, 12, 24, 1.5, [(HOOD - 14) / 2 + 1, 0, 0]))]),
    ring: fin([tub([[25.6, 411], [28.4, 411.6], [28.4, 414.2], [27.1, 414.8], [28.4, 415.4], [28.4, 418], [26, 419.4], [20.5, 419.4]], [[24.7, 411], [24.7, 417], [20.5, 417.6]], 'y', 48)]),
    bolts: fin(studs.flatMap(([x, z]) => bolt([x, F + 9, z], 'y', 8))),
    coil: fin([tub([[23, 396], [23, 410]], [[9, 396], [9, 410]], 'y')]),
    pintle: fin([turn([[4, 334], [10, 338], [10, 340], [3, 342], [3, 395], [8, 396], [8, 409], [3, 410], [3, 430]], 'y')]), spring: fin([spring(6, 11, 4, 0.7).translate(0, 421, 0)]), seat: fin([tub([[11, 331], [11, 338]], [[9, 331], [10, 338]], 'y')]),
  }
}

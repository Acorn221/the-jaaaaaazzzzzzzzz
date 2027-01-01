/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import * as THREE from 'three'
import { bolt, circle, cyl, ext, type V2 } from '../../../geo/mech'
import { BELT, DK, up } from '../dims'
import { fin, around, bearing, link, spring, tub, turn, wedge } from './shapes'

export const [PX, PY] = BELT.pump
export function pump() {
  const body = link(0, 0, 44, -44, 0, 32, [[0, 0, 33]]), back = link(0, 0, 44, -44, 0, 32), n = 6
  return {
    shell: fin([ext(back, 146, 152, 1), ext(body, 152, 172, 0.5), ext(link(0, 0, 44, -44, 0, 32, [[0, 0, 13]]), 172, 178, 1), tub([[24, 178], [21, 186], [18, 190], [18, 214]], [[13, 178], [13, 186], [15, 188], [15, 214]]), ...around(6, a => wedge(17, 33, a, 0.07, 0.03, 177, 188, 1)), ...around(6, a => cyl(6, 26, 'z', [42 * Math.cos(a), 42 * Math.sin(a), 165]), 0.4)]),
    bolts: fin(around(6, a => bolt([42 * Math.cos(a), 42 * Math.sin(a), 178], 'z', 6), 0.4).flat()),
    // seven swept vanes on a disc
    impeller: fin([turn([[30, 166], [30, 168.5]]), tub([[9, 156], [9, 168]], [[6, 156], [6, 168]]), ...around(7, a => Array.from({ length: n }, (_, k) => wedge(9 + (k * 20) / n, 9 + ((k + 1) * 20) / n, a - 0.13 * k, 0.17 / (1 + k * 0.32), 0.17 / (1 + k * 0.32), 154, 167, 1))).flat()]),
    shaft: fin([cyl(6, 72, 'z', [0, 0, 192]), ...bearing(8, 15, 190, 200), ...bearing(8, 15, 202, 212), cyl(8, 24, 'z', [0, 0, 201])]),
    seal: fin([tub([[12.5, 170], [12.5, 174]], [[6.2, 170], [6.2, 174]]), tub([[13, 178], [13, 186]], [[6.2, 178], [6.2, 186]])]), spring: fin([spring(9.5, 5, 2, 0.7).rotateX(Math.PI / 2).translate(0, 0, 173.5)]),
  }
}
/** Pulley face from Honda Fig. 24: three round windows between three bolts. The belt's smooth back drives it. */
export const pumpPulley = () => {
  const s = new THREE.Shape(); s.absarc(0, 0, 58, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, 6), ...[2.77, 0.64, -1.4].map(a => circle(38 * Math.cos(a), 38 * Math.sin(a), 11)))
  return fin([ext(s, -3, 0), tub([[61, -11], [61, 12]], [[58, -11], [58, 12]]), turn([[24, -8], [24, -3]]), cyl(9, 10, 'z', [0, 0, -13])])
}
export const pumpPulleyBolts = () => fin([1.7, 3.77, 5.92].flatMap(a => bolt([PX + 29 * Math.cos(a), PY + 29 * Math.sin(a), 232], 'z', 6)))

// ---------------------------------------------------------------- thermostat, at the coolant outlet on the gearbox end of the head
export const OUTLET: V2 = up(66, DK + 52)
export function stat() {
  const ears: V2[] = [[24, 22], [-24, -22]], f = (hole: number, z0: number, z1: number) => ears.map(([x, y]) => ext(link(x * 0.3, y * 0.3, 25, x, y, 8, [[x * 0, y * 0, hole], [x, y, 3.2]]), z0, z1, 0.6))
  return {
    shell: fin([...f(20, -177, -171), tub([[16.5, -214], [17.4, -212], [16, -209], [16, -192], [24, -184], [25, -177]], [[13, -214], [13, -212], [13, -209], [13, -191], [20, -183], [20, -177]]), tub([[13.2, -34], [13.2, -14]], [[10.6, -34], [10.6, -14]], 'y').translate(0, 0, -190)]), // spigot for the pipe from the pump: EST
    bolts: fin(ears.flatMap(([x, y]) => bolt([x, y, -177], '-z', 6))),
    frame: fin([tub([[24, -172.4], [24, -171]], [[13, -172.4], [13, -171]]), ...[0, Math.PI].flatMap(a => [wedge(12, 14, a, 0.35, 0.2, -172, -188, 2), wedge(12, 14, a, 0.35, 0.2, -171, -152, 2)]), turn([[14, -189], [14, -187.6]]), turn([[14, -152], [14, -150.8]])]),
    valve: fin([turn([[15, -173.6], [15, -172.4]]), cyl(6.5, 16, 'z', [0, 0, -163]), cyl(8, 3, 'z', [0, 0, -170]), cyl(9, 1.4, 'z', [0, 0, -151])]),
    pin: fin([cyl(1.8, 16, 'z', [0, 0, -181])]), spring: fin([spring(9.6, 18, 4, 0.8).rotateX(Math.PI / 2).translate(0, 0, -171)]),
  }
}

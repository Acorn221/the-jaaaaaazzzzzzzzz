/**
 * Wiring above the roof lining (Honda 32156-SAA), car axes, millimetres.
 * MANUAL (interior lights, component locations): a car without a sunroof has two roof lamps, one ahead and one in the middle.
 * EST: one run between them on top of the lining, its place, sizes and plugs. The way down to the dash is NOT drawn: Honda's
 * outline of the American car (RELATED) takes it up a windscreen pillar; which one on a right-hand drive car is not known.
 */
import * as THREE from 'three'
import type { V3 } from '../../geo/mech'
import { AT, under } from '../interior/roof/shape'
import { band, note, pack, plug, stand, taped } from './kit'
const on = (x: number, z: number, h: number): V3 => [x * 1000, under(x, z)[1] * 1000 + h, z * 1000]
const MAP = AT.map.x - AT.map.h / 2 - 0.02, DOME = AT.dome.x + AT.dome.h / 2 + 0.02, Z = 0.052, H = 9
export function buildRoofWires() {
  const s: THREE.BufferGeometry[] = [], xs = Array.from({ length: 9 }, (_, i) => MAP - 0.045 + ((DOME + 0.045 - MAP + 0.045) * i) / 8), main = xs.map(x => on(x, Z, H))
  s.push(taped(main, 2.4), ...[0.02, 0.35, 0.68, 0.98].map(t => band(main, t, 3, 7))); note('x-roof', main)
  for (const [id, x, k, from] of [['map lamps', MAP, -1, main[0]], ['ceiling lamp', DOME, 1, main[main.length - 1]]] as const) {
    const a = on(x, 0.02, H), dir: V3 = [k, 0, 0], out: V3 = [a[0] + k * 9, a[1], a[2]], run: V3[] = [from, [(from[0] + out[0]) / 2 + k * 4, (from[1] + out[1]) / 2, 36], [out[0] + k * 6, out[1], a[2] + 2], out]
    for (const g of plug(2, '#26282b')) s.push(g.scale(0.5, 0.5, 0.5).applyMatrix4(stand(a, dir, [0, 1, 0])))
    s.push(taped(run, 1.6)); note(id, [...run, a], a)
  }
  return { s: pack(s) }
}

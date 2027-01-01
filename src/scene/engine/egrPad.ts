/**
 * Arm on the front of the head that carries the exhaust gas valve. Millimetres; returned in leaned engine axes.
 * PHOTO (bare 1.4 engine, two views solved by the maker of the valve in bolton/): level face at y 330, port, two M8 bolts and the outline's front corner at the places below, about 10 mm either way in height.
 * EST: the arm's run to the head, its thickness, its ribs and the gas passage under it.
 */
import * as THREE from 'three'
import { bar, ext, hole, poly, type V2, type V3 } from '../../geo/mech'
import { TILT } from './dims'

export const PAD = { y: 330, port: [98, 206] as V2, bolts: [[131, 200.3], [69, 211]] as V2[], corner: [124.7, 180.8] as V2 }
const round = (r: number): V2[] => Array.from({ length: 40 }, (_, i) => [r * Math.cos((i / 40) * 2 * Math.PI), r * Math.sin((i / 40) * 2 * Math.PI)])
const hull = (p: V2[]): V2[] => { const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), half = (q: V2[]) => { const o: V2[] = []; for (const c of q) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) <= 0) o.pop(); else break } o.push(c) } o.pop(); return o }; return [...half(s), ...half(s.reverse())] }
const disc = ([x, z]: V2, r: number): V2[] => round(r).map(([a, b]) => [x + a, z + b])
export function egrPad(): THREE.BufferGeometry[] {
  const { y, port, bolts, corner } = PAD, out = hull([...disc(port, 22), ...disc(corner, 4), ...disc(bolts[0], 11), ...disc(bolts[1], 9), [66, 140], [84, 140]])
  // ext() draws in x-y and extrudes along z; turned so that the outline lies level
  const flat = (o: V2[], h: V2[][], y0: number, y1: number, b = 0) => ext(poly(o.map(([x, z]): V2 => [x, -z]).reverse(), h.map(q => hole(q.map(([x, z]): V2 => [x, -z])))), y0, y1, b).rotateX(-Math.PI / 2)
  const bore = [disc(port, 11), ...bolts.map(b => disc(b, 3.4))]
  const rib = (a: V3, b: V3, r: number) => bar(a, b, r, r, 14)
  return [flat(out, bore, y - 15, y, 0.8), rib([98, y - 14, 206], [74, y - 34, 158], 15), rib([124, y - 13, 196], [80, y - 40, 148], 6)].map(g => g.rotateZ(-TILT))
}

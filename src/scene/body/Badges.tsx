import * as THREE from 'three'
import { M } from '../mats'
import { merge, plate, shape, type P2 } from './geom'
import { B } from './mats'

/* Both badges are traced from the manual's "Emblem/Sticker Replacement" drawing. Its scale comes from the 45, 70 and
   75 mm fitting dimensions printed on it; the H badge size from the front view in the 2005 brochure. */
const px = (pts: number[][], k = 0.102 / 203): P2[] => pts.map(([x, y]) => [(x - 489) * k, (148 - y) * k])
const ring = (inset: number): P2[] => {
  const o: P2[] = [], c = [[400 + inset, 212 - inset, 180, 270], [578 - inset, 212 - inset, 270, 360], [588 - inset, 78 + inset, 0, 90], [390 + inset, 78 + inset, 90, 180]], r = 30 - inset * 0.7
  // corner centres sit one radius inside the outline
  c.forEach(([x, y, a0, a1], i) => {
    const cx = x + (i === 0 || i === 3 ? r : -r), cy = y + (i < 2 ? 14 - r : r - 14)
    for (let k = 0; k <= 8; k++) { const a = ((a0 + ((a1 - a0) * k) / 8) * Math.PI) / 180; o.push([cx + Math.cos(a) * r, cy - Math.sin(a) * r]) }
  })
  return px(o)
}
const H: number[][] = [[424, 78], [443, 78], [450, 118], [457, 146], [466, 158], [478, 163], [500, 163], [512, 158], [521, 146], [528, 118], [535, 78], [554, 78], [544, 216], [518, 216], [515, 194], [509, 182], [499, 177], [479, 177], [469, 182], [463, 194], [460, 216], [434, 216]]
export const hBadge = (() => ({
  chrome: merge([plate(shape(ring(0), [ring(11).reverse()]), 0.007, 0.0018, 3), plate(shape(px(H).reverse()), 0.0065, 0.0022, 3)]),
  back: plate(shape(ring(4)), 0.0025, 0.0005),
}))()
/** On the tailgate the paint shows through the frame; on the grille it is backed in black. */
export const HBadge = ({ open = false, ...p }: { open?: boolean; position: [number, number, number]; quaternion: THREE.QuaternionTuple }) => (
  <group {...p}><mesh geometry={hBadge.chrome} material={M.chrome} castShadow />{!open && <mesh geometry={hBadge.back} material={B.gloss} />}</group>
)

/* Traced from the full-size Commons photo of the 2007 SE (4315 px wide), as crop pixels; the 2006 S and a facelift car show the
   same letters. The photo is level but looks 30 degrees from the side, so widths and heights have their own scale: 166 mm
   overall, letters 20 mm high. A third value of 1 marks a point on a curve; the others are corners. */
const J = [[438, 205], [480, 232, 1], [550, 246, 1], [625, 238, 1], [668, 214], [612, 285, 1], [545, 352, 1], [508, 425, 1], [465, 490, 1], [390, 528, 1], [250, 545, 1], [66, 550], [60, 512], [108, 452], [240, 446, 1], [312, 422, 1], [368, 356, 1], [408, 272, 1]]
const A = [[545, 458], [524, 418, 1], [548, 362, 1], [610, 302, 1], [695, 252, 1], [790, 226, 1], [900, 217, 1], [1048, 215], [1030, 285, 1], [985, 352, 1], [945, 412, 1], [912, 466], [800, 470], [792, 460]]
const HOLE = [[690, 388], [722, 348, 1], [790, 324, 1], [868, 314], [832, 352, 1], [806, 388]]
const Z1 = [[1085, 215], [1462, 212], [1442, 275, 1], [1390, 325, 1], [1310, 360, 1], [1240, 378], [1390, 382], [1368, 462], [950, 468], [985, 408, 1], [1062, 360, 1], [1150, 335, 1], [1235, 294], [1064, 305]]
const Z2 = [[1492, 212], [1942, 205], [1880, 285, 1], [1800, 334, 1], [1715, 361, 1], [1665, 372], [1868, 370], [1840, 456], [1388, 462], [1424, 400, 1], [1500, 352, 1], [1585, 330, 1], [1665, 290], [1474, 299]]
const KX = 0.166 / 1882, KY = 0.02 / 246
const curve = (q: number[][]): P2[] => {
  const n = q.length, o: P2[] = [], v = (i: number): P2 => [(q[(i + n) % n][0] - 1829) * KX, (460 - q[(i + n) % n][1]) * KY], bent = (i: number) => q[(i + n) % n][2] === 1
  for (let i = 0; i < n; i++) {
    const b = v(i), c = v(i + 1), a = bent(i) ? v(i - 1) : b, d = bent(i + 1) ? v(i + 2) : c, steps = bent(i) || bent(i + 1) ? 6 : 1
    for (let k = 0; k < steps; k++) { const t = k / steps, f = (p: 0 | 1) => 0.5 * (2 * b[p] + (c[p] - a[p]) * t + (2 * a[p] - 5 * b[p] + 4 * c[p] - d[p]) * t * t + (3 * b[p] - a[p] - 3 * c[p] + d[p]) * t ** 3); o.push([f(0), f(1)]) }
  }
  return THREE.ShapeUtils.area(o.map(p => new THREE.Vector2(...p))) < 0 ? o.reverse() : o
}
/** The photos show each letter bright along the top and dark along the foot: a face rounded from top to bottom. */
function crown(g: THREE.BufferGeometry) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) if (n.getZ(i) > 0.95) { v.set(n.getX(i), -0.42 + (0.9 * p.getY(i)) / 0.02, n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
  return g
}
/** Chrome script with a red dot in a chrome cup on the j. Origin at the baseline under the right-hand end, x to the right. */
export const jazz = (() => {
  const cx = (580 - 1829) * KX, cy = (460 - 146) * KY, R = 0.0068, letter = (q: number[][], holes: P2[][] = []) => crown(plate(shape(curve(q), holes), 0.005, 0.0013, 3))
  const edge = (q: number[][]) => new THREE.ExtrudeGeometry(shape(curve(q)), { depth: 0.0006, bevelEnabled: true, bevelSize: 0.0007, bevelThickness: 0.0002, bevelSegments: 1 })
  const cup = new THREE.LatheGeometry([[0, 0], [R - 0.0004, 0], [R, 0.0006], [R, 0.0042], [R - 0.0006, 0.0052], [R - 0.0016, 0.0055], [R - 0.0024, 0.005], [R - 0.0026, 0.0042]].map(p => new THREE.Vector2(...p)), 40).rotateX(Math.PI / 2).translate(cx, cy, 0)
  return {
    chrome: merge([letter(J), letter(A, [curve(HOLE).reverse()]), letter(Z1), letter(Z2), cup]), edge: merge([J, A, Z1, Z2].map(edge)),
    dot: new THREE.SphereGeometry(R - 0.0024, 28, 14).scale(1, 1, 0.35).translate(cx, cy, 0.0043),
  }
})()

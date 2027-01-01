/**
 * Dipstick and its tube, upright powertrain axes, mm. Shapes only, built on another thread: nothing here may need the page.
 * DRAWING A: oil pump page of the parts list (SLN4E1300). DRAWING B: workshop manual, oil pan removal (SAA2J20A32200043401KAJD01). Both look from the front, gearbox side,
 *   so a lean to the left in them is a lean FORWARD. DRAWING C: bottom view of the pan (SAA2J20A32200043401KCJD03): the boss, z 29 and reaching 120 ahead of the crank.
 * PHOTOS: three i-DSI bays with solved cameras (front, front corner, right side) give the handle: top 218 ahead, 336 up, z 21, good to about 15 mm, and a forward lean of 9 to 14 degrees.
 *   The angles in drawing B come out the same: about 29 degrees at the foot, 40 in the middle, 11 above the bend.
 * PARTS LIST: O-ring 8.8 x 1.9, which makes the tube about 9 mm thick; one 6 x 12 mm bolt.
 * EST: height of the boss, length of the blade and place of its marks, what the bolt's bracket is held by.
 */
import * as THREE from 'three'
import { bar, bolt, cyl, ext, fin, lathe, poly, tube, type V2, type V3 } from '../../geo/mech'
import { link, tub } from './bolton/shapes'

const DEG = Math.PI / 180
const lean = (a: number): V3 => [Math.sin(a * DEG), Math.cos(a * DEG), 0]
const go = (p: V3, d: V3, s: number, dz = 0): V3 => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + dz]
/** Mouth of the boss in the pan and the way out of it */
export const DIP_FOOT: V3 = [110, 4, 29], DIP_OUT = lean(29)
/** Upper end of the tube and the way the stick comes out */
export const DIP_TOP: V3 = [195, 206, 24], DIP_UP: V3 = (([x, y]) => { const z = -0.022, k = Math.hypot(x, y, z); return [x / k, y / k, z / k] })(lean(11))
/** Stick from the tube's end: neck of the loop, and its top */
export const NECK = 97, LOOP = 36
/** How far the blade reaches below the boss's mouth, and where its marks are, along it. EST: the upper one where this pan holds the 3.4 to 3.6 litres of Honda's oil change, the lower about a litre below */
export const BLADE = 128, MARKS = [94, 117] as const
export const TUBE_R = 4.5 // from the O-ring [PARTS LIST]

const knee: V3 = go(DIP_FOOT, DIP_OUT, 32), bend: V3 = [172.5, 90, 27]
/** Middle line of the tube, from the end in the boss to its upper end. The corners are rounded by quadratic arcs. */
export const PATH: V3[] = (() => {
  const P = [go(DIP_FOOT, DIP_OUT, -12), knee, bend, DIP_TOP], R = [0, 24, 42, 0], v = P.map(p => new THREE.Vector3(...p)), o: V3[] = [P[0]]
  for (const i of [1, 2]) { const a = v[i].clone().addScaledVector(v[i - 1].clone().sub(v[i]).normalize(), R[i]), b = v[i].clone().addScaledVector(v[i + 1].clone().sub(v[i]).normalize(), R[i])
    for (let k = 0; k <= 6; k++) { const t = k / 6; o.push(new THREE.Vector3().addScaledVector(a, (1 - t) ** 2).addScaledVector(v[i], 2 * t * (1 - t)).addScaledVector(b, t * t).toArray() as V3) } }
  return [...o, P[3]]
})()

/** From a drawing in (across the car, along the stick) to its place; the third axis runs to the rear */
const stand = (p: V3) => (() => { const y = new THREE.Vector3(...DIP_UP), z = new THREE.Vector3(-DIP_UP[1], DIP_UP[0], 0).normalize(); return new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z) })().setPosition(...p)
/** Closed outline with its corners rounded */
const soft = (p: V2[], r: number): V2[] => p.flatMap((q, i) => {
  const cut = (n: V2): V2 => { const l = Math.hypot(n[0] - q[0], n[1] - q[1]), k = Math.min(r, l * 0.45) / l; return [q[0] + (n[0] - q[0]) * k, q[1] + (n[1] - q[1]) * k] }, a = cut(p[(i + p.length - 1) % p.length]), b = cut(p[(i + 1) % p.length])
  return Array.from({ length: 6 }, (_, k): V2 => { const t = k / 5; return [0, 1].map(j => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * q[j] + t * t * b[j]) as V2 })
})

export function dipstick() {
  const up = (s: number) => go(DIP_TOP, DIP_UP, s), TAB = stand(up(-64)), at = (g: THREE.BufferGeometry) => g.applyMatrix4(TAB), foot = new THREE.Matrix4().makeRotationZ(-29 * DEG).setPosition(...DIP_FOOT)
  // the flat blade: 5 wide across the car, 1.4 thick, bent with the tube
  const line = [...PATH.slice(1).map(p => p), up(0)].reverse(), low = Array.from({ length: 5 }, (_, i) => go(DIP_FOOT, DIP_OUT, -(BLADE * i) / 4)), all = [...line.slice(1), ...low]
  const strip = all.slice(1).map((b, i) => { const a = all[i], m = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), l = m.length(); return new THREE.BoxGeometry(1.4, l + 0.6, 5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), m.normalize())).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2) })
  const loop = poly(soft([[-3.2, -3], [3.2, -3], [6, 4], [17, 17], [17, 36], [-17, 36], [-17, 17], [-6, 4]], 7), [new THREE.Path(soft([[0, 8], [12, 20], [12, 31], [-12, 31], [-12, 20]], 4).map(p => new THREE.Vector2(...p)))])
  return {
    tube: fin([
      tube(PATH, TUBE_R, 44, 14), lathe([[3.4, -3], [4.5, -3], [4.9, -1], [4.9, 0], [3.4, 0], [3.4, -3]], 'y', [0, 0, 0], 24).rotateZ(-11 * DEG).translate(...up(0.4)),
      lathe([[4.3, 0.2], [6.1, 0.7], [6.1, 2.2], [4.3, 3.2]], 'y', [0, 0, 0], 24).applyMatrix4(foot), // the bead that stops it at the boss
      at(ext(link(0, -9, 4, -11.5, 1.5, 7.5, [[-11.5, 1.5, 3.3]]), 3.6, 6, 0.4)), // the ear on its gearbox side
    ]),
    bolt: fin(bolt([-11.5, 1.5, 3.6], '-z', 6).map(at)),
    // Part of the coolant pipe. EST: drawing B bolts the ear to a lug between two hoses of the coolant pipe; here an arm on that pipe
    stay: fin([at(ext(link(-11.5, 1.5, 8, -11.5, 31, 6), 6.1, 9.6, 0.4)), bar([180, 176.5, 14.2], [104.5, 176.5, 14.2], 4, 4, 14), tub([[13.2, -7], [13.2, 7]], [[10.4, -7], [10.4, 7]], 'z', 28).rotateX(-0.75).translate(92.5, 171, 15)]),
    ring: fin([new THREE.TorusGeometry(5.35, 0.95, 10, 28).rotateX(Math.PI / 2).translate(0, -1.2, 0).applyMatrix4(foot)]),
    blade: fin([...strip, ...[24, 31].map(s => lathe([[0.7, -1.2], [3, 0], [0.7, 1.2]], 'y', [0, 0, 0], 12).rotateZ(-11 * DEG).translate(...up(-s))),
      ...MARKS.map(s => cyl(1.5, 1.8, 'x', [0, 0, 0], 1.5, 14).rotateZ(-29 * DEG).translate(...go(DIP_FOOT, DIP_OUT, -s)))]), // guide beads [A]; the two marks
    handle: fin([
      ext(loop, -3.1, 3.1, 1).applyMatrix4(stand(up(NECK))), bar(up(15), up(NECK), 2.6, 3, 14),
      lathe([[0.01, 0.6], [8, 0.6], [8.6, 1.4], [8.6, 4.4], [8, 5.2], [5.6, 6], [3.4, 17], [0.01, 17]], 'y', [0, 0, 0], 28).rotateZ(-11 * DEG).translate(...up(0)), // stop with its cone [A], orange [PHOTO]
      lathe([[0.01, -15], [2.4, -15], [3.2, -12], [2.6, -11], [3.2, -9], [2.6, -8], [3.2, -6], [2.6, -5], [3.2, -3], [3.2, 0.8], [0.01, 0.8]], 'y', [0, 0, 0], 18).rotateZ(-11 * DEG).translate(...up(0)), // ribbed seal in the tube [A]
    ]),
  }
}

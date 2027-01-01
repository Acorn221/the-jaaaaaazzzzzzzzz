/**
 * Inside of the clutch housing: sloping floor, fork pocket, ribs and bosses. Photo frame (face.ts), millimetres; smaller z = nearer the engine.
 * PHOTO: outlines traced from photos 1 to 3 through their solved cameras; depths from the points solved in all five (75 to 109 mm). Between those
 * points the shape is judged by eye (EST), and it is held clear of the ring gear, the bearings and the clutch.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { polySD } from '../../geo/body'
import { plate, turned, type V2 } from '../../geo/gears'

const S2 = Math.SQRT1_2
/** Along the release fork, and across it */
export const S = (along: number, side: number): V2 => [(along + side) * S2, (side - along) * S2]
const back = (x: number, y: number): V2 => [(x - y) * S2, (x + y) * S2]
/** PHOTO: the fork's pocket: its two walls and its far end */
export const POCKET = { a: -44, b: 33, end: 116 }
const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4 }
const step = (d: number, w: number) => { const t = Math.min(1, Math.max(0, 0.5 - d / (2 * w))); return t * t * (3 - 2 * t) } // 1 inside, 0 outside
const TOP: V2[] = [[-66, -108], [-48, -117], [-25, -121], [1, -113], [16, -99], [28, -82], [-6, -40], [-38, -26], [-64, -46]]
const FRONT: V2[] = [[34, 6], [84, -28], [93, -4], [88, 14], [80, 32], [70, 44], [62, 56], [54, 66], [46, 74], [32, 84], [22, 40]]
const TERRACE: V2[] = [[-90, 62], [-30, 58], [-12, 76], [0, 96], [2, 117], [-40, 124], [-84, 126]]
const RECESS: V2[] = [[12, 107], [43, 104], [47, 150], [18, 152]]
const W = 5 // half width of a step's slope
interface Fit { c: V2; d: V2; centre: V2; idler: V2; rods: V2[]; face: (x: number, y: number) => number; joint: (x: number, y: number) => number }

export function buildBell({ c, d, centre, idler, rods, face, joint }: Fit) {
  const far = (p: V2, x: number, y: number) => Math.hypot(x - p[0], y - p[1])
  /** Depth of the floor. */
  const Z = (x: number, y: number) => {
    const [along, side] = back(x, y), r = far(centre, x, y), rf = face(x, y), rj = joint(x, y)
    let z = 88 + 8 * step(-x + 30, 40)
    z += (92 - z) * step(polySD(TOP, x, y), W); z += (103 - z) * step(polySD(FRONT, x, y), W); z += (79 - z) * step(polySD(TERRACE, x, y), W)
    z += 12 * step(polySD(RECESS, x, y), W)
    for (const [p, R, cap] of [[d, 109, 66], [c, 38, 68], [idler, 47, 69]] as [V2, number, number][]) z = smin(z, cap + Math.max(0, far(p, x, y) - R) * 1.1, 6)
    for (const p of rods) z = smin(z, 80 + Math.max(0, far(p, x, y) - 10.5) * 2.4, 3)
    z = smin(z, 50 + Math.max(0, POCKET.a + 6 - side, side - POCKET.b + 4, POCKET.end - along) * 2.2, 7) // raised hood that bridges the end of the pocket; the fork runs out under it
    // the wall leans in where the joint is smaller than the engine face; beside the differential it is upright
    const lean = Math.min(1, Math.max(0, (rf - rj - 8) / 12)), slope = 24 + ((rf - r) / Math.max(rf - rj, 14)) * 89, t = Math.max(0, r - (rf - 15)) / 15, upright = 90 - 62 * t * t
    return Math.max(24, smin(z, slope * lean + upright * (1 - lean) - 1.5, 11))
  }
  const edge = (x: number, y: number) => face(x, y) + (joint(x, y) - face(x, y)) * (joint(x, y) < face(x, y) ? 0.12 : 0) + 1.5
  // ---- floor: a grid whose points are pulled on to the edges of the pocket, the bearing and the wall ----
  const G = 4.6, nx = 76, ny = 80, X0 = -156, Y0 = -198, pts: (V2 | null)[] = []
  const inside = (x: number, y: number) => { const [a, s] = back(x, y); return Math.hypot(x, y) < 34.9 || (a > -4 && a < POCKET.end - 0.1 && s > POCKET.a + 0.1 && s < POCKET.b - 0.1) || far(d, x, y) < 56.9 || far(c, x, y) < 32.9 }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let x = X0 + i * G, y = Y0 + j * G; const h = G * 0.55
    const r = far(centre, x, y), e = edge(x, y); if (r > e + G * 1.1) { pts.push(null); continue }
    if (r > e - h) { x = centre[0] + ((x - centre[0]) * e) / r; y = centre[1] + ((y - centre[1]) * e) / r }
    for (const [p, R] of [[[0, 0], 35], [d, 57], [d, 108], [d, 113], [c, 33], [c, 38], [idler, 47]] as [V2, number][]) { const q = far(p, x, y); if (Math.abs(q - R) < h) { x = p[0] + ((x - p[0]) * R) / q; y = p[1] + ((y - p[1]) * R) / q } }
    let [a, s] = back(x, y)
    if (a > -4 && a < POCKET.end + h && Math.hypot(x, y) > 35.5) { if (Math.abs(s - POCKET.a) < h) s = POCKET.a; else if (Math.abs(s - POCKET.b) < h) s = POCKET.b; if (s >= POCKET.a && s <= POCKET.b && Math.abs(a - POCKET.end) < h) a = POCKET.end; [x, y] = S(a, s) }
    else if (a > POCKET.end - 20 && [POCKET.a - 6, POCKET.a + 6, POCKET.b - 4, POCKET.b + 8].some(k => Math.abs(s - k) < h && ((s = k), true))) [x, y] = S(a, s) // edges of the hood
    else for (const o of [TOP, FRONT, TERRACE, RECESS]) { // put grid points on the two edges of a step, so that it is not jagged
      const q = polySD(o, x, y), t = Math.abs(q - W) < Math.abs(q + W) ? W : -W; if (Math.abs(q - t) > h) continue
      const gx = polySD(o, x + 0.5, y) - polySD(o, x - 0.5, y), gy = polySD(o, x, y + 0.5) - polySD(o, x, y - 0.5), l = Math.hypot(gx, gy); if (l > 0.7) { x += ((t - q) * gx) / l; y += ((t - q) * gy) / l } break
    }
    pts.push([x, y])
  }
  const pos: number[] = [], nor: number[] = [], v = (p: V2, off: number) => {
    const z = Z(...p), e = 1.2, gx = (Z(p[0] + e, p[1]) - Z(p[0] - e, p[1])) / (2 * e), gy = (Z(p[0], p[1] + e) - Z(p[0], p[1] - e)) / (2 * e), l = Math.hypot(gx, gy, 1), k = off ? -1 : 1
    pos.push(p[0], p[1], z + off); nor.push((k * gx) / l, (k * gy) / l, -k / l)
  }
  const cut = (a: V2, b: V2, q: V2) => inside((a[0] + b[0] + q[0]) / 3, (a[1] + b[1] + q[1]) / 3)
  /** `sides`: 1 front, 2 back, 3 both */
  const tri = (a: V2 | null, b: V2 | null, q: V2 | null, sides = 3) => {
    if (!a || !b || !q || Math.abs((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])) < 0.05 || cut(a, b, q)) return
    if (sides & 1) { v(a, 0); v(q, 0); v(b, 0) }
    if (sides & 2) { v(a, 5); v(b, 5); v(q, 5) }
  }
  const quad = (i: number, j: number, n: number, sides: number) => { const k = j * nx + i, a = pts[k], b = pts[k + n], e = pts[k + n * nx + n], f = pts[k + n * nx]; if ((i / n + j / n) % 2) { tri(a, b, e, sides); tri(a, e, f, sides) } else { tri(a, b, f, sides); tri(b, e, f, sides) } }
  for (let j = 0; j < ny - 2; j += 2) for (let i = 0; i < nx - 2; i += 2) { // the back is hidden: coarser where nothing cuts it
    const nine = [0, 1, 2].flatMap(m => [0, 1, 2].map(l => pts[(j + m) * nx + i + l])), plain = nine.every(p => p && !cut(p, p, p) && far(centre, ...p) < edge(...p) - 4)
    if (plain) quad(i, j, 2, 2)
    for (const [l, m] of [[0, 0], [1, 0], [0, 1], [1, 1]]) quad(i + l, j + m, 1, plain ? 1 : 3)
  }
  const floor = new THREE.BufferGeometry(); floor.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); floor.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  const out: THREE.BufferGeometry[] = [floor]
  /** Tall cast rib with flared feet, draped over the floor. `top` = depth of its crest. */
  const rib = (p: V2, q: V2, top0: number, top1: number, t = 5.5, n = 9) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, P: number[] = [], sec = (i: number) => {
      const k = i / n, x = p[0] + ux * l * k, y = p[1] + uy * l * k, zf = Z(x, y), rr = Math.hypot(x, y), clear = rr < 101 ? 63 : rr < 126 ? 63 - (rr - 101) * 1.05 : 34 /* clutch cover */, zt = Math.min(Math.max(top0 + (top1 - top0) * k, clear), zf - 2.5), g = t * (1 - 0.25 * k)
      return ([[-1.5 * g, 1.5], [-0.72 * g, 0.28], [-0.5 * g, 0.85], [-0.26 * g, 1], [0.26 * g, 1], [0.5 * g, 0.85], [0.72 * g, 0.28], [1.5 * g, 1.5]] as V2[]).map(([o, h], m) => [x - uy * o, y + ux * o, m === 0 || m === 7 ? Z(x - uy * o, y + ux * o) + 1.5 : zf + (zt - zf) * h])
    }
    for (let i = 0; i < n; i++) { const a = sec(i), b = sec(i + 1); for (let m = 0; m < 7; m++) P.push(...a[m], ...b[m + 1], ...b[m], ...a[m], ...a[m + 1], ...b[m + 1]) }
    for (const [i, o] of [[0, 0], [n, 1]]) { const a = sec(i); for (let m = 1; m < 7; m++) P.push(...a[0], ...(o ? a[m] : a[m + 1]), ...(o ? a[m + 1] : a[m])) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); return toCreasedNormals(g, 1)
  }
  const cx = (p: V2): V2 => p
  out.push(
    rib([-24, -56], [-86, -168], 64, 34, 7, 12), rib([-54, -12], [-93, -103], 63.5, 54, 6.5, 11), // the two long ribs at the top
    rib([-84, -10], [-146, -17], 64, 56, 6), rib([-92, 12], [-134, 19], 63.5, 60, 7, 6), rib([-88, 38], [-132, 51], 63.5, 60, 7, 6), // three to the wall beside the differential
    rib([-73, 48], [-95, 126], 63.5, 52, 6.5, 10), rib([-55, 49], [-37, 92], 64, 77, 8, 7), // two down from the countershaft
    rib(cx([-18, 40]), [48, 103], 66, 84, 9, 10), rib([27, 31], [88, 106], 66, 90, 6.5, 11), // two down from the mainshaft
  )
  // round bosses, some of them drilled
  for (const [x, y, r, h, hole] of [[18, -99, 6.5, 6, 0], [90, -150, 7, 7, 0], [-25, -121, 6.5, 4.5, 3], [92, -5, 7.5, 6, 0], [79, 31, 6, 6, 2.8], [62, 55, 8, 5, 0], [17, 53, 8, 2.5, 0], [-29, 114, 8.5, 3, 4.5], [-75, -46, 7, 3.5, 4], ...rods.map(p => [...p, 9, 2.5, 0])]) {
    const z = Z(x, y), g = turned(hole ? [[z + 3, r * 2.1], [z - h * 0.1, r * 1.5], [z - h * 0.45, r * 1.12], [z - h + 1, r], [z - h, r - 1.2], [z - h, hole], [z + 3, hole], [z + 3, 0]].reverse() as V2[] : [[z + 3, r * 2.1], [z - h * 0.1, r * 1.5], [z - h * 0.45, r * 1.12], [z - h + 1.2, r], [z - h, r - 1.4], [z - h, 0]].reverse() as V2[], 22); out.push(g.translate(x, y, 0))
  }
  // ---- pocket: a floor that falls away from the shaft, side walls and a rim round the back of the bearing ----
  const { a, b, end } = POCKET, arc = Array.from({ length: 15 }, (_, i): V2 => { const t = Math.PI / 2 - (i / 14) * Math.PI; return [35 * Math.cos(t), 35 * Math.sin(t)] })
  const deepen = (g: THREE.BufferGeometry, from: number) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getZ(i) >= from) p.setZ(i, p.getZ(i) + 15 * Math.min(1, Math.max(0, (p.getX(i) - 62) / 50))); return g }
  const turn = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 4)
  const mid: V2[] = [[112, b + 4], [87, b + 4], [62, b + 4]]
  out.push(turn(deepen(plate([[-4, a - 2], [62, a - 2], [87, a - 2], [112, a - 2], [end, a - 2], [end, b + 4], ...mid, [0, b + 4], ...arc, [-4, -35]], 81.5, 86), 0)))
  const wall = (s: number, from: number) => { const g = plate([[from, 62.5], [from + 3, 61], [end, 61], [end, 101], [100, 97], [62, 86], [from, 86]], -2.6, 2.6); g.rotateX(Math.PI / 2); return turn(g.translate(0, s, 0)) }
  out.push(wall(a, -8), wall(b + 2.4, 17))
  const rim: V2[] = []; for (let i = 0; i <= 24; i++) { const t = 1.5 + (i / 24) * 3.3; rim.push([37.6 * Math.cos(t), 37.6 * Math.sin(t)]) } for (let i = 24; i >= 0; i--) { const t = 1.5 + (i / 24) * 3.3; rim.push([35.5 * Math.cos(t), 35.5 * Math.sin(t)]) }
  out.push(turn(plate(rim, 66, 84)))
  return { parts: out, Z }
}

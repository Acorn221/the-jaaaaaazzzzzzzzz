import { FIELDS, noseX, normalAt } from '../../geo/body'
import * as THREE from 'three'
import { lerp, loft, merge, type P2, type V3 } from './geom'
import { MARK } from './marks'

/* The 2005-on grille: one black moulding standing slightly proud of the painted dish, with bevelled honeycomb pits and a
   plain pod behind the badge. Its outline is read from the grille panel, so it follows that opening. */
const PX = 0.0235, PY = 0.0125, POD = 0.066, MARGIN = 0.0045 // pitch counted on the 2007 SE photo: about 24 x 13 mm
/** The painted lip along the top edge is not part of the moulding. */
export const LIP = (y: number, z: number) => Math.max(-0.007 - FIELDS.grille(1.9, y, z), 0.661 - y)
const f = (y: number, z: number) => { return Math.max(FIELDS.grille(1.9, y, z), 0.0005 - LIP(y, z)) }
/** Lower and upper edge of the opening at z. */
function edges(z: number): P2 | null {
  const [a, b] = [MARK.grille[0] - 0.02, MARK.grille[1] + 0.03]; let lo = NaN, hi = NaN
  for (let y = a; y <= b; y += 0.0005) if (f(y, z) < 0) { if (Number.isNaN(lo)) lo = y; hi = y }
  const cross = (inside: number, outside: number) => { for (let k = 0; k < 24; k++) { const m = (inside + outside) / 2; if (f(m, z) < 0) inside = m; else outside = m } return inside }
  return hi - lo > 0.0015 ? [cross(lo, lo - 0.0006), cross(hi, hi + 0.0006)] : null
}
/** Point `h` proud of the skin. */
const at = (z: number, y: number, h: number): V3 => { const x = noseX(y, z), n = normalAt(x, y, z); return [x + n[0] * h, y + n[1] * h, z + n[2] * h] }
const clip = (p: P2[], d: (q: P2) => number) => p.flatMap((a, i): P2[] => { const b = p[(i + 1) % p.length], u = d(a), v = d(b), cut: P2 = [lerp(a[0], b[0], u / (u - v)), lerp(a[1], b[1], u / (u - v))]; return u >= 0 ? (v >= 0 ? [a] : [a, cut]) : v >= 0 ? [cut] : [] })

/** Middle of the grille's height on the centreline. */
export const grilleCentre = () => { const e = edges(0)!; return (e[0] + e[1]) / 2 }
export function grille() {
  let end = 0; for (let z = 0; z < 0.45; z += 0.002) if (edges(z)) end = z
  const N = 48, zs = Array.from({ length: N + 1 }, (_, i) => (end * i) / N), E = zs.map(z => edges(z) ?? edges(end)!)
  const right: P2[] = zs.map((z, i) => [z, E[i][0]]), top: P2[] = zs.map((z, i) => [z, E[i][1]])
  const half = [...right, ...top.reverse()], full: P2[] = [...half, ...half.slice(1, -1).reverse().map(([z, y]): P2 => [-z, y])]
  // cells, cut off where the plain border begins
  const ring = right.concat(top), planes = ring.map((a, i) => { const b = ring[(i + 1) % ring.length], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return l < 1e-5 ? null : (q: P2) => (dx * (q[1] - a[1]) - dy * (q[0] - a[0])) / l - MARGIN })
  const cells: P2[][] = []
  for (let j = -2; j < 14; j++) for (let i = 0; i < 20; i++) {
    const cz = (i + (j & 1 ? 0.5 : 0)) * PX, cy = MARK.grille[0] + j * PY, w = PX / 2 - 0.0016, h = PY * 0.62 - 0.0008
    let c: P2[] = [[cz + w, cy - h * 0.42], [cz + w, cy + h * 0.42], [cz, cy + h], [cz - w, cy + h * 0.42], [cz - w, cy - h * 0.42], [cz, cy - h]]
    c = clip(c, q => q[0] - POD); for (const p of planes) if (p && c.length > 2) c = clip(c, p)
    const area = Math.abs(c.reduce((a, q, k) => { const r = c[(k + 1) % c.length]; return a + q[0] * r[1] - r[0] * q[1] }, 0) / 2); if (c.length > 2 && area > 2.5e-5) cells.push(c)
  }
  const all = cells.flatMap(c => [c, c.map(([z, y]): P2 => [-z, y]).reverse()])
  const s = new THREE.Shape(full.map(p => new THREE.Vector2(...p))); s.holes.push(...all.map(c => new THREE.Path(c.map(p => new THREE.Vector2(...p)))))
  const face = new THREE.ShapeGeometry(s), P = face.attributes.position, Q = face.attributes.normal
  for (let i = 0; i < P.count; i++) { const z = P.getX(i), y = P.getY(i); P.setXYZ(i, ...at(z, y, 0.003)); Q.setXYZ(i, ...normalAt(noseX(y, z), y, z)) }
  { const ix = face.index!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a) } } // seen from the front, z runs to the left
  const walls = all.map(c => { const m = c.reduce((a, q): P2 => [a[0] + q[0] / c.length, a[1] + q[1] / c.length], [0, 0] as P2), r = (k: number, h: number) => c.map(([z, y]) => at(lerp(m[0], z, k), lerp(m[1], y, k), h)); const g = loft([r(1, 0.003), r(0.9, 0.0005), r(0.82, -0.013)]).toNonIndexed(); g.computeVertexNormals(); return g })
  const rim = loft([full.map(([z, y]) => at(z, y, 0.003)), full.map(([z, y]) => at(z, y, -0.02))]).toNonIndexed(); rim.computeVertexNormals()
  return { body: merge([face, ...walls, rim]), back: loft(Array.from({ length: 7 }, (_, k) => Array.from({ length: 2 * N + 1 }, (_, i) => { const j = Math.abs(i - N); return at(Math.sign(i - N) * zs[j], lerp(E[j][0], E[j][1], k / 6), -0.0125) })), false), centre: (E[0][0] + E[0][1]) / 2 }
}

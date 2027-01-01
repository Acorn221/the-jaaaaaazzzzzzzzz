/** Sheet metal pressings: an outline with holes, seen from below, between an upper and a lower surface that are given as heights over the plan. */
import * as THREE from 'three'

export type P2 = [number, number]
export const smooth = (v: number) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t) }
/** Rounds a closed outline */
export const curve = (pts: P2[], n: number, tension = 0.5): P2[] => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal', tension).getSpacedPoints(n).slice(0, n).map(p => [p.x, p.z])
export const ring = (x: number, z: number, rx: number, rz = rx, n = 20): P2[] => Array.from({ length: n }, (_, i) => [x + rx * Math.cos((i / n) * 2 * Math.PI), z + rz * Math.sin((i / n) * 2 * Math.PI)])
/** Distance to a line of points */
export function away(x: number, z: number, l: P2[], closed = false) {
  let m = 1e9
  for (let i = closed ? 0 : 1; i < l.length; i++) {
    const a = l[(i || l.length) - 1], b = l[i], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * ux + (z - a[1]) * uz) / (ux * ux + uz * uz || 1)))
    m = Math.min(m, (x - a[0] - t * ux) ** 2 + (z - a[1] - t * uz) ** 2)
  }
  return Math.sqrt(m)
}
const inside = (x: number, z: number, l: P2[]) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > z !== l[j][1] > z && x < ((l[j][0] - l[i][0]) * (z - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c }

/** `low` and `high` get x, z and the distance to the outline (holes not counted). */
export function pressing(outline: P2[], holes: P2[][], cell: number, low: (x: number, z: number, d: number) => number, high: (x: number, z: number, d: number) => number): THREE.BufferGeometry {
  const xs = outline.map(p => p[0]), zs = outline.map(p => p[1]), x0 = Math.min(...xs) - cell / 2, z0 = Math.min(...zs) - cell / 2, nx = Math.ceil((Math.max(...xs) - x0) / cell) + 1, nz = Math.ceil((Math.max(...zs) - z0) / cell) + 1
  const pos: number[] = [], tri: number[] = [], rim: [number, number][] = [], ids = new Map<string, number>(), f = new Float64Array((nx + 1) * (nz + 1)), at = (k: number): P2 => [x0 + (k % (nx + 1)) * cell, z0 + Math.floor(k / (nx + 1)) * cell]
  for (let k = 0; k < f.length; k++) { const [x, z] = at(k); let d = away(x, z, outline, true) * (inside(x, z, outline) ? 1 : -1); for (const h of holes) d = Math.min(d, away(x, z, h, true) * (inside(x, z, h) ? -1 : 1)); f[k] = Math.abs(d) < 1e-6 ? 1e-6 : d }
  const put = (key: string, x: number, z: number) => { let i = ids.get(key); if (i === undefined) { i = pos.length / 2; pos.push(x, z); ids.set(key, i) } return i }
  const node = (k: number) => put('n' + k, ...at(k)), cross = (a: number, b: number) => { if (a > b) [a, b] = [b, a]; const t = f[a] / (f[a] - f[b]), p = at(a), q = at(b); return put(a + '_' + b, p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])) }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1
    for (const t of (i + j) % 2 ? [[a, b, d], [a, d, c]] : [[a, b, c], [b, d, c]]) {
      const poly: number[] = [], cut: number[] = []
      for (let e = 0; e < 3; e++) { const p = t[e], q = t[(e + 1) % 3]; if (f[p] > 0) poly.push(node(p)); if (f[p] > 0 !== f[q] > 0) { const m = cross(p, q); poly.push(m); cut.push(f[p] > 0 ? m : -1 - m) } }
      for (let e = 2; e < poly.length; e++) tri.push(poly[0], poly[e - 1], poly[e])
      if (cut.length === 2) { const out = cut.find(v => v >= 0)!, back = -1 - cut.find(v => v < 0)!; rim.push([out, back]) } // the outline runs from where the triangle is left to where it is entered again
    }
  }
  const n = pos.length / 2, V: number[] = [], I: number[] = []
  for (const g of [high, low]) for (let i = 0; i < n; i++) { const x = pos[2 * i], z = pos[2 * i + 1]; V.push(x, g(x, z, inside(x, z, outline) ? away(x, z, outline, true) : 0), z) }
  for (let i = 0; i < tri.length; i += 3) { const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]]; I.push(a, c, b, a + n, b + n, c + n) }
  for (const [a, b] of rim) { const k = V.length / 3; for (const i of [a, b, a + n, b + n]) V.push(V[3 * i], V[3 * i + 1], V[3 * i + 2]); I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); o.setIndex(I); o.computeVertexNormals(); o.setAttribute('uv', new THREE.Float32BufferAttribute(V.flatMap((_, i) => (i % 3 ? [] : [V[i] * 4, V[i + 2] * 4])), 2)); return o
}

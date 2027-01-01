/** Open pressed sections (hats, brackets): a bent strip of sheet carried along a member. */
import { refine, type Mesh } from '../../geo/body'
import { CHART, chartAt, type ChartId, type V3 } from './layout'
import { chartHoles } from './mesh'
export type P2 = [number, number]
/** Section at one station: points across the sheet. along 'z': [x, y], `at` is z. along 'x': [z, y], `at` is x. Every station has the same number of points. */
export interface Strip { at: number; pts: P2[] }
/** Corners get a radius of `r`, flats `k` divisions. Faces look down (away from the floor they hang from) unless `up` is set. */
export function fold(along: 'x' | 'z', stations: Strip[], r = 0.007, k = 3, up = false): Mesh {
  const rows = stations.map(({ at, pts }) => {
    const out: P2[] = [pts[0]], go = (p: P2) => { const a = out[out.length - 1]; for (let i = 1; i <= k; i++) out.push([a[0] + ((p[0] - a[0]) * i) / k, a[1] + ((p[1] - a[1]) * i) / k]) }
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i], u = [pts[i - 1][0] - p[0], pts[i - 1][1] - p[1]], v = [pts[i + 1][0] - p[0], pts[i + 1][1] - p[1]], lu = Math.hypot(u[0], u[1]) || 1, lv = Math.hypot(v[0], v[1]) || 1, q = Math.min(r, lu * 0.45, lv * 0.45)
      const a: P2 = [p[0] + (u[0] / lu) * q, p[1] + (u[1] / lu) * q], b: P2 = [p[0] + (v[0] / lv) * q, p[1] + (v[1] / lv) * q]
      go(a); for (let j = 1; j <= 3; j++) { const t = j / 3, s = 1 - t; out.push([s * s * a[0] + 2 * s * t * p[0] + t * t * b[0], s * s * a[1] + 2 * s * t * p[1] + t * t * b[1]]) }
    }
    go(pts[pts.length - 1]); return out.map(([w, y]): V3 => (along === 'x' ? [at, y, w] : [w, y, at]))
  })
  const n = rows[0].length, p = rows.flat(2), i: number[] = []; let ny = 0
  for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < n - 1; b++) {
    const q = a * n + b, s = q + n; i.push(q, s, q + 1, q + 1, s, s + 1)
    const P = (v: number) => [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]], [A, B, D] = [P(q), P(s), P(q + 1)]; ny += (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2])
  }
  if (ny > 0 !== up) for (let a = 0; a < i.length; a += 3) [i[a + 1], i[a + 2]] = [i[a + 2], i[a + 1]]
  return { p, n: rows.flat().flatMap(() => [0, 1, 0]), i }
}
/** Evenly spaced stations from a to b, with every bend in `at` added. */
export const stops = (a: number, b: number, step: number, at: number[] = []) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / step)), s = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n).filter(v => !at.some(q => Math.abs(q - v) < step * 0.3 && q !== v) || v === a || v === b)
  return [...new Set([...s, ...at.filter(q => (q - a) * (q - b) < 0)])].sort((p, q) => (b > a ? p - q : q - p))
}
export const ease = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
/** Chart holes on one side, with the sheet divided finely enough round them first. */
export function punch(m: Mesh, ids: ChartId[], s: 1 | -1): Mesh {
  for (const id of ids) {
    const c: { side: string; d: number } = CHART[id]; if (c.side !== 'both' && (c.side === 'R') !== s > 0) continue
    const [hx, hy, hz] = chartAt(id, s), r = c.d / 2000 + 0.014
    for (let k = 0; k < 2; k++) { const l = k ? 0.006 : 0.012; m = refineLong(m, (x, y, z) => Math.hypot(x - hx, z - hz) < r && Math.abs(y - hy) < 0.01, l) }
    m = chartHoles(m, [id], s)
  }
  return m
}
const refineLong = (m: Mesh, near: (x: number, y: number, z: number) => boolean, l: number) => (l > 0.01 || m.i.length < 60000 ? refine(m, near, 1) : m)

/** Small tools for pressed steel: fold lines set into a mesh, welding, creased normals. */
import * as THREE from 'three'
import { mergeVertices, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { cut, join, refine, type Mesh } from '../../geo/body'
import { CHART, chartAt, type ChartId, type V3 } from './layout'
export type Field = (x: number, y: number, z: number) => number
/** Put mesh edges exactly on the lines f = level. */
export function crease(m: Mesh, f: Field, levels: number[]): Mesh {
  for (const l of levels) { const c = cut(m, (x, y, z) => f(x, y, z) - l); m = join(c.inside, c.outside) }
  return m
}
/** Move every point inwards along the skin's normal. */
export const press = (m: Mesh, depth: Field): Mesh => {
  const p = m.p.slice()
  for (let k = 0; k < p.length; k += 3) { const d = depth(m.p[k], m.p[k + 1], m.p[k + 2]); for (let c = 0; c < 3; c++) p[k + c] -= m.n[k + c] * d }
  return { p, n: m.n, i: m.i }
}
/** Welded geometry whose folds stay crisp above `angle`. */
export function finish(m: Mesh, angle = 0.5) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setIndex(m.i)
  const w = mergeVertices(g, 2e-5), ix = w.index!.array, keep: number[] = []
  for (let k = 0; k < ix.length; k += 3) if (ix[k] !== ix[k + 1] && ix[k + 1] !== ix[k + 2] && ix[k] !== ix[k + 2]) keep.push(ix[k], ix[k + 1], ix[k + 2])
  w.setIndex(keep); return mergeVertices(toCreasedNormals(w, angle), 1e-5)
}

/** Straight lines through [v, value] pairs, flat beyond the ends. */
export const line = (p: [number, number][]) => (v: number) => { for (let i = 1; i < p.length; i++) if (v <= p[i][0]) { const t = Math.max(0, (v - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t } return p[p.length - 1][1] }
/** Section of a box member at one station: underside, top, and its two sides (a nearer the centre line or the rear, b further out or forward). */
export interface Section { at: number; lo: number; hi: number; a: number; b: number }
/**
 * Closed box member with rounded corners (7 mm) and a shallow bead (3.5 mm) at half height along both sides, open at its ends.
 * along 'x': `at` is x and a, b are z. along 'z': `at` is z and a, b are x. Stations may run either way; put one at every bend.
 * Works for the right side; use `mirror` from geo/body for the left.
 */
export function box(along: 'x' | 'z', stations: Section[], bead: (at: number) => boolean = () => true, r0 = 0.007): Mesh {
  const st = [...stations].sort((p, q) => q.at - p.at), depth = (v: number, at: number) => (bead(at) ? 0.0035 * Math.max(0, 1 - Math.abs(v - 0.5) / 0.14) : 0), side = [0.25, 0.42, 0.5, 0.58, 0.75]
  const rows = st.map(({ at, lo, hi, a, b }): V3[] => {
    const r = Math.min(r0, (hi - lo) / 3, (b - a) / 3), out: V3[] = [], put = (w: number, y: number) => out.push(along === 'x' ? [at, y, w] : [w, y, at])
    const arc = (w: number, y: number, from: number) => { for (let i = 0; i <= 3; i++) { const t = from + (i * Math.PI) / 6; put(w + Math.cos(t) * r, y + Math.sin(t) * r) } }
    arc(b - r, lo + r, -Math.PI / 2); for (const v of side) put(b - depth(v, at), lo + (hi - lo) * v)
    arc(b - r, hi - r, 0); for (const v of [0.33, 0.66]) put(b - (b - a) * v, hi)
    arc(a + r, hi - r, Math.PI / 2); for (const v of [...side].reverse()) put(a + depth(v, at), lo + (hi - lo) * v)
    arc(a + r, lo + r, Math.PI); for (const v of [0.33, 0.66]) put(a + (b - a) * v, lo)
    return out
  })
  const n = rows[0].length, m: Mesh = { p: rows.flat(2), n: rows.flat().flatMap(() => [0, 1, 0]), i: [] }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n), c = a + n, d = b + n; along === 'x' ? m.i.push(a, c, b, b, c, d) : m.i.push(a, b, c, b, d, c) }
  return m
}
/** Cut chart holes into a member, s 1 = right, -1 = left. Points Honda gives for the other side only are skipped. The member's face must lie at the printed height there. */
export function chartHoles(m: Mesh, ids: ChartId[], s: 1 | -1): Mesh {
  for (const id of ids) {
    const c: { side: string; d: number } = CHART[id]; if (c.side !== 'both' && (c.side === 'R') !== s > 0) continue
    m = hole(m, chartAt(id, s), c.d / 2)
  }
  return m
}
/** Round hole seen from above or below; r in mm. Only faces within 12 mm of its height are cut. */
export function hole(m: Mesh, [hx, hy, hz]: V3, mm: number): Mesh {
  const r = mm / 1000, f: Field = (x, y, z) => Math.max(Math.hypot(x - hx, z - hz) - r, Math.abs(y - hy) - 0.012), off = (x: number, z: number) => Math.abs(Math.hypot(x - hx, z - hz) - r)
  m = refine(m, (x, y, z) => off(x, z) < 0.011 && Math.abs(y - hy) < 0.014, 1); m = refine(m, (x, y, z) => off(x, z) < 0.005 && Math.abs(y - hy) < 0.014, 2)
  return cut(crease(m, f, [0.0015]), f).outside
}
/** For tests: how far a chart hole is from being a whole ring of metal of the right size at the right place. */
export function ringOf(m: Mesh, id: ChartId, s: 1 | -1) {
  const [x, y, z] = chartAt(id, s), r = (CHART[id] as { d: number }).d / 2000, on: number[] = []; let inside = 0
  for (let k = 0; k < m.p.length; k += 3) { if (Math.abs(m.p[k + 1] - y) > 0.003) continue; const q = Math.hypot(m.p[k] - x, m.p[k + 2] - z); if (q < r - 2e-4) inside++; else if (q < r + 2e-4) on.push(Math.atan2(m.p[k + 2] - z, m.p[k] - x)) }
  on.sort((a, b) => a - b)
  return { inside, count: on.length, gap: on.length ? Math.max(...on.map((a, i) => (i ? a - on[i - 1] : a + 2 * Math.PI - on[on.length - 1]))) : 9 }
}
/** One spot weld: a shallow dimple 5.5 mm across, facing +y. Drawn as instances. */
export const weldShape = () => new THREE.SphereGeometry(0.00275, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.25, 1)
export interface Weld { at: V3; n: V3 }
const UP = new THREE.Vector3(0, 1, 0)
/** Instance matrices for a set of welds; `s` -1 mirrors them to the left. */
export const weldMatrices = (w: Weld[], s: 1 | -1 = 1) => w.map(({ at, n }) => new THREE.Matrix4().compose(new THREE.Vector3(at[0], at[1], at[2] * s), new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(n[0], n[1], n[2] * s).normalize()), new THREE.Vector3(1, 1, 1)))
/** Welds every 45 mm along a straight flange. */
export function weldRow(a: V3, b: V3, n: V3, step = 0.045): Weld[] { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = Math.max(1, Math.round(l / step)); return Array.from({ length: k }, (_, i) => { const t = (i + 0.5) / k; return { at: a.map((v, c) => v + (b[c] - v) * t) as V3, n } }) }

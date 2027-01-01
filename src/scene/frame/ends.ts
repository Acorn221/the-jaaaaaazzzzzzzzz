/**
 * Roof and tail of the bare body: windscreen header, roof bows, rear header, tailgate frame, and rear panel. The front end is in bay/nose.ts.
 * Which members there are, and roughly where, comes from Honda's body-in-white picture (433 x 272 pixels). Sections and exact places are EST, held under the skin:
 * the roof lining leaves 20 mm for the bows.
 */
import { cut, join, mirror, openingAt, tailFace, topY, type Mesh } from '../../geo/body'
import { crease, hole, weldRow, type Field, type Weld } from './mesh'
import type { V3 } from './layout'

const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
/** Sheet through rows of points, facing the way `up` says at its middle. */
function sheet(rows: V3[][], face: V3): Mesh {
  const w = rows[0].length, m: Mesh = { p: rows.flat(2), n: rows.flat().flatMap(() => face), i: [] }
  const a = rows[rows.length >> 1][w >> 1], b = rows[(rows.length >> 1) + 1][w >> 1], c = rows[rows.length >> 1][(w >> 1) + 1], u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i])
  const flip = (u[1] * v[2] - u[2] * v[1]) * face[0] + (u[2] * v[0] - u[0] * v[2]) * face[1] + (u[0] * v[1] - u[1] * v[0]) * face[2] < 0
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < w - 1; j++) { const A = i * w + j, B = A + w; flip ? m.i.push(A, A + 1, B, B, A + 1, B + 1) : m.i.push(A, B, A + 1, B, B + 1, A + 1) }
  return m
}
/** Half width of the roof between its side rails. */
const HALF = 0.488
/** Hat-section bow across the roof: glue flanges just under the skin, the middle hanging `deep` below it. `x` gives its centre line. */
function bow(x: (z: number) => number, wide: number, deep: number, half = HALF): Mesh {
  const f = Math.min(0.012, wide * 0.22), s: [number, number][] = [[-wide / 2, 0.003], [-wide / 2 + f, 0.003], [-wide / 2 + f + 0.005, deep], [0, deep], [wide / 2 - f - 0.005, deep], [wide / 2 - f, 0.003], [wide / 2, 0.003]]
  return sheet(range(-half, half, 44).map(z => s.map(([dx, d]): V3 => { const X = x(z) + dx; return [X, topY(X, z) - d, z] })), [0, 1, 0])
}
const across = (m: Mesh, x: (z: number) => number, deep: number, zs: number[], r: number) => zs.reduce((q, z) => hole(q, [x(z), topY(x(z), z) - deep, z], r), m)
/** Rear edge of the windscreen opening on the roof, 12 mm behind the glass. */
const screen = (z: number) => 0.318 + 0.1 * z * z
export function roof() {
  const front = (z: number) => screen(z) - 0.034, tail = (z: number) => -1.42 + 0.12 * z * z, mid = () => -0.285
  const zs = [-0.4, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.4], welds: Weld[] = []
  for (const [x, w] of [[front, 0.07], [mid, 0.09], [tail, 0.07]] as const) for (const d of [-1, 1]) for (const z of range(-0.44, 0.44, 19)) { const X = x(z) + d * (w / 2 - 0.006); welds.push({ at: [X, topY(X, z) - 0.0045, z], n: [0, -1, 0] }) }
  return { header: across(bow(front, 0.07, 0.017), front, 0.017, zs, 7), bowB: across(bow(mid, 0.09, 0.017), mid, 0.017, zs, 6), bows: join(bow(() => -0.66, 0.04, 0.013), bow(() => -1.04, 0.04, 0.013)), rearHeader: across(bow(tail, 0.07, 0.017), tail, 0.017, zs.slice(1, -1), 8), welds }
}

/**
 * Inner sheet of the tailgate ring. The painted channel (geo/body.ts, solved from photos) is the outer sheet and ends in a lip 18 mm forward of the opening; this one is welded to that lip and closes the box behind
 * the channel. It stays outboard of the opening and at most 55 mm under the tail's surface, which is the room the boot trim leaves. Section EST.
 */
export const RING = { lip: 0.0175, deep: 0.0535, wide: 0.058 }
export function gateFrame() {
  const ts = range(-Math.PI / 2, Math.PI / 2, 60), rows = ts.map(t => {
    const [x, y, z] = openingAt(t), c = Math.cos(t), s = Math.sin(t), out = 1 - 0.55 * Math.max(0, s)
    const at = (r: number, deep: number): V3 => {
      const Y = y + s * r * (s < 0 ? 0.35 : 1), Z = z + c * r * out, X = tailFace(Math.min(Y, 1.35), Math.min(Z, 0.52)) + deep
      return [X, Y > 1.2 ? Math.min(Y, topY(X, Math.min(Z, 0.5)) - 0.022) : Y, Z] }
    const { lip, deep, wide: w } = RING, a = at(0.002, deep)
    return [[Math.min(x + lip - 0.012, a[0]), a[1], a[2]] as V3, [Math.min(x + lip, a[0]), a[1], a[2]] as V3, at(0.006, deep - 0.002), at(0.012, deep), at(0.3 * w, deep), at(0.36 * w, deep - 0.004), at(0.64 * w, deep - 0.004), at(0.7 * w, deep), at(w, deep)]
  })
  const m = sheet(rows, [-1, 0, 0]), welds = ts.filter((_, i) => i % 2 && i > 3 && i < 58).map((_, k) => { const p = rows[k * 2 + 5]; return { at: p[7].map((v, i) => (v + p[8][i]) / 2) as V3, n: [-1, 0, 0] as V3 } })
  return { mesh: join(m, mirror(m)), welds: [...welds, ...welds.map(({ at, n }) => ({ at: [at[0], at[1], -at[2]] as V3, n }))] }
}
/** Panel across the tail under the tailgate, from its sill down to the boot floor, with one long bead and two vents. */
export function rearPanel() {
  const zs = range(-0.6, 0.6, 60), prof: [number, number][] = [[-1.806, 0.592], [-1.796, 0.584], [-1.792, 0.56], [-1.792, 0.53], [-1.786, 0.524], [-1.786, 0.488], [-1.792, 0.482], [-1.79, 0.44], [-1.782, 0.426], [-1.76, 0.42], [-1.72, 0.42]]
  let m = sheet(zs.map(z => prof.map(([x, y]): V3 => [y > 0.421 ? Math.min(x + 0.16 * Math.max(0, Math.abs(z) - 0.25) ** 2, tailFace(y, z) + 0.063) : x, y, z])), [-1, 0, 0])
  for (const s of [-1, 1]) { const f: Field = (_, y, z) => Math.max(Math.abs(z - s * 0.47) - 0.045, Math.abs(y - 0.506) - 0.014); m = cut(crease(m, f, [0.003]), f).outside }
  return { mesh: m, welds: weldRow([-1.74, 0.4203, -0.58], [-1.74, 0.4203, 0.58], [0, 1, 0]) }
}

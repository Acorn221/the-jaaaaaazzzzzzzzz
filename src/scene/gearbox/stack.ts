/** Where each part goes when the gearbox is pulled apart. Order along each shaft follows the manual's drawings (see items.ts). */
import * as THREE from 'three'
import type { Off } from './Bit'
import type { ItemId } from './items'

/** Extent along z of some geometries, each drawn `at` further along the shaft. */
export function span(geos: THREE.BufferGeometry[], at = 0): [number, number] {
  let lo = Infinity, hi = -Infinity
  for (const g of geos) { g.computeBoundingBox(); lo = Math.min(lo, g.boundingBox!.min.z); hi = Math.max(hi, g.boundingBox!.max.z) }
  return [lo + at, hi + at]
}
export type Piece = [ItemId, [number, number]]
/** Slides that part every piece from its neighbour by `gap`: `front` is listed from the shaft towards the clutch, `rear` from the shaft away from it. */
export function stack(shaft: [number, number], front: Piece[], rear: Piece[], gap = 0.009) {
  const off: Partial<Record<ItemId, number>> = {}
  let hi = shaft[1], lo = shaft[0]
  for (const [id, [a, b]] of front) { off[id] = hi + gap - a; hi += gap + b - a }
  for (const [id, [a, b]] of rear) { off[id] = lo - gap - b; lo -= gap + b - a }
  /** What is really drawn, from the clutch end outwards: sorted by where each piece ends up, not by the lists above. */
  const seen = [...front, ...rear].map(([id, [a, b]]) => [id, (a + b) / 2 + off[id]!] as const).sort((p, q) => q[1] - p[1]).map(p => p[0])
  return { off, lo, hi, seen }
}
/** Groups: the clutch housing leaves the engine first, then the shafts side by side, then the transmission housing beyond the longest of them. */
export const APART = { bell: [0, 0, -0.33], reverse: [0.14, -0.1, -0.4], main: [0.03, 0.17, -0.53], counter: [0, -0.02, -0.53], rods: [0.19, 0.3, -0.6], diff: [-0.16, -0.27, -0.5], rear: [0, 0, -1.4] } satisfies Record<string, Off>

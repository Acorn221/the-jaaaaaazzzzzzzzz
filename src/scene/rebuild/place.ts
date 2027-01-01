import type { PartRef } from '../../data/rebuild'
import type { V3 } from '../../ui/rebuild/logic'

/* Where parts go when they come off. Boxes and directions are in car axes. Pure, so that it can be tested. */
export type Box = [number, number, number, number, number, number]
export const joinBox = (l: Box[]): Box => l.reduce((a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])])
export const shift = (b: Box, o: V3): Box => [b[0] + o[0], b[1] + o[1], b[2] + o[2], b[3] + o[0], b[4] + o[1], b[5] + o[2]]
const CORNERS = [0, 1, 2, 3, 4, 5, 6, 7]
/** Reach of a box along a direction, lowest and highest. */
export function along(b: Box, d: V3): [number, number] {
  let lo = Infinity, hi = -Infinity
  for (const k of CORNERS) { const v = b[k & 1 ? 3 : 0] * d[0] + b[k & 2 ? 4 : 1] * d[1] + b[k & 4 ? 5 : 2] * d[2]; lo = Math.min(lo, v); hi = Math.max(hi, v) }
  return [lo, hi]
}
/** Whether two boxes share space when looked at along a direction. */
export function inLine(a: Box, b: Box, d: V3, e = 0.0015) {
  const k = Math.abs(d[0]) > 0.7 ? 0 : Math.abs(d[1]) > 0.7 ? 1 : 2
  return [0, 1, 2].every(i => i === k || (a[i] < b[i + 3] - e && b[i] < a[i + 3] - e))
}
export interface Unit { ids: PartRef[]; dir: V3; box: Box; /** Clears nothing, only its own hole. */ loose?: boolean }
/**
 * How far each unit travels: clear of whatever stays, then in a row with a gap, the outermost furthest.
 * `rest`: boxes of what stays. Units are given innermost first.
 */
export function travel(units: Unit[], rest: Box[], gap = 0.012): number[] {
  const at: { box: Box; dir: V3 }[] = []
  return units.map(u => {
    const [lo, hi] = along(u.box, u.dir), same = (d: V3) => d[0] * u.dir[0] + d[1] * u.dir[1] + d[2] * u.dir[2] > 0.9
    let far = u.loose ? (hi - lo) * 1.2 + 0.03 : gap
    if (!u.loose) for (const r of rest) if (inLine(u.box, r, u.dir)) far = Math.max(far, along(r, u.dir)[1] - lo + gap)
    for (const p of at) if (same(p.dir) && inLine(u.box, p.box, u.dir)) far = Math.max(far, along(p.box, u.dir)[1] - lo + gap)
    at.push({ box: shift(u.box, [u.dir[0] * far, u.dir[1] * far, u.dir[2] * far]), dir: u.dir })
    return far
  })
}
/** Lays parts out in a row along `d`, the first one furthest that way. Returns each one's shift along `d`; the row's middle stays where the parts' middle was. */
export function row(boxes: Box[], d: V3, gap = 0.012): number[] {
  let edge = 0; const off = boxes.map(b => { const [lo, hi] = along(b, d), o = edge - hi; edge -= hi - lo + gap; return o })
  const all = boxes.map(b => along(b, d)), mid = (Math.min(...all.map(a => a[0])) + Math.max(...all.map(a => a[1]))) / 2, now = edge / 2 + gap / 2
  return off.map(o => o + mid - now)
}
/** Two columns of labels that do not overlap: each goes to the nearer side, in order of height, at least `step` apart. */
export function columns(at: { key: string; x: number; y: number }[], left: number, right: number, top: number, bottom: number, step: number) {
  const out = new Map<string, { x: number; y: number; side: -1 | 1 }>(), sorted = [...at].sort((a, b) => a.y - b.y)
  // parts beside each other: the left ones to the left. Parts in one stack: turn and turn about
  const xs = at.map(p => p.x).sort((a, b) => a - b), apart = xs.length > 1 && xs[xs.length - 1] - xs[0] > 50, half = new Set([...at].sort((a, b) => a.x - b.x).slice(0, Math.ceil(at.length / 2)).map(p => p.key))
  for (const side of [-1, 1] as const) {
    const l = sorted.filter((p, i) => ((apart ? !half.has(p.key) : i % 2) ? 1 : -1) === side), y = l.map(p => p.y)
    for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + step)
    const over = (y[y.length - 1] ?? 0) - bottom; if (over > 0) { y[y.length - 1] -= over; for (let i = y.length - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] - step) }
    const under = top - (y[0] ?? top); if (under > 0) { y[0] += under; for (let i = 1; i < y.length; i++) y[i] = Math.max(y[i], y[i - 1] + step) }
    l.forEach((p, i) => out.set(p.key, { x: side < 0 ? left : right, y: y[i], side }))
  }
  return out
}

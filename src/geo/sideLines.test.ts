import { describe, expect, it } from 'vitest'
import { LINES, OUTLINES, stations, STRIPS, type Loop, type P2 } from './sideLines'

const round = (p: P2[]) => { let t = 0; const n = p.length; for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], c = p[(i + 2) % n], x = b[0] - a[0], y = b[1] - a[1], u = c[0] - b[0], v = c[1] - b[1]; t += Math.atan2(x * v - y * u, x * u + y * v) } return t / (2 * Math.PI) }
const crossings = (p: P2[]) => { const n = p.length, s = (a: P2, b: P2, c: P2) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let k = 0
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) { if (!i && j === n - 1) continue; const a = p[i], b = p[i + 1], c = p[j], d = p[(j + 1) % n]; if (s(a, b, c) * s(a, b, d) < 0 && s(c, d, a) * s(c, d, b) < 0) k++ } return k }
/** Longest side of the box round some points. */
const size = (p: P2[]) => Math.max(...[0, 1].map(k => Math.max(...p.map(q => q[k])) - Math.min(...p.map(q => q[k]))))

describe('lines of the side', () => {
  for (const [name, l] of Object.entries(LINES)) it(`${name} goes round once and never crosses itself`, () => { const p = stations(l, l.runs.map(() => 40), 8).map(q => q.p).filter((q, i, a) => { const b = a[(i + 1) % a.length]; return Math.hypot(q[0] - b[0], q[1] - b[1]) > 1e-6 }); expect(round(p)).toBeCloseTo(1, 3); expect(crossings(p)).toBe(0) })
  it('keeps each outline as long as it was traced', () => { for (const [k, w] of [['frontDoor', 1.162], ['rearDoor', 1.161], ['band', 2.298], ['frontGlass', 0.861], ['rearGlass', 0.61], ['sail', 0.201], ['quarter', 0.295]] as const) expect(Math.abs(size(OUTLINES[k]) - w), `${k} ${size(OUTLINES[k])}`).toBeLessThan(0.03) })
  it('keeps the strips along the band', () => { for (const [k, f] of Object.entries(STRIPS) as [string, (d: number) => Loop][]) for (const d of [-0.001, 0.003]) { const p = stations(f(d), f(d).runs.map(() => 10), 6).map(q => q.p); expect(size(p), k).toBeLessThan(1.3); expect(size(p), k).toBeGreaterThan(0.3) } })
})

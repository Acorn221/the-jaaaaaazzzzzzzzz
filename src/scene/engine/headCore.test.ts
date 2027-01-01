import { describe, expect, it } from 'vitest'
import { headCore } from './headCore'
import { CX, CZ, DK, HEAD, OX } from './dims'

describe('cylinder head casting', () => {
  const g = headCore(), ix = g.index!.array, p = g.attributes.position.array
  it('is a closed solid of a believable weight', () => {
    const edges = new Map<number, number>(); let v = 0
    for (let i = 0; i < ix.length; i += 3) {
      const [a, b, c] = [ix[i], ix[i + 1], ix[i + 2]]
      for (const [s, t] of [[a, b], [b, c], [c, a]]) { const k = Math.min(s, t) * 1e7 + Math.max(s, t); edges.set(k, (edges.get(k) ?? 0) + (s < t ? 1 : -1)) }
      const [A, B, C] = [a * 3, b * 3, c * 3]; v += (p[A] * (p[B + 1] * p[C + 2] - p[B + 2] * p[C + 1]) + p[A + 1] * (p[B + 2] * p[C] - p[B] * p[C + 2]) + p[A + 2] * (p[B] * p[C + 1] - p[B + 1] * p[C])) / 6
    }
    expect([...edges.values()].filter(n => n)).toHaveLength(0)
    const kg = (v / 1e6) * 2.7; expect(kg).toBeGreaterThan(6); expect(kg).toBeLessThan(11)
  })
  /** Heights where a vertical line through the casting meets metal or leaves it. Moved a little off the grid's own lines. */
  const line = (x: number, z: number) => { const o: number[] = []
    for (let i = 0; i < ix.length; i += 3) { const [a, b, c] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], x1 = p[b] - p[a], z1 = p[b + 2] - p[a + 2], x2 = p[c] - p[a], z2 = p[c + 2] - p[a + 2], D = x1 * z2 - x2 * z1; if (Math.abs(D) < 1e-9) continue
      const u = ((x - p[a]) * z2 - x2 * (z - p[a + 2])) / D, w = (x1 * (z - p[a + 2]) - (x - p[a]) * z1) / D; if (u >= 0 && w >= 0 && u + w <= 1) o.push(p[a + 1] + u * (p[b + 1] - p[a + 1]) + w * (p[c + 1] - p[a + 1]) - DK) }
    return o.sort((a, b) => a - b) }
  it('has a roof, a water jacket and an oil floor over each bore, as in Fig. 4 of the paper', () => {
    for (const z of CZ) { const h = line(OX + 1.13, z + 0.37); expect(h).toHaveLength(4)
      expect(h[0]).toBeGreaterThan(9); expect(h[1]).toBeGreaterThan(17); expect(h[1]).toBeLessThan(25); expect(h[2]).toBeGreaterThan(49); expect(h[2]).toBeLessThan(56); expect(h[3]).toBeGreaterThan(55); expect(h[3]).toBeLessThan(62) }
  })
  it('keeps metal round the head bolts', () => { const h = line(CX + 58 + 7.3, 80.4); expect(h[0]).toBeLessThan(2); expect(h[1]).toBeGreaterThan(90); expect(h[1]).toBeLessThan(HEAD) })
})

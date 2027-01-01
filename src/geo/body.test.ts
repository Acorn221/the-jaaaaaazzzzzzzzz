import { expect, it } from 'vitest'
import { buildPanels, type Mesh } from './body'
import { CAR } from '../data/spec'
import { GROUND_Y } from '../scene/chassis/wheel/geo'
it('builds a body with the published outside dimensions', () => {
  const t = performance.now(), p = buildPanels(); const ms = performance.now() - t
  const lo = [9, 9, 9], hi = [-9, -9, -9]; let tris = 0
  for (const [k, m] of Object.entries(p) as [string, Mesh][]) {
    expect(m.i.length, k).toBeGreaterThan(30); tris += m.i.length / 3
    expect(m.p.every(Number.isFinite), k).toBe(true)
    m.p.forEach((v, i) => { lo[i % 3] = Math.min(lo[i % 3], v); hi[i % 3] = Math.max(hi[i % 3], v) })
  }
  console.log('ms', ms.toFixed(0), 'tris', tris, 'L', (hi[0] - lo[0]).toFixed(3), 'W', (hi[2] - lo[2]).toFixed(3), 'H above road', (hi[1] - GROUND_Y).toFixed(3))
  expect(Math.abs(hi[0] - lo[0] - CAR.length)).toBeLessThan(0.008)
  expect(Math.abs(hi[2] - lo[2] - CAR.width)).toBeLessThan(0.008)
  // Honda's 1525 mm is taken as road to roof, without the aerial
  expect(Math.abs(hi[1] - GROUND_Y - CAR.height)).toBeLessThan(0.01)
}, 30000) // checks size, not speed: a busy machine can take over 5 s

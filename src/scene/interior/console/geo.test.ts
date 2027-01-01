import { expect, it } from 'vitest'
import { C, consoleGeo, handGeo, leverGeo, PLACE } from './geo'
it('builds clean console geometry', () => {
  let tris = 0
  for (const g of [consoleGeo(), leverGeo(), handGeo()]) for (const [k, m] of Object.entries(g)) {
    if (typeof m === 'number' || !('attributes' in m)) continue
    tris += (m.index ? m.index.count : m.attributes.position.count) / 3
    const n = m.attributes.normal, p = m.attributes.position; let bad = 0
    for (let i = 0; i < p.count; i++) { const l = Math.hypot(n.getX(i), n.getY(i), n.getZ(i)); if (!(l > 0.5 && l < 1.5) || !Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i))) bad++ }
    expect(bad, k).toBe(0)
  }
  console.log('triangles', tris); expect(tris).toBeLessThan(80000)
})

it('stays clear of the folded rear seat', () => {
  const con = consoleGeo(); let rear = 9
  for (const m of Object.values(con)) { m.computeBoundingBox(); rear = Math.min(rear, m.boundingBox!.min.x + PLACE[0]) }
  for (const a of [C.off, C.on]) for (const m of Object.values(handGeo())) if ('attributes' in m) { const g = m.clone().rotateZ(a); g.computeBoundingBox(); rear = Math.min(rear, g.boundingBox!.min.x + C.hand[0] + PLACE[0]) }
  console.log('rearmost x', rear.toFixed(4)); expect(rear).toBeGreaterThan(-0.15) // the seat's front edge sweeps to -0.20
})

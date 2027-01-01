import { describe, expect, it } from 'vitest'
import { FRAME_ITEMS } from '../frame/items'
import { useUI } from '../../store'
import { BOXES } from '../../ui/find/boxes'
import { buildNose } from './nose'
import { bared, FRONT, wanted } from './noseShown'

describe('front steel in the normal car', () => {
  const u = useUI.getState()
  it('shares its cards with the frame view', () => { for (const id of FRONT) expect(id in FRAME_ITEMS, id).toBe(true) })
  it('is not fetched by phones, nor drawn under the shut bonnet, while the car is whole', () => { expect(wanted(u)).toBe(false); expect(bared(u)).toBe(false); expect(wanted({ ...u, selected: 'body' })).toBe(false) })
  it('comes when it is picked, uncovered, pulled apart or the bonnet opens', () => {
    for (const id of FRONT) expect(wanted({ ...u, selected: id as typeof u.selected }), id).toBe(true)
    expect(wanted({ ...u, hidden: ['body'] })).toBe(true); expect(wanted({ ...u, body: 'xray' })).toBe(true); expect(wanted({ ...u, explode: 0.5 })).toBe(true); expect(wanted({ ...u, open: { ...u.open, bonnet: true } })).toBe(true); expect(bared({ ...u, solo: 'ghost' })).toBe(true)
  })
  it('lies in the boxes the finder looks at', () => {
    const g = buildNose(), sets = { frBeam: [g.beam, g.bolts], frSupport: [g.sides, g.cross, g.stay], frPanel: [g.panel], frLampPanel: [g.lamp], frUpperRail: [g.rail] }, out: Record<string, number[]> = {}
    for (const id of FRONT) { const b = [9, 9, 9, -9, -9, -9]
      for (const q of sets[id]) { const p = q.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)]; if (BOXES[id][6] && v[2] < 0) continue; for (const k of [0, 1, 2]) { b[k] = Math.min(b[k], v[k]); b[k + 3] = Math.max(b[k + 3], v[k]) } } }
      out[id] = b.map(x => +x.toFixed(3)) }
    for (const id of FRONT) out[id].forEach((x, k) => expect(Math.abs(x - (BOXES[id][k] as number)), `${id} ${k}`).toBeLessThan(0.003))
  })
})

import { describe, expect, it } from 'vitest'
import { BEAM_BOLTS } from '../scene/bay/nose'
import { HEADS } from '../scene/bay/undertray'
import { LAMP_FIXINGS } from '../scene/body/lamps/mounts'
import { SPOTS } from '../ui/find/spots'
import { FIXINGS } from './fixings'
import { PARTS } from './parts'

describe('clips, screws and bolts', () => {
  it('each holds something the car has', () => { for (const f of FIXINGS) expect(f.holds in PARTS || f.holds in SPOTS, `${f.id} holds ${f.holds}`).toBe(true) })
  it('ids are unique', () => { expect(new Set(FIXINGS.map(f => f.id)).size).toBe(FIXINGS.length) })
  it('sit inside the car and come out along a unit vector', () => {
    for (const f of FIXINGS) { expect(Math.abs(f.at[0]), f.id).toBeLessThan(1.95); expect(f.at[1], f.id).toBeGreaterThan(0.1); expect(Math.abs(f.at[2]), f.id).toBeLessThan(0.95); expect(Math.hypot(...f.out), f.id).toBeCloseTo(1, 2) }
  })
  it('left and right pairs mirror each other', () => {
    const by = new Map(FIXINGS.map(f => [f.id, f]))
    for (const f of FIXINGS) if (f.id.endsWith('-L')) { const r = by.get(f.id.slice(0, -1) + 'R'); if (r) { const d = Math.hypot(f.at[0] - r.at[0], f.at[1] - r.at[1], f.at[2] + r.at[2]); expect(d, f.id).toBeLessThan(0.03) } }
  })
  it('undertray fixings match the heads that are drawn', () => {
    for (const h of HEADS) { const f = FIXINGS.find(f => f.id === h.id)!; expect(f, h.id).toBeTruthy(); expect(f.kind).toBe(h.kind); expect(Math.hypot(...f.at.map((v, i) => v - h.at[i])), h.id).toBeLessThan(0.015) }
  })
  it('headlamp fixings match the bolts that are drawn, and the adjusters are not among them', () => {
    for (const [k, id] of Object.entries({ arm: 'lamp-bracket', rear: 'lamp-rear', under: 'lamp-under', side: 'lamp-side', beam: 'lamp-beam' }) as [keyof typeof LAMP_FIXINGS, string][]) { const f = FIXINGS.find(f => f.id === id + '-R')!; expect(f, id).toBeTruthy(); expect(Math.hypot(...f.at.map((v, i) => v - LAMP_FIXINGS[k].at[i])), id).toBeLessThan(0.002); expect(f.out, id).toEqual(LAMP_FIXINGS[k].out) }
    expect(FIXINGS.filter(f => f.holds === 'headlamps' && f.id.endsWith('-R') && f.id !== 'lamp-beam-R').map(f => f.kind).sort()).toEqual(['bolt', 'bolt', 'bolt', 'screw'])
    expect(FIXINGS.some(f => f.holds === 'headlampAdjusters')).toBe(false)
  })
  it('bumper beam fixings match the bolts that are drawn', () => {
    const own = FIXINGS.filter(f => f.holds === 'frBeam'); expect(own.length).toBe(4)
    for (const [x, y, z] of BEAM_BOLTS) for (const s of [1, -1]) expect(own.some(f => Math.hypot(f.at[0] - x, f.at[1] - y, f.at[2] - s * z) < 0.002), `${y} ${s}`).toBe(true)
  })
  it('a torque always names where it came from', () => { for (const f of FIXINGS) if (f.torque) expect(/manual|Honda/.test(f.evidence.note), f.id).toBe(true) })
})

it('the bumper screws sit inside the wheel arches, never on the paint', () => {
  const own = FIXINGS.filter(f => /^(rear-arch-screw|rear-side-screw|bumper-arch)-/.test(f.id)); expect(own.length).toBe(10)
  for (const f of own) {
    const hub = f.at[0] > 0 ? 1.215 : -1.235, in_ = [hub - f.at[0], 0.285 - f.at[1]], n = Math.hypot(...in_)
    expect((f.out[0] * in_[0] + f.out[1] * in_[1]) / n, f.id).toBeGreaterThan(0.85) // they face the wheel
    expect(Math.abs(f.out[2]), f.id).toBeLessThan(0.3)
  }
})

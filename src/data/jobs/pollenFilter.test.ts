import { describe, expect, it } from 'vitest'
import { TARGETS } from '../../ui/find/targets'
import { POLLEN_FILTER as J } from './pollenFilter'
describe('changing the pollen filter', () => {
  it('names parts and sources that exist', () => { expect(TARGETS.has(J.part)).toBe(true); for (const s of J.steps) { expect(TARGETS.has(s.part), s.part).toBe(true); expect(s.sources.length).toBeGreaterThan(0); for (const k of s.sources) expect(J.sources[k], k).toBeTruthy(); if (s.level !== 'sourced') expect(s.note, s.id).toBeTruthy() } })
  it('moves the car one step at a time and ends with the glovebox shut', () => { let at = 0; for (const s of J.steps) { const to = s.move!.glove; expect(Math.abs(to - at), s.id).toBe(1); at = to } expect(at).toBe(0) })
})

import { expect, test } from 'vitest'
import { guess, lean, meter, move, next, pacer, sharp, start } from './quality'

/** Feed fast stretches every 2.4 s from `t`; returns the time of the climb. */
const climb = (p: ReturnType<typeof pacer>, t: number) => { for (let i = 0; i < 1000; i++, t += 2400) if (p.fast(t)) return t; return Infinity }

test('climbs after 30 s of steady speed, however many times it fell before', () => {
  const p = pacer(); let t = 0
  for (let i = 0; i < 8; i++) { p.slow(t); const up = climb(p, t); expect(up - t).toBeGreaterThanOrEqual(30e3); expect(up - t).toBeLessThan(33e3); t = up + 90e3 }
})
test('does not go back and forth: after a climb that did not last there is no other', () => {
  const p = pacer(), a = climb(p, 0); p.slow(a + 5e3)
  expect(climb(p, a + 5e3)).toBe(Infinity)
})
/** What the meter says over `s` seconds of pictures at `fps`. */
const watch = (m: ReturnType<typeof meter>, from: number, s: number, fps: number, moving: (t: number) => boolean) => { const said: number[] = []; for (let t = from; t < from + s * 1000; t += 1000 / fps) { const x = m(t, moving(t)); if (x) said.push(x) } return said }
test('says nothing about the speed while the view moves, however slow it is', () => {
  const m = meter(); expect(watch(m, 0, 60, 15, () => true)).toEqual([])
  // short rests between two strokes of the hand do not count either
  expect(watch(m, 60e3, 60, 15, t => t % 2000 < 200)).toEqual([])
  expect(watch(m, 120e3, 4, 15, () => false)).toEqual([-1])
})
test('tells slow, fast and in between while the view rests, and starts again after a gap', () => {
  expect(watch(meter(), 0, 4, 30, () => false)).toEqual([-1]); expect(watch(meter(), 0, 4, 60, () => false)).toEqual([1]); expect(watch(meter(), 0, 9, 50, () => false)).toEqual([])
  const m = meter(); expect(watch(m, 0, 2.5, 30, () => false)).toEqual([]); expect(watch(m, 60e3, 2.5, 30, () => false)).toEqual([])
})
test('a reload starts where the page had settled, but a phone always starts light', () => {
  expect(start('high', 'low', false)).toBe('low'); expect(start('high', null, false)).toBe('high'); expect(start('high', 'phone', false)).toBe('high'); expect(start('high', 'x', false)).toBe('high'); expect(start('phone', 'low', true)).toBe('phone')
})
test('a gap in the fast stretches starts the count again', () => {
  const p = pacer(); p.fast(0); expect(p.fast(40e3)).toBe(false)
})
test('phones stay between phone and low, and nothing else drops to phone', () => {
  expect(next('phone', 1, true)).toBe('low'); expect(next('low', 1, true)).toBe('low'); expect(next('phone', -1, true)).toBe('phone')
  expect(next('low', -1, false)).toBe('low'); expect(next('medium', 1, false)).toBe('high'); expect(next('high', 1, false)).toBe('high')
  expect((['phone', 'low', 'medium', 'high'] as const).filter(lean)).toEqual(['phone', 'low'])
})
test('weaker devices start lower, and a browser that tells nothing is not held back', () => {
  const pc = { phone: false, touch: false }
  expect(guess({ phone: true, touch: true, memory: 8, cores: 8 })).toBe('phone'); expect(guess(pc)).toBe('high')
  expect(guess({ ...pc, memory: 8, cores: 4 })).toBe('medium'); expect(guess({ ...pc, memory: 4, cores: 8 })).toBe('medium')
  expect(guess({ ...pc, memory: 2, cores: 4 })).toBe('low'); expect(guess({ phone: false, touch: true })).toBe('medium')
})
test('a phone that proves fast never gets a less sharp picture, and a slow one has something to fall back to', () => {
  expect(sharp('low', true, false)[1]).toBeGreaterThanOrEqual(sharp('phone', true, false)[1]); expect(sharp('phone', true, false)[1]).toBeGreaterThanOrEqual(1.75)
  expect(move('phone', false, -1, true)).toEqual({ tier: 'phone', soft: true }); expect(sharp('phone', true, true)[1]).toBeLessThan(1.5)
  expect(move('phone', true, 1, true)).toEqual({ tier: 'phone', soft: false }); expect(move('phone', false, 1, true).tier).toBe('low'); expect(move('low', false, -1, false)).toEqual({ tier: 'low', soft: false })
})

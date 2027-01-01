import { expect, it } from 'vitest'
import { TAKE } from '../../data/takeoff'
import { doneNext, goTo, jobOf, keep, openJob, placeOf, recall, stopIndex, stops, useTake } from './state'
import { asPage, numbersOf, summary } from './words'

it('keeps the place in a job, each way on its own, and drops what is damaged', () => {
  openJob('headlamp-R'); goTo(0); doneNext(); doneNext()
  expect(stopIndex(useTake.getState())).toBe(2); expect(placeOf(useTake.getState()).done).toHaveLength(2)
  const back = recall(keep(useTake.getState())); expect(back.last).toBe('headlamp-R|off'); expect(back.places['headlamp-R|off']).toEqual(placeOf(useTake.getState()))
  openJob('headlamp-R', 'on'); expect(placeOf(useTake.getState()).done).toEqual([])
  expect(recall('nonsense')).toEqual({ places: {}, last: null })
  expect(recall('{"last":"gone|off","places":{"gone|off":{"at":"x","done":[]},"battery|off":{"at":"battery/nothing","done":["battery/minus",7]}}}')).toEqual({ last: null, places: { 'battery|off': { at: null, done: ['battery/minus'] } } })
  expect(jobOf('battery|sideways')).toBeNull()
})
it('ends on the job page and stops offering to go on', () => {
  openJob('gloveInner'); goTo(0); for (const _ of stops(useTake.getState())) doneNext(); expect(useTake.getState().page).toBe('job'); expect(useTake.getState().last).toBeNull()
})
it('says up front what the way needs', () => {
  const s = summary('headlamp-L', 'off'); expect(s.before).toEqual(['Front bumper']); expect(summary('pollenFilter', 'off').before[0]).toBe('Negative battery lead (airbag parts are near)'); expect(s.hands).toBe(true); expect(s.tools).toEqual(['Clip tool or small flat screwdriver', 'Phillips screwdriver, no. 2', '10 mm spanner', '10 mm socket with an extension (size estimated)']); expect(s.under).toBe(false); expect(s.reach).toBe(true)
  expect(summary('battery', 'off').hands).toBe(false)
})
it('writes a page that stands on its own', () => {
  for (const p of TAKE) for (const way of ['off', 'on'] as const) { const h = asPage(p.id, way); expect(h).not.toMatch(/undefined|null|<script|src=|href=/); expect(h.length).toBeLessThan(24_000); for (const s of p.steps) if (way === 'on' || !s.only) expect(h).toContain((way === 'off' ? s.text : s.fit).replace(/"/g, '&quot;')) }
})
it('gives the same place twice, so that React does not draw without end', () => {
  openJob('battery', 'on'); expect(placeOf(useTake.getState())).toBe(placeOf(useTake.getState()))
})
it('says in words what the picture shows, and nothing twice', () => {
  const h = asPage('headlamp-R', 'off'); expect(h).toContain('2 bolts.'); expect(h).toContain('one at the rear top corner (position estimated)'); expect(h).not.toMatch(/Sourced|Derived|this model/)
  for (const p of TAKE) for (const way of ['off', 'on'] as const) { const page = asPage(p.id, way); for (const m of page.matchAll(/<li><label>.*?<\/li>/gs)) { const l = [...m[0].matchAll(/<small>(.*?)<\/small>/g)].map(x => x[1]); expect(new Set(l).size, m[0]).toBe(l.length) } expect(page.split('Push the centre pin in').length, p.id).toBeLessThan(3) }
})
it('gives the number of each part, for its own side', () => {
  for (const p of TAKE) for (const n of p.num ?? []) expect(numbersOf(p).length, `${p.id}: ${n}`).toBeGreaterThan(0)
  const of = (id: string) => numbersOf(TAKE.find(p => p.id === id)!); expect(of('headlamp-L')).toEqual(["Headlight, left (passenger's side): 33151-SAA-E52"]); expect(of('tailLamp-R')).toEqual(["Rear light, right (driver's side): 33501-SAA-E11"]); expect(of('mirror-R')).toEqual([])
})

import { expect, test } from 'vitest'
import { buildLines } from '../../scene/wiring/view/lines'
import { useUI } from '../../store'
import { aboutWiring, search } from '../find/search'
import { CARDS, warning } from './cards'
import { showWiring, useWiring } from './state'

test('every run has a card, every card has a run, and every plug sits on its own run', () => {
  const l = buildLines(); expect([...new Set(l.map(x => x.id))].sort()).toEqual(Object.keys(CARDS).sort())
  for (const x of l) { expect(x.p.length % 3).toBe(0); expect(x.p.length).toBeGreaterThan(5); expect(x.p.every(Number.isFinite), x.id).toBe(true); if (x.at) { let d = 9; for (let i = 0; i < x.p.length; i += 3) d = Math.min(d, Math.hypot(...x.at.map((v, k) => v - x.p[i + k]))); expect(d, x.id).toBeLessThan(0.08) } }
})
test('an estimate never claims a Honda drawing of this car', () => {
  for (const [id, c] of Object.entries(CARDS)) { if (c.level === 'car') expect(c.how, id).toMatch(/wiring location drawing, right-hand drive Jazz/); else expect(c.how, id).not.toMatch(/wiring location drawing/) }
})
test('search offers the wiring, and earth alone still finds the loom and the battery', () => {
  for (const q of ['wiring', 'loom', 'harness', 'earth point', 'Earth points', 'ground point']) expect(aboutWiring(q), q).toBe(true)
  for (const q of ['earth', 'battery', 'fuse box', 'windscreen']) expect(aboutWiring(q), q).toBe(false)
  expect(search('earth').map(h => h.id)).toEqual(['loom', 'battery']) // as before this view
})
test('fixings and wiring are never on together', () => {
  useUI.getState().set({ fixings: true }); showWiring(true); expect(useUI.getState().fixings).toBe(false); expect(useWiring.getState().on).toBe(true)
  useUI.getState().set({ fixings: true }); expect(useWiring.getState().on).toBe(false)
})
test('airbag parts carry the airbag warning', () => { expect(Object.entries(CARDS).filter(([, c]) => c.srs).map(([id]) => id).sort()).toEqual(['console plug', 'crash sensor left', 'crash sensor right', 'seat airbag left', 'seat airbag right', 'seat buckle left', 'seat buckle right', 'tensioner left', 'tensioner right']) })
test('every card not from a Honda drawing of this car says it is not for electrical work', () => { for (const [id, c] of Object.entries(CARDS)) { expect(warning(c).includes('Do not use this route for electrical work.'), id).toBe(c.level !== 'car'); expect(warning(c).includes('airbag'), id).toBe(!!c.srs) } })
test('cards stay short: one line for the source, no reasons', () => { for (const [id, c] of Object.entries(CARDS)) { expect(c.how.length, id).toBeLessThan(75); expect(c.how.split('. ').length, id).toBe(1); expect(c.way.length, id).toBeLessThan(190) } })
test('cables that stay live and fans that start by themselves say so first', () => {
  for (const id of ['battery to box', 'battery to starter']) expect(warning(CARDS[id]), id).toMatch(/^Always live, even with the key out, and no fuse protects it: take the negative battery lead off first\./)
  expect(warning(CARDS['alternator cable'])).toMatch(/^Always live, even with the key out: take the negative battery lead off first\. .*electrical work/)
  for (const id of ['radiator fan', 'condenser fan']) expect(warning(CARDS[id]), id).toMatch(/^The fan can start by itself\. Keep your hands clear\. .*electrical work/)
})

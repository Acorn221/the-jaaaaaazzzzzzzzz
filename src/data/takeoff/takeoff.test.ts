import { expect, it } from 'vitest'
import { FIXINGS, type Fixing } from '../fixings'
import { TARGETS } from '../../ui/find/targets'
import { fixing, NOT_HERE, partsFor, route, SOURCES, stateAt, TAKE, tally } from './index'
import { HAS_WAY } from './list'
import type { TakePart } from './types'

const all = TAKE.map(p => [p.id, p] as const)
/** Marks that hold a part, on its own side only */
const holding = (p: TakePart, l: Fixing[] = FIXINGS) => l.filter(f => [f.holds, ...(f.also ?? [])].some(h => p.holds.includes(h)) && (!p.side || (p.side === 'right') === f.at[2] > 0))

it('has a way for every part: no circles, nothing unknown, and each part after what is in front of it', () => {
  expect(new Set(TAKE.map(p => p.id)).size).toBe(TAKE.length)
  for (const [id, p] of all) {
    const way = partsFor(id); expect(way[way.length - 1]).toBe(p)
    way.forEach((q, i) => { for (const f of q.first) expect(way.slice(0, i).map(x => x.id), `${f} before ${q.id}`).toContain(f) })
    const keys = route(id, 'off').map(s => s.key); expect(new Set(keys).size).toBe(keys.length)
    expect(route(id, 'on').filter(s => !s.only).map(s => s.key)).toEqual([...keys].reverse())
  }
})
it('names only marks, cards and sources that exist', () => {
  for (const [id, p] of all) {
    expect(TARGETS.has(p.card), `${id}: card ${p.card}`).toBe(true); for (const h of p.holds) expect(TARGETS.has(h), h).toBe(true)
    for (const s of p.steps) {
      for (const f of s.fix ?? []) expect(fixing(f), `${id}/${s.id}: ${f}`).toBeTruthy()
      for (const o of s.off ?? []) expect(TARGETS.has(o.of), o.of).toBe(true)
      expect(s.sources.length, `${id}/${s.id}`).toBeGreaterThan(0); for (const k of s.sources) expect(SOURCES[k], k).toBeTruthy()
      if (s.off) expect(s.out, `${id}/${s.id} leaves the car but says no way out`).toBeTruthy()
      expect(s.look || s.fix?.length, `${id}/${s.id} has nothing to look at`).toBeTruthy()
    }
  }
  for (const [card, to] of Object.entries(HAS_WAY)) expect(TAKE.find(p => p.id === to)?.card).toBe(card)
  expect(new Set(TAKE.map(p => p.card))).toEqual(new Set(Object.keys(HAS_WAY)))
})
it('undoes every mark that holds a part, once', () => {
  for (const [id, p] of all) {
    const mine = p.steps.flatMap(s => s.fix ?? []); expect(new Set(mine).size, id).toBe(mine.length)
    const way = route(id, 'off').flatMap(s => s.fix ?? []); expect(new Set(way).size, id).toBe(way.length)
    for (const f of holding(p)) if (!p.leave?.[f.id]) expect(mine, `${id}: ${f.id} still holds it`).toContain(f.id)
    for (const k of Object.keys(p.leave ?? {})) expect(fixing(k), k).toBeTruthy()
  }
})
/* The totals are the sources' own: Honda's manual, a UK owner for the clips under the front bumper. When a new mark arrives, name it in its step and lower `more`. */
it('counts as many fixings as the sources do, marked or not', () => {
  expect(Object.fromEntries(tally(route('gloveInner', 'off')))).toEqual({ nut: 1, clip: 6 }); expect(Object.fromEntries(tally(route('battery', 'off')))).toEqual({ nut: 4 })
  expect(Object.fromEntries(tally(route('frontBumper', 'off')))).toEqual({ nut: 1, clip: 8, screw: 4 })
  expect(Object.fromEntries(tally(route('headlamp-R', 'off')))).toEqual({ nut: 1, clip: 8, screw: 5, bolt: 4 })
  expect(Object.fromEntries(tally(route('rearBumper', 'off')))).toEqual({ bolt: 2, screw: 8, clip: 2 })
  expect(Object.fromEntries(tally(route('tailLamp-L', 'off')))).toEqual({ bolt: 2, screw: 9, clip: 2, nut: 5 })
})
it('keeps doors open and parts off in both directions', () => {
  const s = stateAt('headlamp-R', 'headlamp-R/off'); expect(s.open).toEqual(['bonnet']); expect(s.off.map(o => o.of)).toEqual(['frontBumper', 'headlamps'])
  expect(stateAt('frontBumper', 'frontBumper/bonnet')).toEqual({ open: ['bonnet'], off: [], glove: 0 })
  expect(stateAt('pollenFilter', 'pollenFilter/tray-out').glove).toBe(2)
})
it('names what is off by what came off', () => {
  const off = (at: string) => stateAt(at.split('/')[0], at).off.map(o => o.label ?? o.of)
  expect(off('coils/rear')).toContain('front 4 coils'); expect(off('coils/rear')).not.toContain('coils')
  expect(off('cowlCover/front')).toContain('rubber seal')
})
it('gives no steps for dangerous work', () => {
  const shut = new Set(NOT_HERE.flatMap(n => n.cards)); for (const p of TAKE) for (const s of p.steps) for (const o of s.off ?? []) expect(shut.has(o.of), o.of).toBe(false)
  for (const n of NOT_HERE) expect(n.cards.some(c => TARGETS.has(c)), n.id).toBe(true)
})
it('starts every job with the key out, and work near an airbag with the battery off', () => {
  // only the mirrors have one step before it: the windows need the key to close
  const shut = (id: string) => (id.startsWith('mirror-') ? 1 : 0), keys = (id: string) => route(id, 'off').map(s => s.key)
  for (const [id] of all) { expect(keys(id)[shut(id)]).toBe('ready/key'); expect(keys(id).includes('glassUp/up'), id).toBe(shut(id) === 1); if (shut(id)) expect(keys(id)[0]).toBe('glassUp/up') }
  // the front sensors sit behind the bumper below the headlights, the side ones and the belt tensioners at the foot of the centre pillars
  for (const [id] of all) { const k = route(id, 'off').map(s => s.key.split('/')[1]), near = !/^(rearBumper|tailLamp|battery|coils|cowlCover|wiperMotor)/.test(id), wipers = /^(cowlCover|wiperMotor)$/.test(id); expect(k.includes('minus'), id).toBe(near || wipers || id === 'battery'); if (wipers) { expect(k.indexOf('minus')).toBeLessThan(k.indexOf('arms')); expect(route(id, 'off').find(s => s.id === 'minus')!.tipOff).toMatch(/our advice/); const on = route(id, 'on').map(s => s.id); expect(on.indexOf('park')).toBe(on.indexOf('arms') - 1); expect(route(id, 'off').find(s => s.id === 'arms')!.warnings?.join()).toMatch(/pocket/) }; if (near) { const w = route(id, 'off').find(s => s.id === 'minus')!; expect(w.text).toMatch(/3 minutes/); expect(w.warnOff?.join()).toMatch(/yellow/); expect(k.indexOf('minus')).toBe(2 + shut(id)) } }
  for (const id of ['gloveInner', 'pollenFilter', 'doorTrim-R', 'mirror-L']) { const k = route(id, 'off').map(s => s.key); expect(k.slice(shut(id), 3 + shut(id))).toEqual(['ready/key', 'lead/bonnet', 'lead/minus']); expect(route(id, 'on').map(s => s.key).filter(x => x !== 'glassUp/up').slice(-3)).toEqual(['lead/minus', 'lead/bonnet', 'ready/key']) }
})
it('has the lights tried after they are plugged in and before the bumper covers them', () => {
  for (const [id, bumper] of [['headlamp-R', 'frontBumper'], ['headlamp-L', 'frontBumper'], ['tailLamp-R', 'rearBumper'], ['tailLamp-L', 'rearBumper']]) {
    const k = route(id, 'on').map(s => s.key), i = k.indexOf(`${id}/try`); expect(k[i - 1]).toBe(`${id}/plugs`); expect(k.findIndex(x => x.startsWith(bumper))).toBeGreaterThan(i); expect(k[k.length - 1]).toBe('ready/key')
    expect(route(id, 'off').some(s => s.only)).toBe(false); expect(stateAt(id, `${id}/try`).off.map(o => o.of)).toEqual([bumper])
  }
})
it('says light, as the rest of the page does', () => {
  for (const [, p] of all) for (const s of [p.name, p.pair ?? '', ...p.keep, ...p.buy, ...p.check, ...p.unknown, ...p.steps.flatMap(x => [x.text, x.fit, x.tip ?? '', x.tipOff ?? '', ...(x.warnings ?? []), ...(x.plugs ?? [])])]) expect(s).not.toMatch(/\b(head)?lamps?\b/i)
})

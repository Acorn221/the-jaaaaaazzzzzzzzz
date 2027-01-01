import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useUI } from '../../store'
import { TARGETS } from '../find/targets'
import { OLD } from './ageing'
import { answers, PROBLEMS } from './match'
import { askAgeing, flipAgeing, openWrong, setAgeing, useAgeing, useWrong } from './state'
import { PLAIN, ROUGH } from './wrong.test'

const KEY = 'jazz-ageing'
/** A browser's storage with this in it, and the page as it starts there */
const fresh = async (kept: Record<string, string>) => {
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => { kept[k] = v }, removeItem: (k: string) => { delete kept[k] } }); vi.resetModules()
  const state = await import('./state'), entry = await import('./Entry'), rows = await import('./Rows')
  return { state, card: (id: string) => renderToStaticMarkup(createElement(entry.Ages, { id })), ages: (id: string) => renderToStaticMarkup(createElement(rows.Ages, { id })), groups: () => renderToStaticMarkup(createElement(rows.Groups, { pick: () => {} })) }
}
afterEach(() => { vi.unstubAllGlobals(); useAgeing.setState({ on: false, asked: null }); useWrong.setState({ open: null, small: null }); useUI.getState().set({ selected: null, focus: null }) })

describe('what ages is shown only to those who ask', () => {
  it('is off at first, and off says nothing on any card or in the list of faults', async () => {
    const p = await fresh({}); expect(p.state.useAgeing.getState().on).toBe(false)
    for (const o of OLD) if (o.card) expect(p.card(o.card), o.card).toBe('')
    expect(p.groups()).not.toMatch(/Old rubber/); expect(p.groups()).toMatch(/Coolant leak/)
  })
  it('is remembered, on and off', async () => {
    const kept: Record<string, string> = {}, a = await fresh(kept); a.state.flipAgeing(); expect(kept[KEY]).toBe('on'); expect(a.state.useWrong.getState().open).toBe('old')
    const b = await fresh(kept); expect(b.state.useAgeing.getState().on).toBe(true); expect(b.groups()).toMatch(/Old rubber and plastic/)
    expect(b.ages('radiator')).toMatch(/What ages here.*Turn off.*Radiator hoses/); expect(b.ages('radio')).toBe('')
    b.state.flipAgeing(); expect(KEY in kept).toBe(false); expect((await fresh(kept)).state.useAgeing.getState().on).toBe(false)
  })
  it('closes the list when switched off, and leaves an answer page open', () => {
    flipAgeing(); flipAgeing(); expect(useWrong.getState().open).toBeNull()
    setAgeing(true); openWrong('coolant-leak'); flipAgeing(); expect(useWrong.getState().open).toBe('coolant-leak')
  })
  it('opens the list, or one card, for somebody who asks, without switching it on', () => {
    openWrong('old'); expect(useWrong.getState().open).toBe('old'); expect(useAgeing.getState().on).toBe(false)
    askAgeing('hvHoses'); useUI.getState().set({ selected: 'hvHoses', focus: null }); expect(useAgeing.getState()).toEqual({ on: false, asked: 'hvHoses' })
    useUI.getState().set({ selected: 'radio' }); expect(useAgeing.getState().asked).toBeNull()
  })
})
describe('asking for it in words', () => {
  it.each(['perished', 'perrished', 'ageing', 'old rubber', 'old rubber and plastic', 'old car', 'cracked hose', 'perished hose', 'brittle plastic', 'old seals', 'split boot'])('finds the list for "%s"', q => { expect(answers(q).aged).toBeTruthy(); expect(answers(q).lost).toBeUndefined() })
  it.each([['perished door seal', 'doorSeals'], ['worn tyres', 'tyres'], ['cracked radiator hose', 'radHoses'], ['perished fuel hose', 'fuelHoses'], ['split driveshaft boot', 'driveshaftBoots'], ['worn wiper blades', 'wiperBlades']])('names the part for "%s"', (q, id) => { expect(answers(q).aged?.parts.map(p => p.id)).toContain(id) })
  it('puts what is dangerous first', () => { const l = answers('cracked hose').aged!.parts.map(p => OLD.find(o => o.id === p.id)!.urgency); expect(l[0]).toBe('stop'); expect(l.length).toBeGreaterThan(2) })
  it('leads to a card of its own or to one that exists', () => { for (const p of answers('cracked hose').aged!.parts) expect(p.card === null || TARGETS.has(p.card), p.id).toBe(true) })
  it.each(['hose', 'radiator hose', 'door seal', 'boot seal', 'engine mount', 'tyre pressure', 'battery', 'belt', 'clutch', 'worn clutch', 'gearbox', 'wiper blade', 'packing', 'paging'])('stays out of "%s"', q => { expect(answers(q).aged).toBeUndefined() })
  it('stays out of the searches for faults, which still name the old part', () => {
    expect(Object.keys({ ...PLAIN, ...ROUGH }).filter(q => answers(q).aged)).toEqual([])
    const named = (q: string) => answers(q).list[0].parts.map(x => x.old ?? x.id)
    expect(named('coolant leak')).toContain('radHoses'); expect(named('petrol smell')).toContain('fuelHoses'); expect(named('soft brake pedal')).toContain('brakeHoses')
    expect(answers('cracked hose').list[0]?.id).toBe('coolant-leak')
  })
  it('keeps the warnings of the answer pages', () => { for (const id of ['petrol-smell', 'brake-soft', 'coolant-leak']) expect(PROBLEMS.find(p => p.id === id)?.stop, id).toBeTruthy() })
})

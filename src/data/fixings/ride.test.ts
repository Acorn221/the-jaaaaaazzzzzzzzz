import { expect, it } from 'vitest'
import { FIXINGS, ridesOn } from '../fixings'

it('lets marks on a door or the bonnet swing with it, and leaves the body\'s own bolts where they are', () => {
  const on = (id: string) => ridesOn(FIXINGS.find(f => f.id === id)!)
  expect(on('door-front-clip-1-R')).toBe('FR'); expect(on('door-rear-grip-2-L')).toBe('RL')
  expect(on('front-latch-1-L')).toBe('FL'); expect(on('rear-window-7-R')).toBe('RR')
  expect(on('hinge-door-front-1-R')).toBe('FR'); expect(on('hinge-door-rear-1-L')).toBe('RL')
  expect(on('bonnet-seal-1')).toBe('bonnet'); expect(on('bonnet-lock-1')).toBeNull()
  for (const f of FIXINGS) if (/^(hinge-body|striker|strap)-/.test(f.id)) expect(ridesOn(f)).toBeNull()
})
it('has the same number of door fixings on both sides', () => {
  const n = (k: string) => FIXINGS.filter(f => ridesOn(f) === k).length
  expect(n('FL')).toBe(n('FR')); expect(n('RL')).toBe(n('RR')); expect(n('FR')).toBeGreaterThan(20)
})

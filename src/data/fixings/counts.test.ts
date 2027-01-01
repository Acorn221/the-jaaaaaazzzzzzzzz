import { expect, it } from 'vitest'
import { FIXINGS } from '../fixings'
import { PARTS } from '../parts'
import { COUNTS, marked, unmarked } from './counts'

it('never marks more than its source counts, and every pattern finds something', () => {
  for (const c of COUNTS) { const n = marked(c); expect(n, `${c.holds[0]}: ${c.more}`).toBeLessThanOrEqual(c.total); if (c.ids) expect(n, String(c.ids)).toBeGreaterThan(0) }
})
it('what is counted is on the card that names it', () => {
  for (const c of COUNTS) if (c.ids) for (const f of FIXINGS.filter(f => c.ids!.test(f.id))) expect([f.holds, ...(f.also ?? [])].some(h => c.holds.includes(h)), `${f.id} on ${c.holds[0]}`).toBe(true)
})
it('names what is missing', () => {
  expect(unmarked(id => id === 'gateTrim')).toEqual(['6 clips round the panel', '2 clips beside the pull pocket, with a centre pin to push in first'])
  expect(unmarked(id => id === 'cluster')).toEqual([]); expect(unmarked(id => id === 'bootFloor')).toEqual([])
})
it('leaves the number of marks to the card, so that no text goes out of date', () => {
  for (const f of FIXINGS) expect(f.evidence.note + (f.how ?? ''), f.id).not.toMatch(/\d of \d+ (are )?(marked|placed|left)|(are|is) not (marked|placed)/)
  for (const [id, p] of Object.entries(PARTS)) expect(p.text, id).not.toMatch(/(clips?|screws?|bolts?|they)[^.]* (are|is) not marked/)
})

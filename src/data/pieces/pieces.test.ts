import { expect, it } from 'vitest'
import { FIXINGS } from '../fixings'
import { TARGETS } from '../../ui/find/targets'
import { numbers, placeOfRow } from '../../ui/numbers/lookup'
import { PIECES } from '.'

const all = Object.entries(PIECES).flatMap(([card, l]) => Object.entries(l).map(([n, p]) => [`${card}/${n}`, card, n, p] as const))
it('says for every part number on a card with several where its piece is', () => { for (const [id, l] of numbers) if (l.length > 1) for (const r of l) expect(placeOfRow(id, r), `${id}: ${r.name} ${r.number}`).toBeTruthy() })
it('has no place for a number that is on no card', () => { for (const [k, card, n] of all) expect(numbers.get(card)?.some(r => r.number === n), k).toBe(true) })
it('names cards and fixings that exist', () => {
  const ids = new Set(FIXINGS.map(f => f.id))
  for (const [k, , , p] of all) { for (const c of [p.card, typeof p.at === 'string' ? p.at : undefined]) if (c) expect(TARGETS.has(c), `${k} ${c}`).toBe(true); for (const f of p.fix ?? []) expect(ids.has(f), `${k} ${f}`).toBe(true) }
})
it('has one kind of place each, with real boxes and plain words', () => {
  for (const [k, , , p] of all) {
    expect([p.card, p.fix, p.says, p.says ? undefined : p.cut ?? p.names].filter(Boolean).length, k).toBe(1); if (p.says) { expect(p.says, k).not.toMatch(/\.$/); expect(p.says.length, k).toBeLessThan(140) }
    for (const b of [...(p.cut ?? []), ...(typeof p.at === 'object' ? p.at : [])]) { expect(b.every(Number.isFinite) && b.length === 6, k).toBe(true); for (const i of [0, 1, 2]) expect(b[i + 3] as number, k).toBeGreaterThan(b[i] as number) }
  }
})

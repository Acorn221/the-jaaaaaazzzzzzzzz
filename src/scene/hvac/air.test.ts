import { describe, expect, it } from 'vitest'
import { track, waysOf } from './air'
/** Read off the photo of a 2008 car's knob, apart from the code: face, feet, windscreen. */
const MODES_SHOWN: [boolean, boolean, boolean][] = [[true, false, false], [true, true, false], [false, true, false], [false, true, true], [false, false, true]]
const ids = (q: Parameters<typeof waysOf>[0]) => waysOf(q).map(w => w.id), air = (q: Parameters<typeof waysOf>[0], id: string) => waysOf(q).find(w => w.id === id)?.air
describe('the way of the air', () => {
  it('leaves where the knob\'s symbol says', () => { MODES_SHOWN.forEach(([face, feet, screen], i) => { const l = ids({ stops: [i, 2, 3], fresh: true, ac: false }); expect(l.includes('centre-left')).toBe(face); expect(l.includes('foot-left')).toBe(feet); expect(l.includes('rear-right')).toBe(feet); expect(l.includes('screen-right')).toBe(screen) }) })
  it('comes from outside or from the cabin', () => { expect(ids({ stops: [0, 1, 0], fresh: true, ac: false })).toContain('fresh'); expect(ids({ stops: [0, 1, 0], fresh: false, ac: false })).toContain('cabin') })
  it('is cooled only with the A/C and the fan on, and warmed only off the cold end', () => {
    expect(air({ stops: [0, 1, 0], fresh: true, ac: true }, 'evaporator')).toBe('cool'); expect(air({ stops: [0, 0, 0], fresh: true, ac: true }, 'evaporator')).toBe('plain'); expect(air({ stops: [0, 1, 0], fresh: true, ac: false }, 'evaporator')).toBe('plain')
    expect(ids({ stops: [0, 1, 0], fresh: true, ac: true })).not.toContain('matrix'); expect(ids({ stops: [0, 1, 7], fresh: true, ac: true })).not.toContain('past-matrix'); expect(air({ stops: [0, 1, 7], fresh: true, ac: true }, 'centre-left')).toBe('warm'); expect(air({ stops: [0, 1, 4], fresh: true, ac: true }, 'centre-left')).toBe('mixed')
  })
  it('joins up, and fits in the arrows there are', () => { for (let m = 0; m < 5; m++) for (const t of [0, 3, 7]) { const w = waysOf({ stops: [m, 4, t], fresh: m % 2 > 0, ac: true }), ends = w.map(x => x.line.at(-1)!.join()); for (const x of w.slice(1)) expect(ends, x.id).toContain(x.line[0].join()); expect(w.reduce((n, x) => n + track(x.line).n, 0)).toBeLessThan(420) } })
})

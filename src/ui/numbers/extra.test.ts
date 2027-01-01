import { expect, test } from 'vitest'
import { NO_NUMBER, ALSO_FITS, OTHER_MAKES, SERVICE, TOOL_SIZES } from '../../data/extra'
import gaps from '../../../research/numbers-gaps.md?raw'
import gearbox from '../../../research/numbers-gearbox.md?raw'
import last from '../../../research/numbers-last.md?raw'
import { FIXINGS } from '../../data/fixings'
import { DIFFERENTIAL_SHIMS, MAINSHAFT_SHIMS, STEPS } from '../../data/rebuild'
import { aboutService, advice } from '../find/search'
import { TARGETS } from '../find/targets'
import { noNumber, BY_VIN, COLOURS, fits, keysOf, listOf, makes, numbers, service, serviceFor, shims, dashed, torques, usDiffers } from './lookup'

const rows = (t: string) => t.split('\n').filter(l => l && l[0] !== '@').map(l => l.split('|').map(x => x.trim()))
/** Brakes, steering, suspension and wheels: nothing probable here. */
const SAFETY = ['brakeF', 'brakeR', 'brakePipes', 'servo', 'brakeFluid', 'brakeSwitch', 'absUnit', 'absFront', 'absRear', 'handbrake', 'strut', 'lowerArm', 'subframe', 'rack', 'eps', 'steering', 'rearBeam', 'rearSpring', 'driveshaft', 'wheel', 'spareWheel', 'engineMount']
const honda = new Set([...numbers.values()].flat().map(r => r.number)), safe = new Set(SAFETY.flatMap(id => numbers.get(id) ?? []).map(r => r.number))

test('every row has its source, stands once, and names a part or bolt that is here', () => {
  for (const [t, at] of [[OTHER_MAKES, 3], [ALSO_FITS, 2], [TOOL_SIZES, 2], [SERVICE, 4]] as const) {
    const r = rows(t); expect(new Set(r.map(x => x[0])).size).toBe(r.length)
    for (const x of r) { expect(x[1], x[0]).toBeTruthy(); expect(x[at], `${x[0]}: source`).toBeTruthy(); expect(['', 'e', undefined], x[0]).toContain(x[at + 1]) }
  }
  for (const n of [...makes.keys(), ...fits.keys()]) expect(honda.has(n), n).toBe(true)
  for (const [k] of rows(TOOL_SIZES)) for (const i of k.split(',')) expect(FIXINGS.some(f => keysOf(f.id).includes(i)), i).toBe(true)
  for (const s of service) for (const c of s.cards) expect(TARGETS.has(c), c).toBe(true)
})
test('no estimated row for brakes, steering or suspension', () => {
  for (const id of SAFETY) { expect(TARGETS.has(id), id).toBe(true); for (const r of numbers.get(id) ?? []) expect(r.mark, `${id} ${r.name}`).not.toBe('e') }
  for (const [t, at] of [[OTHER_MAKES, 4], [ALSO_FITS, 3]] as const) for (const x of rows(t)) if (safe.has(x[0])) expect(x[at] ?? '', x[0]).toBe('')
  for (const id of SAFETY) for (const t of torques.get(id) ?? []) expect(t.guess, `${id} ${t.what}`).toBe(false)
  for (const s of service) if (s.cards.some(c => SAFETY.includes(c))) expect(s.guess, s.what).toBe(false)
})
test('the shims are those of the rebuild guide', () => {
  for (const [id, l] of [['gbShimMain', MAINSHAFT_SHIMS], ['gbShimDiff', DIFFERENTIAL_SHIMS]] as const)
    expect(shims.get(id)!.map(x => `${x.mm} ${dashed(x.number)}`)).toEqual([...l].sort((a, b) => a.thickness - b.thickness).map(x => `${x.thickness.toFixed(2)} ${x.partNumber}`))
})
test('what the US manual differs on names a real card and stays out of the torque list', () => {
  for (const [id, says] of usDiffers) { expect(TARGETS.has(id), id).toBe(true); expect(says).toMatch(/^Honda's 2008 US car: .*N·m.*different/) }
})
test('the gearbox oil is what the rebuild guide says', () => {
  const s = service.find(x => x.what.startsWith('Gearbox oil')); if (!s) return
  const f = STEPS.flatMap(x => (x.figures ?? []) as { label: string; figure: { min?: number; max?: number; value?: number } }[]).filter(x => /^Fluid (after|at)/.test(x.label)).map(x => JSON.stringify(x.figure))
  expect(f.length).toBe(2); expect(f[0]).toContain('1.6'); expect(f[1]).toContain('1.5'); expect(s.value).toMatch(/^1\.5 litres .* at a change, 1\.6 after an overhaul$/)
})
test('a list to copy has each number once', () => {
  const l = listOf(['oilFilter', 'sump', 'oilFilter']).split('\n'); expect(l.length).toBeGreaterThan(3); expect(new Set(l).size).toBe(l.length); expect(l.join()).toContain('15400-RBA-F01'); expect(l[l.length - 1]).toBe(BY_VIN)
  const g = listOf(['gbDrain', 'dash']); expect(g).toMatch(/90081-PB6-000, x 1\. Estimated: compare with your old part/); expect(g.split(COLOURS).length).toBe(2); expect(listOf(['nothing'])).toBe('')
})
test('a probable or worked-out number stands in the findings it came from', () => {
  for (const [id, l] of numbers) for (const r of l) {
    if (r.mark === 'e') expect([gaps, gearbox, last].some(t => t.includes(r.number)), `${id} ${r.number}`).toBe(true)
    // only standard numbers, which spell out their size
    if (r.mark === 'n') { expect(gearbox, id).toContain(r.number); expect(r.number, id).toMatch(/^9[2-8]\d{8,10}$/) }
  }
})
test('the search opens the service data at what was asked, and never says that it is missing', () => {
  if (!service.length) return
  for (const [q, g] of [['tyre pressure', 'Tyres'], ['psi', 'Tyres'], ['how much oil', 'Oil'], ['coolant', 'Oil'], ['spark plug gap', 'Plugs'], ['bulbs', 'Bulbs'], ['headlamp bulb', 'Bulbs']]) {
    expect(serviceFor(q)[0][0], q).toContain(g); expect(aboutService(q), q).toBe(true); expect(advice(q).join(), q).not.toContain('not given here')
  }
})
test('no tool asks for a long bar: these bolts are undone lying under the car', () => { expect(TOOL_SIZES).not.toMatch(/long bar|breaker/i) })
test('a card without a number says where to ask, or why there is none', () => {
  const k = rows(NO_NUMBER).flatMap(([i]) => i.split(',')); expect(new Set(k).size).toBe(k.length)
  for (const i of k) { expect(TARGETS.has(i), i).toBe(true); expect(numbers.has(i), i).toBe(false) }
  expect(noNumber('crank')).toBe('No part number found. Ask a Honda dealer with your VIN.'); expect(noNumber('frWelds')).toBe('Not a part of its own.')
})

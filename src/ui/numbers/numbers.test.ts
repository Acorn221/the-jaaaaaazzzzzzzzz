import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import uk from '../../../research/parts_uk.csv?raw'
import { FIXINGS } from '../../data/fixings'
import { NUMBERS } from '../../data/numbers'
import { FASTENERS, type Fastener } from '../../data/rebuild'
import { TORQUES } from '../../data/torques'
import { TARGETS } from '../find/targets'
import { loadSheet, numberIn } from './load'
import { byNumber, dashed, fixingNumbers, keysOf, numberOf, numbers, spoken, torqueOf, torques, torqueText } from './lookup'
import { FixingLines, Numbers } from './Numbers'

const heads = (t: string) => t.split('\n').filter(l => l[0] === '@').flatMap(l => l.slice(1).split(','))
const list = new Set(uk.match(/\b[0-9A-Z]{10,13}\b/g) ?? [])

test('every card named is a card, and no row is on it twice', () => {
  for (const t of [NUMBERS, TORQUES]) expect(heads(t).filter(i => !TARGETS.has(i))).toEqual([])
  expect(new Set(heads(NUMBERS)).size).toBe(heads(NUMBERS).length)
  for (const [id, rows] of torques) expect(new Set(rows.map(r => r.what)).size, id).toBe(rows.length)
})
test('numbers have the form of a Honda number and are not listed twice on a card', () => {
  for (const [id, rows] of numbers) { for (const r of rows) for (const n of [r.number, ...r.old]) expect(n, `${id} ${r.name}`).toMatch(/^(\d{5}|Y766[AB])[0-9A-Z]{4,9}\*?$/); expect(new Set(rows.map(r => r.name + r.number)).size, id).toBe(rows.length) }
})
test('every number has its source: the UK list, the gearbox notes, or marked as from a US car', () => {
  for (const [id, rows] of numbers) for (const r of rows) {
    if (r.mark === 'us') expect(r.name + r.note, id).toMatch(/\(US car\).*US car/)
    else if (r.mark === 's') expect(r.note, id).toMatch(/parts seller.*not from Honda's list/)
    else if (r.mark === 'e' || r.mark === 'n') continue // extra.test.ts
    else if (r.mark !== 'g') for (const n of [r.number, ...r.old]) expect(n.endsWith('*') ? [...list].some(x => x.startsWith(n.slice(0, -1))) : list.has(n), `${id} ${n}`).toBe(true)
  }
  for (const [k, v] of fixingNumbers) expect(list.has(v.number), k).toBe(true)
})
test('numbers and torques for fixings name real ones', () => {
  const known = new Set(FIXINGS.flatMap(f => keysOf(f.id)))
  expect([...fixingNumbers.keys(), ...[...torques.values()].flat().flatMap(t => t.fixings)].filter(k => !known.has(k))).toEqual([])
})
test('every torque has a page, and a row without a figure says why', () => {
  for (const [id, rows] of torques) for (const t of rows) if (t.figure) expect(t.page, `${id} ${t.what}`).toMatch(/^(US AII \d+|US08( \d+)+|[0-9A-Z]{17,20}( [0-9A-Z]{17,20})?)$/); else if (t.value.includes('{')) { expect(t.value, id).toMatch(/^Two figures: \{\d+\} or \{\d+\}\. Check your manual\.$/); expect(t.page, id).toMatch(/^[0-9A-Z]{17,20} ([0-9A-Z]{17,20}|US08 \d{7})$/) } else expect(t.value, `${id} ${t.what}`).toMatch(/^No torque found/)
  for (const [id, rows] of torques) for (const t of rows) expect(t.value.replace(/\{\d+(\.\d+)?(-\d+)?\}/g, ''), id).not.toMatch(/[{}]|N·m/)
})
const figure = (s: string) => s.match(/\{([\d.-]+)\}/)?.[1]
test('a torque is the same here, in fixings.ts and in rebuild.ts', () => {
  for (const f of FIXINGS) {
    const t = torqueOf(f); if (!t || !f.torque) continue
    expect(t.figure, `${f.id}: a figure in fixings.ts for a bolt that has none here`).toBe(true)
    const m = f.torque.match(/([\d.]+)(?: to ([\d.]+))? N·m/)!; expect(figure(t.value), f.id).toBe(m[2] ? `${m[1]}-${m[2]}` : m[1])
    const thread = f.torque.match(/\d+ x [\d.]+ mm/)?.[0]; if (thread && t.thread) expect(t.thread, f.id).toContain(thread)
  }
  for (const t of [...torques.values()].flat()) if (t.job) {
    const b = (FASTENERS as Record<string, Fastener>)[t.job]; expect(b, t.job).toBeDefined()
    if (!b.torque.known) { expect(t.value.replace(/^Two figures: \{(\d+)\} or \{(\d+)\}/, '$1 or $2 N·m'), t.job).toBe(`${b.torque.why} ${b.torque.settle}`); continue }
    expect(figure(t.value), `${t.what} ${t.job}`).toBe(b.torque.min ? `${b.torque.min}-${b.torque.max}` : String(b.torque.value))
    if (b.thread && t.thread) expect(t.thread, t.job).toContain(b.thread.replace(/,.*/, ''))
  }
})
test('the same bolt does not have two values on two cards', () => {
  const by = new Map<string, string>()
  for (const t of [...torques.values()].flat()) for (const k of [...t.fixings, ...(t.job ? ['job ' + t.job] : [])]) { const v = `${t.value} ${t.thread}`; expect(by.get(k) ?? v, k).toBe(v); by.set(k, v) }
})
test('newton metres first, pound feet worked out', () => {
  expect(spoken('{29}, then a further 130°')).toBe('29 N·m (21 lbf·ft), then a further 130°')
  expect(spoken('{9.8}')).toBe('9.8 N·m (7.2 lbf·ft)'); expect(spoken('{49-59}')).toBe('49 to 59 N·m (36 to 44 lbf·ft)')
  for (const f of FIXINGS) if (torqueOf(f)?.figure || (f.torque && !torqueOf(f))) expect(torqueText(f), f.id).toMatch(/N·m \(.*lbf·ft\)/)
})
test('numbers are written as Honda does', () => { expect(['15400RBAF01', '957010602508', '9410914000', '71101SAA900*', '45251SAAG50'].map(dashed)).toEqual(['15400-RBA-F01', '95701-06025-08', '94109-14000', '71101-SAA-900', '45251-SAA-G50']) })
test('a part is found by its number, with or without dashes and spaces, and by the one it replaces', () => {
  for (const q of ['15400-RBA-F01', '15400rbaf01', '15400 RBA F01', 'Honda 15400-RTA-003', '15400RTA004']) expect([...byNumber(numberIn(q)!).keys()], q).toEqual(['oilFilter'])
  expect([...byNumber(numberIn('45251-SAA-G50')!).keys()]).toEqual(['brakeF'])
  expect(byNumber(numberIn('95701-06025-08')!).has('coils')).toBe(true)
  expect(byNumber(numberIn('71101-SAA-900ZH')!).has('frontBumper')).toBe(true)
  expect(byNumber('99999').size).toBe(0)
  for (const [id, rows] of numbers) for (const r of rows) for (const n of [r.number, ...r.old]) { const s = numberIn(dashed(n)); expect(s, n).not.toBeNull(); expect(byNumber(s!).has(id), `${id} ${n}`).toBe(true) }
  for (const f of FIXINGS) { const n = numberOf(f); if (n) expect(byNumber(n.number).has(f.holds), f.id).toBe(true) }
})
test('words are not taken for a number', () => { for (const q of ['oil filter', 'h4 bulb', '2008 jazz', 'fuse 12', '185/55 r15', '1.4 i-dsi']) expect(numberIn(q), q).toBeNull() })
test('cards and marks print figures, not the marks they are written with, and never a disputed figure in bold', async () => {
  await loadSheet()
  for (const id of new Set([...numbers.keys(), ...torques.keys()])) {
    const card = renderToStaticMarkup(createElement(Numbers, { id }))
    expect(card, id).toContain('Torques'); expect(card, id).not.toMatch(/[{}|]|undefined|\.\./)
    for (const t of torques.get(id) ?? []) if (!t.figure) expect(card, id).toContain(`<span class="none">${spoken(t.value).replace(/'/g, '&#x27;')}</span>`)
  }
  for (const f of FIXINGS) expect(renderToStaticMarkup(createElement(FixingLines, { f })), f.id).not.toMatch(/[{}|]|undefined|\.\./)
})
test('valve gear is counted for this engine, which has 8 valves. The US engine has 16', () => {
  const count = (id: string, n: string) => numbers.get(id)!.filter(r => r.number === n).map(r => r.count)
  expect([count('valveIn', '14765RGA000'), count('valveIn', '14781RGMA01'), count('rocker', '14744PM3000'), count('rocker', '90206PM3004')]).toEqual([['8'], ['16'], ['8'], ['8']])
  expect([count('valveEx', '14765RGA000'), count('valveEx', '14781RGMA01')]).toEqual([['8'], ['16']])
  for (const id of ['valveIn', 'valveEx']) for (const r of numbers.get(id)!) if (r.name.startsWith('Stem seal')) expect(r.count ?? '', r.name).toBe('')
})
test('a mark never says that no torque was found when the list gives one for it', () => {
  expect(FIXINGS.filter(f => torqueOf(f)?.figure && /no torque (?:was )?found/i.test(f.evidence.note)).map(f => f.id)).toEqual([])
})
test('tags every estimated number in the search', () => {
  let seen = 0
  for (const rows of numbers.values()) for (const r of rows) for (const n of [r.number, ...r.old]) for (const says of byNumber(numberIn(dashed(n))!).values())
    for (const [id, l] of numbers) for (const x of l) if (x.mark === 'e' && says.startsWith(`${x.name}: ${dashed(x.number)}`) && byNumber(numberIn(dashed(n))!).get(id) === says) { expect(says).toContain(`${dashed(x.number)} (Estimated)`); seen++ }
  expect(seen).toBeGreaterThan(20)
})

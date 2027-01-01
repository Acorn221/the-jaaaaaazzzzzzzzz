import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { CONFLICTS, CONSUMABLES, DIFFERENTIAL_SHIMS, DIRECTIONS, FASTENERS, GROUPS, LIMITS, STEPS, TOOLS, type Consumable, type Fastener, type Figure, type PartRef, type Step, type Tool } from '../../data/rebuild'
import { along, columns, row, shift, travel, type Box } from '../../scene/rebuild/place'
import { ALL_PARTS, INSIDE, nameOf, SCENES } from './book'
import { Print } from './Print'
import { behind, levelName, Value, verdictText } from './Rows'
import { diffShim, leftHand, faces, halfOf, inTurn, judge, leaves, share, readNumber, say, wayFrom } from './logic'
import { keep, recall } from './state'

const mm = (min?: number, max?: number, value?: number): Figure => ({ known: true, min, max, value, unit: 'mm', level: 'honda-earlier', support: 'same-number', sources: [] })
const none: Figure = { known: false, why: 'a', settle: 'b' }

test('a reading is judged against the standard and the limit', () => {
  const thick = { standard: mm(27.92, 27.97), limit: mm(undefined, undefined, 27.85), limitIs: 'min' as const }, play = { standard: mm(0.06, 0.21), limit: mm(undefined, undefined, 0.33), limitIs: 'max' as const }
  expect([judge(thick, '27.95'), judge(thick, '27.85'), judge(thick, '27.849'), judge(thick, '27,95')]).toEqual(['within standard', 'within limit', 'beyond limit', 'within standard'])
  expect([judge(play, '0.33'), judge(play, '0.34'), judge(play, '0.21'), judge(play, ' ')]).toEqual(['within limit', 'beyond limit', 'within standard', 'empty'])
  expect(judge({ standard: mm(12, 12.05), limit: null, limitIs: null }, '11.9')).toBe('outside standard')
  expect(judge({ standard: none, limit: none, limitIs: null }, '3')).toBe('limit not known')
  expect(judge({ standard: mm(1, 2), limit: none, limitIs: 'max' }, '3')).toBe('limit not known')
  expect(['1.2.3', '-1', 'abc', '1e3', '.5', '12'].map(readNumber)).toEqual([null, null, null, null, 0.5, 12])
})
test('an unknown figure never turns into a number', () => { expect(say(none)).toBeNull(); expect(say(mm(0.1, 0.2))).toBe('0.10 to 0.20 mm'); expect(say(mm(undefined, 0.02))).toBe('up to 0.02 mm') })
test('every limit in the data can be judged at its own edges', () => {
  for (const l of LIMITS) if (l.limit?.known && l.limitIs) { const x = l.limit.value ?? l.limit.max ?? l.limit.min!; expect(judge(l, String(x)), l.id).not.toBe('beyond limit'); expect(judge(l, String(l.limitIs === 'max' ? x + 0.01 : x - 0.01)), l.id).toBe('beyond limit') }
})

test('every step has a picture, and every part in it has a name', () => {
  expect(SCENES.length).toBe(STEPS.length); expect(new Set(STEPS.map(s => s.id)).size).toBe(STEPS.length)
  SCENES.forEach((s, i) => { expect(s, STEPS[i].id).toBeTruthy(); for (const p of [...s.shown, ...s.hot]) { expect(ALL_PARTS, STEPS[i].id).toContain(p); expect(nameOf(p)).not.toMatch(/^gb/) } })
})
test('what a step says comes off or goes on is what moves', () => {
  STEPS.forEach((s, i) => {
    const said = new Set<PartRef>(halfOf(s.phase) === 'down' ? [...(s.removes ?? []), ...(s.groupsOff ?? []).flatMap(g => GROUPS[g].items)] : [...(s.fits ?? []), ...(s.groupsOn ?? []).flatMap(g => GROUPS[g].items)]), moved = new Set(SCENES[i].moves.flat())
    if (!s.trial) for (const p of said) expect(moved.has(p), `${s.id} ${p}`).toBe(true)
    for (const p of SCENES[i].moves.flat()) expect(SCENES[i].shown.has(p)).toBe(true)
  })
})
test('nothing is fitted twice or removed twice while the gearbox is opened or closed', () => {
  for (const half of ['down', 'up']) {
    const gone = new Set<PartRef>()
    STEPS.forEach((s, i) => { if (halfOf(s.phase) !== half || SCENES[i].bench !== 'case' || SCENES[i].aside || (half === 'up' && SCENES[i].sense > 0)) return; for (const p of SCENES[i].moves.map(u => u[0])) { expect(gone.has(p), `${s.id} ${p}`).toBe(false); gone.add(p) } })
  }
})
test('no arrow without a direction from the data', () => {
  for (const s of STEPS) for (const d of faces(s, DIRECTIONS)) expect(['clutch', 'outer', 'neighbour', 'unknown']).toContain(d.points)
})

const cube = (z: number, l = 0.01, r = 0.02): Box => [-r, -r, z, r, r, z + l]
test('parts travel clear of what stays, in order and without meeting', () => {
  const units = [0, 0.02, 0.04].map(z => ({ ids: [], dir: [0, 0, 1] as [number, number, number], box: cube(z) })), far = travel(units, [cube(-0.1, 0.3, 0.01)])
  const after = units.map((u, i) => along(shift(u.box, [0, 0, far[i]]), [0, 0, 1])); expect(after[0][0]).toBeGreaterThan(0.2)
  for (let i = 1; i < 3; i++) expect(after[i][0]).toBeGreaterThan(after[i - 1][1])
})
test('a row keeps the order and leaves gaps, even for parts that sit inside each other', () => {
  const b = [cube(0, 0.03), cube(0.01, 0.01), cube(-0.02, 0.2)], off = row(b, [0, 0, 1]), at = b.map((x, i) => along(shift(x, [0, 0, off[i]]), [0, 0, 1]))
  for (let i = 1; i < 3; i++) expect(at[i - 1][0] - at[i][1]).toBeCloseTo(0.012)
})
test('number labels never overlap while there is room', () => {
  const c = columns([...Array(25)].map((_, i) => ({ key: String(i), x: 200, y: 200 + i * 3 })), 20, 370, 18, 430, 30)
  for (const side of [-1, 1]) { const y = [...c.values()].filter(v => v.side === side).map(v => v.y).sort((a, b) => a - b); for (let i = 1; i < y.length; i++) expect(y[i] - y[i - 1]).toBeGreaterThanOrEqual(29.9); expect(y[0]).toBeGreaterThanOrEqual(17.9); expect(y[y.length - 1]).toBeLessThanOrEqual(430.1) }
})
test('what the device remembers survives, and damaged notes are dropped', () => {
  const k = { step: 'a', done: ['a'], ticks: ['mainshaft:gbGear3'], readings: { x: '1.2' }, tab: 'line' as const, line: 'countershaft' as const }
  expect(recall(keep(k))).toEqual(k)
  for (const bad of [null, '', '{', '[]', 'null', '{"done":5,"ticks":[1,"b"],"readings":{"a":3},"tab":"x"}']) expect(recall(bad).tab).toBe('steps')
  expect(recall('{"ticks":[1,"b"]}').ticks).toEqual(['b'])
})
test('the closed gearbox hides its shafts, and never its own housings or plugs', () => {
  for (const p of ['gbMainshaft', 'gbCarrier', 'gbFork12', 'gbShimMain'] as PartRef[]) expect(INSIDE.has(p), p).toBe(true)
  for (const p of ['clutchHousing', 'transmissionHousing', 'gbDrain', 'gbSealDiffL', 'gbShiftLever'] as PartRef[]) expect(INSIDE.has(p), p).toBe(false)
})
test('the pipe clip leaves with the hanger it is clipped on, and comes back with it', () => {
  STEPS.forEach((s, i) => { if (!SCENES[i].aside && SCENES[i].bench === 'case' && !SCENES[i].shown.has('gbHanger')) expect(SCENES[i].shown.has('gbPipeClip'), s.id).toBe(false) })
  expect(SCENES[STEPS.findIndex(s => s.fits?.includes('gbHanger'))].shown.has('gbPipeClip')).toBe(true)
})
test('Honda is named for a direction only where the step gives one', () => { STEPS.forEach((s, i) => { if (!s.move) expect(wayFrom(s, SCENES[i].moves)).toBe('model') }) })
test('a part goes on by the way it came off', () => {
  const off = STEPS.find(s => s.removes?.includes('gbGear3c'))!, on = STEPS.find(s => s.fits?.includes('gbGear3c'))!
  expect(leaves('gbGear3c', off, 1)).toBe('outer'); expect(leaves('gbGear3c', on, -1)).toBe('outer')
  const both = STEPS.find(s => s.groupsOn?.includes('mainshaftAssembly'))!; expect(leaves('gbMainshaft', both, -1)).toBe('outer')
})
test('old seals leave before new ones go in', () => {
  const out = STEPS.findIndex(s => s.removes?.includes('gbSealInput')); expect(SCENES[out].sense).toBe(1); expect(SCENES[out].moves.flat()).toContain('gbSealInput')
  expect(SCENES[STEPS.findIndex(s => s.fits?.includes('gbSealInput'))].sense).toBe(-1)
})
test('parts that take turns: those before are done, those after wait', () => {
  expect([0, 1, 2].map(k => share(k, 1, 0.4, 1))).toEqual([1, 0.4, 0]) // coming off
  expect([0, 1, 2].map(k => share(k, 1, 0.4, -1))).toEqual([0, 0.4, 1]) // going on
  STEPS.forEach((s, i) => { const o = inTurn(SCENES[i]); expect(new Set(o).size, s.id).toBe(o.length); if (SCENES[i].sense > 0 && s.removes?.length) expect(o.slice(0, s.removes.length), s.id).toEqual(s.removes) })
})

test('a differential gap of nought is never called good', () => {
  const z = diffShim(1.5, 0); expect(z.do).toBe('zero'); if (z.do === 'zero') expect(z.thinner?.thickness).toBe(1.45)
  expect(diffShim(1.5, 0.05).do).toBe('keep'); const least = diffShim(1.0, 0); expect(least.do === 'zero' && least.thinner).toBe(null)
  const l = LIMITS.find(x => x.id === 'diffClear')!; for (const t of ['0', '0.0', '0,00', '0.0004']) expect(judge(l, t), t).toBe('zero gap'); expect(judge(l, '0.05')).toBe('within standard'); expect(verdictText('zero gap')).toMatch(/too thick/)
})
test('no shim is offered that leaves a gap of nought', () => {
  for (const s of DIFFERENTIAL_SHIMS) for (let g = 10; g <= 90; g++) { const r = diffShim(s.thickness, g / 100); if (r.do === 'try') { expect(r.choices.length).toBeGreaterThan(0); for (const c of r.choices) expect(c.clearance).toBeGreaterThan(0) } }
  const r = diffShim(1.5, 0.3); expect(r.do === 'try' && r.choices.map(c => c.shim.thickness)).not.toContain(1.8)
})
test('every torque leads with N·m', () => { for (const f of Object.values(FASTENERS)) if (f.torque.known) expect(f.torque.unit, f.name).toBe('N·m') })
test('where two pages disagree, neither figure stands alone, on screen or on paper', () => {
  const plain = (h: string) => h.replace(/<[^>]+>/g, '|').replace(/&#x27;/g, "'"), paper = plain(renderToStaticMarkup(createElement(Print)))
  const two = Object.entries(FASTENERS).filter(([, f]) => !f.torque.known && 'says' in f.torque && f.torque.says) as [string, Fastener][]
  expect(two.map(x => x[0]).sort()).toEqual(['rearMount', 'steeringLong', 'topMountBolt', 'topMountNut'])
  for (const [id, f] of two) {
    if (f.torque.known) continue
    expect(f.torque.why, id).toMatch(/^\d+ or \d+ N·m\.$/); expect(f.sources.length, id).toBe(2)
    const screen = plain(renderToStaticMarkup(createElement(Value, { label: f.name, figure: f.torque })))
    for (const t of [screen, paper]) { expect(t, id).toContain(f.torque.why + ' ' + f.torque.settle); }
    expect(screen, id).toMatch(/\|Two figures\|/); expect(screen).not.toContain('Not known')
    // what is printed bold for it is the warning, never a figure
    for (const part of paper.split(f.name).slice(1)) expect(part, id).toMatch(/^[^|]*\|two figures\|/)
  }
})
test('the paper carries every warning, method, disagreement and part to fit new', () => {
  const text = renderToStaticMarkup(createElement(Print)).replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  for (const s of STEPS) { expect(text).toContain(s.text); for (const w of s.warnings ?? []) expect(text).toContain(w); for (const p of s.replace ?? []) expect(text).toContain(nameOf(p)) }
  for (const s of STEPS) for (const id of s.fasteners ?? []) { const f = FASTENERS[id] as { order?: string; treatment?: string }; if (f.order) expect(text).toContain(f.order); if (f.treatment) expect(text).toContain(f.treatment) }
  for (const c of CONFLICTS) if (c.steps.length) expect(text).toContain(c.advice)
  expect(text).toContain('from outside the housing to inside the housing'); expect(text).not.toContain('the outside the')
})
test('a left-hand thread is undone clockwise and tightened anticlockwise, on screen and on paper', () => {
  const at = STEPS.filter(s => s.fasteners?.some(f => 'leftHand' in FASTENERS[f])), text = renderToStaticMarkup(createElement(Print)), down = at.filter(s => halfOf(s.phase) === 'down'), up = at.filter(s => halfOf(s.phase) === 'up')
  expect(at.map(s => STEPS.indexOf(s) + 1)).toEqual([44, 51, 71, 82])
  for (const s of down) expect(leftHand(s.phase)).toBe('Left-hand thread: undo it clockwise'); for (const s of up) expect(leftHand(s.phase)).toBe('Left-hand thread: tighten it anticlockwise')
  expect(text.split('undo it clockwise').length - 1).toBe(down.length); expect(text.split('tighten it anticlockwise').length - 1).toBe(up.length)
  for (const s of at) { const i = text.indexOf(`${STEPS.indexOf(s) + 1}. ${s.title}`), part = text.slice(i, text.indexOf('</li>', i)); expect(part, s.id).toContain(leftHand(s.phase)) }
})

/** For every field of a step: the words that must stand on paper in that step, or why it needs none. A new field does not compile until it is named here. */
const PAPER: Record<keyof Step, string | ((s: Step) => (string | undefined | null | false)[])> = {
  id: 'inner name', phase: 'the heading above the step', trial: 'steers the picture only', groupsOff: 'its parts are in items', groupsOn: 'its parts are in items', move: 'the arrow in the picture', level: 'each figure carries its own', sources: 'long links: named on the screen',
  title: s => [s.title], text: s => [s.text], warnings: s => s.warnings ?? [], checks: s => s.checks ?? [], advice: s => (s.advice ?? []).map(a => 'Tip: ' + a),
  items: s => s.items.map(nameOf), removes: s => (s.removes ?? []).map(nameOf), fits: s => (s.fits ?? []).map(nameOf), replace: s => (s.replace ?? []).map(nameOf), others: s => s.others ?? [],
  fasteners: s => (s.fasteners ?? []).flatMap(id => { const f: Fastener = FASTENERS[id]; return [f.name, f.torque.known ? say(f.torque) : f.torque.says?.toLowerCase() ?? 'torque not known', f.thread, f.order, f.treatment, f.note, behind(f.torque), f.leftHand && leftHand(s.phase)] }),
  figures: s => (s.figures ?? []).flatMap(f => [f.label, say(f.figure) ?? 'Not known', f.figure.known && f.figure.level !== 'honda-earlier' && levelName(f.figure.level), behind(f.figure)]),
  uses: s => (s.uses ?? []).flatMap(u => { const x: Consumable = CONSUMABLES[u]; return [x.name, x.partNumber, x.use, x.note] }),
  tools: s => (s.tools ?? []).flatMap(t => { const x: Tool = TOOLS[t]; return [x.name, x.number, x.note?.replace(/\.$/, '')] }),
  limits: s => (s.limits ?? []).flatMap(id => { const l = LIMITS.find(x => x.id === id)!; return [l.measure, say(l.standard) ?? 'Not known', l.limit ? say(l.limit) ?? 'Not known' : 'no limit given by Honda', l.ifOut, l.conflict] }),
  directions: s => faces(s, DIRECTIONS).flatMap(d => [nameOf(d.part), d.text, d.points === 'unknown' && 'not known', d.weak && 'copy the old part']),
  order: s => [s.order !== 'honda' && 'Place in the order estimated'], orderNote: s => [s.order !== 'honda' && s.orderNote],
}
test('the paper leaves out nothing that the screen shows for a step', () => {
  const plain = (t: string) => t.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
  const html = renderToStaticMarkup(createElement(Print)), lis = html.split('<li>').slice(1), lost: string[] = []
  STEPS.forEach((s, i) => {
    const li = plain(lis[i].split('</li>')[0]); expect(li).toContain(`${i + 1}. ${s.title}`)
    for (const k of Object.keys(s) as (keyof Step)[]) { const f = PAPER[k]; expect(f, `${k} is new: put it on the paper`).toBeDefined(); if (typeof f === 'function') for (const w of f(s)) if (w && !li.includes(w)) lost.push(`${s.id} ${k}: ${w}`) }
    for (const c of CONFLICTS) if (c.steps.includes(s.id)) for (const w of [c.about, c.advice, ...c.versions.map(v => v.says)]) if (!li.includes(w)) lost.push(`${s.id} conflict: ${w}`)
  })
  expect(lost).toEqual([]); expect(plain(html.split('<li>')[0])).toContain('The figures are from Honda’s 2002 to 2005 manual')
})

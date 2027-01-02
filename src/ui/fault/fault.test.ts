import css from './fault.css?raw'
import map from './BoxMap.tsx?raw'
import panel from './Panel.tsx?raw'
import { expect, it, test } from 'vitest'
import { Color, type BufferGeometry } from 'three'
import { DASHBOX, FUSEBOX } from '../../scene/wiring/anchors'
import { FUSE } from '../../scene/wiring/kit'
import { cellOf, WORDS } from '../../scene/wiring/fuseMarks'
import { NEUTRAL } from '../../scene/wiring/fuseKit'
import { buildFuseBoxes, DRAWN, ENDS, RATED } from '../../scene/wiring/fuseShapes'
import { buildLines } from '../../scene/wiring/view/lines'
import { near } from '../../scene/fault/Scene'
import { CARDS } from '../wiring/cards'
import { around, BOX, onCar, SLOT, SLOTS } from './boxes'
import list from './list.json'
import { DATA as D } from './load'
import { FAN, amps, AREAS, beside, BOLTED, buy, colour, fansOwn, fuseCare, garage, LEAVE, mend, order, pick, plain, question, redLines, SAFE, slotLines, steps, unsure, wanted } from './model'
import { ask, problems } from './problems'

const shapes = buildFuseBoxes()
test('every slot lies on a fuse or relay of the drawn boxes', () => {
  for (const s of SLOTS) {
    const p = onCar(s), b = shapes[s.box === 'bonnet' ? 'hood' : 'dash'], deep = s.key in DRAWN || s.kind === 'relay' ? 0.001 : 0.012; let best = 9 // an empty place for a fuse lies lower than a fuse's top
    for (const m of s.kind === 'fuse' ? [b.glass, b.clear, b.metal] : [b.body, b.tray]) { const a = m?.attributes.position; if (a) for (let i = 0; i < a.count; i++) { const q = [a.getX(i) - p[0], a.getY(i) - p[1], a.getZ(i) - p[2]], up = s.box === 'bonnet' ? 1 : 0; if (Math.abs(q[up]) < deep) best = Math.min(best, Math.hypot(...q.filter((_, k) => k !== up))) } }
    expect(best, s.key).toBeLessThan(s.kind === 'relay' ? Math.hypot(s.w, s.h) / 2000 : Math.hypot(s.w, s.h) / 2000)
  }
})
test('every fuse wears the colour of its rating, and one with two ratings in the sources is pale grey without a number', () => {
  const unsure: string[] = []
  for (const s of SLOTS) if (s.kind === 'fuse') {
    const f = D.fuses[s.key], all = f?.ampsAll ?? [], b = shapes[s.box === 'bonnet' ? 'hood' : 'dash'], small = Math.min(s.w, s.h) < 6; if (!all.length) { expect(s.key in DRAWN, s.key).toBe(false); continue }
    expect([RATED[s.key]].flat(), s.key).toEqual(all); expect(DRAWN[s.key], s.key).toBe(f!.amps ?? null); if (f!.amps == null) unsure.push(s.key)
    const hex = f!.amps == null ? NEUTRAL : FUSE[f!.amps], [x0, y0, z0, x1, y1, z1] = around(s.key); expect(hex, s.key).toBeTruthy()
    const inside = (g: BufferGeometry, hue?: Color) => { const a = g.attributes.position, c = g.attributes.color; let n = 0; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i); if (x > x0 && x < x1 && y > y0 && y < y1 && z > z0 && z < z1 && (!hue || Math.abs(c.getX(i) - hue.r) + Math.abs(c.getY(i) - hue.g) + Math.abs(c.getZ(i) - hue.b) < 0.01)) n++ } return n }
    expect(inside(small ? b.glass : b.body, new Color(hex)), s.key).toBeGreaterThan(20)
    if (small) { expect(inside(b.glass), s.key).toBe(inside(b.glass, new Color(hex))); const a = b.marks.attributes.position, p = onCar(s); let n = 0; for (let i = 0; i < a.count; i += 6) { const c = [0, 1, 2].map(k => [0, 1, 2, 3, 4, 5].reduce((t, j) => t + a.array[(i + j) * 3 + k] / 6, 0)); if (Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]) < 0.0025) n++ } expect(n, s.key).toBe(f!.amps == null ? 0 : 1) } // one colour only, and its number on top
  }
  expect(unsure).toEqual(['bonnet:16', 'cabin29:3']); expect(Object.values(FUSE)).not.toContain(NEUTRAL)
  for (const hex of [...Object.values(FUSE), 'FUSE[']) { expect(css.toLowerCase()).not.toContain(hex.toLowerCase()); expect(map).not.toContain(hex) } // the flat map gives no fuse a rating's colour
})
test('every printed number is nearest to its own fuse', () => {
  const words = new Map(WORDS.map(w => [cellOf(w).slice(0, 2).map(v => v.toFixed(3)).join(), w])), shown = { bonnet: new Set<string>(), cabin: new Set<string>() }
  for (const box of ['bonnet', 'cabin'] as const) {
    const g = shapes[box === 'bonnet' ? 'hood' : 'dash'].marks, a = g.attributes.position, uv = g.attributes.uv, fuses = SLOTS.filter(s => s.box === box && s.kind === 'fuse'), [ox, oy, oz] = box === 'bonnet' ? FUSEBOX.at : DASHBOX.at
    for (let i = 0; i < a.count; i += 6) {
      const six = [0, 1, 2, 3, 4, 5].map(k => i + k), mid = (f: (k: number) => number) => six.reduce((t, k) => t + f(k) / 6, 0) * 1000, w = words.get([Math.min(...six.map(k => uv.getX(k))), Math.min(...six.map(k => uv.getY(k)))].map(v => v.toFixed(3)).join())!
      const x = box === 'bonnet' ? mid(k => oz - a.getZ(k)) : mid(k => a.getZ(k) - oz), y = box === 'bonnet' ? mid(k => a.getX(k) - ox) : mid(k => oy - a.getY(k))
      const far = fuses.map(s => ({ s, d: Math.hypot(Math.max(0, Math.abs(x - s.x) - s.w / 2), Math.max(0, Math.abs(y - s.y) - s.h / 2)) })).sort((p, q) => p.d - q.d); expect(w, `${x} ${y}`).toBeTruthy()
      if (far[0].d === 0) { expect(Number(w), far[0].s.key).toBe(DRAWN[far[0].s.key]); continue } // on a fuse: its rating
      expect(far[0].s.no, `${box} ${w}`).toBe(w); expect(far[1].d - far[0].d, `${box} ${w}`).toBeGreaterThan(1); shown[box].add(w)
    }
  }
  expect(shown.cabin.size).toBe(29); expect([...Array(16)].map((_, i) => String(i + 1)).filter(n => !shown.bonnet.has(n))).toEqual(['1'])
})
test('the alternator is on the rear screw of the bonnet box, the battery on the one before the steering feed', () => {
  const x = (i: number) => FUSEBOX.at[0] + ENDS[i][1] / 1000, last = (id: string) => buildLines().find(l => l.id === id)!.p, near = (id: string, i: number) => { const p = last(id); let d = 9; for (let k = 0; k < p.length; k += 3) d = Math.min(d, Math.hypot(p[k] - x(i), p[k + 2] - FUSEBOX.at[2] + ENDS[i][0] / 1000)); return d }
  expect(near('alternator cable', 0)).toBeLessThan(0.03); expect(near('battery to box', 1)).toBeLessThan(0.03); expect(near('alternator cable', 1)).toBeGreaterThan(0.03); expect(near('battery to box', 0)).toBeGreaterThan(0.03)
})
test('nothing of the bonnet box touches its lid, and both boxes stay modest', () => {
  const lid = (FUSEBOX.at[1] + 0.02 + 0.0110)
  for (const g of Object.values(shapes.hood)) { const a = g!.attributes.position; for (let i = 0; i < a.count; i++) expect(a.getY(i)).toBeLessThan(lid) }
  const n = (b: object) => Object.values(b).reduce((s, g) => s + (g ? (g.index?.count ?? g.attributes.position.count) / 3 : 0), 0); expect(n(shapes.hood)).toBeLessThan(30000); expect(n(shapes.dash)).toBeLessThan(45000)
})
test('no two slots share a place, and each lies inside the picture', () => {
  for (const s of SLOTS) { const f = BOX[s.box].frame; expect(s.x - s.w / 2 >= f[0] && s.x + s.w / 2 <= f[0] + f[2] && s.y - s.h / 2 >= f[1] && s.y + s.h / 2 <= f[1] + f[3], s.key).toBe(true)
    for (const o of SLOTS) if (o !== s && o.box === s.box) expect(Math.abs(o.x - s.x) >= (o.w + s.w) / 2 - 0.3 || Math.abs(o.y - s.y) >= (o.h + s.h) / 2 - 0.3, `${s.key} ${o.key}`).toBe(true) }
  expect(new Set(SLOTS.map(s => s.box + s.kind + s.where)).size).toBe(SLOTS.length)
})
test('every row has a source, and points at something that exists', () => {
  const has = (l: string[], what: string) => { expect(l.length, what).toBeGreaterThan(0); for (const k of l) expect(D.sources[k], `${what}: ${k}`).toBeTruthy() }
  for (const [k, f] of Object.entries(D.fuses)) { if (f.level !== 'unknown') has(f.src, k); if (!k.startsWith('cabin23')) expect(SLOT.has(k), k).toBe(true); for (const c of f.circuits) expect(D.circuits.some(x => x.id === c), `${k}: ${c}`).toBe(true) }
  for (const [k, r] of Object.entries(D.relays)) { if (r.level !== 'unknown') has(r.src, k); if (r.slot) expect(SLOT.has(r.slot), k).toBe(true); for (const s of r.sameAs) expect(D.relays[s], `${k}: ${s}`).toBeTruthy() }
  for (const [k, r] of Object.entries(D.runs)) { if (r.level !== 'unknown') has(r.src, k); expect(AREAS, k).toContain(r.area) }
  for (const c of D.circuits) { for (const f of c.fuses) for (const p of [pick(f), pick(f, 23)]) if (p) { has(p.src, c.id); expect(D.fuses[p.key], `${c.id}: ${p.key}`).toBeTruthy(); expect(amps(p), `${c.id}: ${p.key}`).toBe(amps(D.fuses[p.key])) }
    for (const r of c.relays) expect(D.relays[r.id], `${c.id}: ${r.id}`).toBeTruthy(); for (const e of c.earths) if (e.id) expect(D.earths[e.id], `${c.id}: ${e.id}`).toBeTruthy(); for (const r of c.route.runs) expect(r in CARDS || r in D.runs, `${c.id}: ${r}`).toBe(true) }
})
test('disputed ratings are never one number', () => {
  for (const c of D.conflicts) { const n = /fuse|amps|rating/i.test(c.topic) && /\b(bonnet|cabin)\D*(\d+)/i.exec(c.id); if (n && /\d A/.test(c.a + c.b)) { const f = D.fuses[`${n[1] === 'bonnet' ? 'bonnet' : 'cabin29'}:${n[2]}`]; if (f?.ampsAll) expect(amps(f), c.id).toMatch(/ or /) } }
  for (const [k, f] of Object.entries(D.fuses)) if ((f.ampsAll?.length ?? 0) > 1) expect(amps(f), k).toMatch(/ or /)
  expect(amps(D.fuses['bonnet:16'])).toBe('10 or 15 A'); expect(amps(D.fuses['cabin29:3'])).toBe('7.5 or 10 A'); expect(Object.entries(D.fuses).filter(([k, f]) => !k.startsWith('cabin23') && / or /.test(amps(f))).map(e => e[0]).sort()).toEqual(['bonnet:16', 'cabin29:3'])
  for (const k of ['bonnet:16', 'cabin29:3']) expect(unsure(D.fuses[k])).toMatch(/fuse cover/)
  expect(steps(D.circuits.find(c => c.id === 'horn')!, D)[0].title).toBe('Bonnet fuse 16, 10 or 15 A')
})
test('airbag, ABS and steering get no step to repair a wire, and every cabin fuse is an estimate', () => {
  for (const c of D.circuits) { const s = steps(c, D); if (c.notHome || c.homeRepair === false) { expect(s.map(x => x.id), c.id).toEqual(['fuse']); expect(s[0].care).toMatch(/garage|yourself/) }
    for (const x of s) { if (x.fuse?.box === 'cabin') expect(x.tag, c.id).toBe('Number estimated'); for (const t of [...x.say, x.care ?? '']) expect(t, c.id).not.toMatch(/undefined|null|NaN/); if (x.id === 'fuse') expect(x.title, c.id).toMatch(/^(Bonnet|Cabin) fuse |^Fuse not known/) } const w = s.filter(x => ['plug', 'path'].includes(x.id)); if (w.length) expect(w[0].care, c.id).toMatch(/battery lead off/) }
  for (const c of D.circuits) if (/airbag|srs|\babs\b|power steering|electric steering/i.test(c.name) && !/(light|lamp)/i.test(c.name)) expect(c.notHome, c.id).toBeTruthy()
  expect(SAFE).toMatch(/Never a bigger one, foil or wire/); expect(LEAVE).toMatch(/garage/)
})
test('a run that is not for home shows no repair', () => {
  for (const [k, r] of Object.entries(D.runs)) { const m = mend(k, D); if (r.homeRepair === false || r.notHome || CARDS[k]?.srs) { expect(Object.keys(m), k).toEqual(['stop']); expect(m.stop, k).toMatch(/garage|yourself/) } if (r.replaceWhole || r.level === 'unknown' && r.cut.some(x => /not known/i.test(x)) || r.cut.some(x => /not known/i.test(x))) expect(m.stop, k).toMatch(/garage/) }
  for (const k of ['cover run', 'front run', 'rear run', 'low run', 'console plug', 'G501', 'battery to box']) expect(mend(k, D).stop, k).toMatch(/garage/)
  expect(mend('cabin run', D).stop).toMatch(/garage/); expect(mend('headlamp left', D)).toMatchObject({ guess: true })
})
test('brake lamps keep the car parked', () => { for (const c of D.circuits) if (/brake lamp/i.test(c.name)) expect(steps(c, D)[0].care, c.id).toMatch(/Do not drive/) })
test('a number for the older cover is never given as this car\'s', () => {
  for (const c of D.circuits) { const last = c.fuses[c.fuses.length - 1], s = steps(c, D)[0]; if (last?.box === 'cabin' && !last.byLayout?.['29']) expect(s.title, c.id).toMatch(last.candidates29 ? /^Cabin fuse 2 or 24/ : ['charging', 'power-steering', 'immobiliser', 'engine-computer'].includes(c.id) ? /^(Bonnet fuse [128]\b|Cabin fuse 14\b)/ : /not known/) }
  for (const k of ['cabin29:13', 'cabin23:15', 'cabin23:11']) expect(D.fuses[k].warning, k).toMatch(/Do not take this fuse out.*garage/)
  expect(buy({ key: 'bonnet:13', amps: 20 }, D)).toMatch(/98200-42000/); expect(buy({ key: 'bonnet:6', amps: 40 }, D)).toMatch(/38231/); expect(buy({ key: 'bonnet:2', amps: 40 }, D)).toBe(''); expect(buy({ key: 'bonnet:16', ampsAll: [10, 15] }, D)).toBe('')
})
test('the short list for the search matches the data', () => { expect(list.map(c => c.id)).toEqual(D.circuits.map(c => c.id)); expect(new Set(problems.map(p => p.id)).size).toBe(problems.length) })
it('knows what is asked for', () => {
  for (const q of ['fuse 12', 'fuse', 'blown fuse', 'horn relay', 'fuse box', 'where is the fuse box']) expect(ask(q)?.id, q).toBe('el-fuses')
  for (const q of ['chewed wire', 'rats', 'broken wire', 'mice in the engine']) expect(ask(q)?.id, q).toBe('el-cable')
  for (const q of ['rear wiper', 'radio', 'headlight bulb', 'battery', 'brake light bulb']) expect(ask(q), q).toBeUndefined()
  for (const [q, id] of Object.entries({ 'left headlight not working': 'dip-left', 'headlight out': 'dip-left', 'fuse for radio': 'radio', 'cigarette lighter fuse': 'socket', 'rear wiper dead': 'wiper-rear', 'back wiper not working': 'wiper-rear', 'horn not working': 'horn', "horn doesn't work": 'horn', 'room lamp dead': 'room-lamps', 'interior light not working': 'room-lamps', 'brake lights not working': 'brake-left', 'radoi dead': 'radio', 'drivers window stuck': 'window-driver', 'number plate light out': 'number-plate', 'central locking not working': 'locking', 'heated rear window not working': 'rear-screen' })) expect(ask(q)?.id, q).toBe('el-' + id)
  expect(wanted('fuse 27', D)).toEqual({ box: 'cabin', key: 'cabin29:27' }); expect(wanted('fuse 12 under the bonnet', D)).toEqual({ box: 'bonnet', key: 'bonnet:12' })
  for (const q of ['radio and room lamp dead', 'interior light and radio']) { expect(ask(q)?.id, q).toBe('el-fuses'); expect(wanted(q, D), q).toEqual({ box: 'bonnet', key: 'bonnet:8' }) }
  if (D.relays.horn) expect(wanted('horn relay', D).key).toBe('relay:bonnet:horn')
})
test('one lamp out: the bulb first, unless everything on the fuse is dead', () => {
  const c = (id: string) => D.circuits.find(x => x.id === id)!, ids = (id: string, dead: boolean) => order(c(id), D, 29, dead).map(s => s.id)
  expect(question(c('dip-left'), D)).toEqual(['Left headlamp, main beam']); expect(ids('dip-left', false).slice(0, 2)).toEqual(['causes', 'relay']); expect(ids('dip-left', true)[0]).toBe('fuse')
  expect(question(c('wiper-rear'), D)).toBeNull(); expect(ids('wiper-rear', false)[0]).toBe('fuse')
  const b = order(c('dip-left'), D, 29, false)[0]; expect(b.say[0]).toMatch(/H4/); expect(b.say[1]).toMatch(/wheel arch/); expect(b.part).toMatchObject({ id: 'headlightBulb', side: 'left' })
})
test('a fan that can start by itself says so at every step', () => { for (const id of ['radiator-fan', 'ac-fan']) for (const s of steps(D.circuits.find(c => c.id === id)!, D)) expect(s.care, `${id} ${s.id}`).toMatch(/can start by itself/) })
test('the fuses and relays of the fans warn that a fan can start by itself', () => {
  expect(Object.entries(D.fuses).filter(([, f]) => f.feeds.some(x => /\bfan\b/i.test(x) && !/heater|blower/i.test(x))).map(([k]) => k).filter(k => k.startsWith('bonnet:')).sort()).toEqual(['bonnet:10', 'bonnet:11'])
  for (const k of ['bonnet:10', 'bonnet:11', D.relays['radiator-fan'].slot!, D.relays['ac-fan'].slot!]) expect(fansOwn(k), k).toBe(true)
  expect(fansOwn('bonnet:1')).toBe(false); expect(panel).toMatch(/fansOwn\(s\.key\) && <p className="care">\{FAN\}/)
  expect(steps(D.circuits.find(c => c.id === 'ac')!, D).find(s => s.fuse?.key === 'bonnet:11')?.care).toMatch(/^The fan can start by itself\. Keep your hands clear\./)
})
test('nothing about other cars or missing drawings on the page', () => { for (const c of D.circuits) for (const s of steps(c, D)) expect(s.say.join(' '), c.id).not.toMatch(/American|No drawing|Printed for/); for (const k of Object.keys(D.runs)) { const m = mend(k, D); if ('plugs' in m) expect(m.plugs.join(), k).not.toMatch(/American/) } })
test('beside belt tensioner and ABS wires the page says to leave them alone', () => { for (const k of ['front run bay', 'rear run right', 'rear run left', 'rear panel run', 'x-door-rear-left', 'x-door-rear-right', 'G502']) expect(beside(k, D), k).toMatch(/yellow sleeve/); for (const c of D.circuits) for (const s of steps(c, D)) if (s.id === 'earth' && s.runs?.includes('G502')) expect(s.care, c.id).toMatch(/yellow sleeve/) })
test('no colour code is left in capitals', () => {
  const code = /\b(BLK|WHT|RED|YEL|GRN|BLU|BRN|PNK|ORN|GRY|LT)\b/, texts = [...D.circuits.flatMap(c => steps(c, D).flatMap(s => [s.title, ...s.say, s.care ?? '', ...(s.plugs ?? []).flatMap(p => [p.at, ...p.wires.flatMap(w => [colour(w.colour), plain(w.job)])])])), ...Object.keys(D.runs).flatMap(k => { const m = mend(k, D); return [...D.runs[k].cut, beside(k, D), ...('wires' in m ? [...m.wires, ...m.plugs, m.plug] : [])] }), ...Object.values(D.fuses).flatMap(f => f.feeds), ...Object.values(D.relays).map(r => r.does)]
  expect(texts.filter(x => code.test(x))).toEqual([])
})
test('the fuse of the part itself comes first', () => { for (const [id, k] of [['radiator-fan', 'Bonnet fuse 10, 20 A'], ['ac', 'Bonnet fuse 11, 30 A'], ['ac-fan', 'Bonnet fuse 11, 30 A'], ['blower', 'Bonnet fuse 5, 40 A'], ['mirror-heaters', 'Bonnet fuse 7, 30 A'], ['indicator-left', 'Cabin fuse 4, 10 A'], ['power-steering', 'Bonnet fuse 2, 40 A'], ['abs', 'Bonnet fuse 4 and 15, 40 A and 30 A'], ['charging', 'Bonnet fuse 1, the main fuse, 80 A']]) expect(steps(D.circuits.find(c => c.id === id)!, D)[0].title).toBe(k) })
test('a tap finds the wires beside it', () => { const l = buildLines(), p = l.find(x => x.id === 'headlamp left')!.at!; expect(near(p, l)[0]).toBe('headlamp left'); expect(near([0, 3, 0], l)).toEqual([]) })
test('nobody is told to change the bolted fuses 1 to 3 under the bonnet', () => {
  expect(panel, 'red lines come from redLines and slotLines').not.toMatch(/\bSAFE\b|\bfuseCare\b/)
  for (const n of [1, 2, 3]) { const k = `bonnet:${n}`; expect(D.fuses[k]).toBeTruthy(); for (const l of [[k], ['bonnet:13', k]]) expect(fuseCare(l, null)).toBe(BOLTED); expect(buy({ ...D.fuses[k], key: k }, D)).toBe('') }
  expect(BOLTED).toMatch(/always live.*garage/); expect(fuseCare(['bonnet:13'])).toBe(SAFE); let seen = 0
  for (const c of D.circuits) for (const cover of [29, 23] as const) for (const s of steps(c, D, cover)) {
    if (s.fuse && /^bonnet:[123]$/.test(s.fuse.key)) { seen++; expect(fuseCare([s.fuse.key], D.fuses[s.fuse.key].warning), c.id).toBe(BOLTED); expect(s.say.join(' '), c.id).not.toMatch(/bolted down/) }
    if (s.fuses?.some(x => /^bonnet:[123]$/.test(x.key))) expect(s.care, c.id).toMatch(/always live: leave them to a garage/)
  }
  expect(seen).toBeGreaterThan(2)
})
test('a part that does not turn or move is found like one that does not work', () => {
  for (const [q, id] of Object.entries({ 'starter does not turn': 'starter', 'engine does not turn over': 'starter', 'engine wont turn over': 'starter', 'just clicks when I turn the key': 'starter', 'nothing happens when I turn the key': 'starter', 'rear wiper does not move': 'wiper-rear', 'radio does not turn on': 'radio', 'wipers wont move': 'wiper-front' })) expect(ask(q)?.id, q).toBe('el-' + id)
  for (const q of ['starter', 'engine', 'clicking noise when turning', 'steering wheel hard to turn', 'engine turns over but does not start', 'brakes stuck when moving', 'seat does not move', "engine won't turn off", 'lights wont turn off']) expect(ask(q), q).toBeUndefined()
})
test('not a home job: the garage comes first on the page, and once', () => {
  const twice = (l: (string | undefined)[], w: string) => expect(l.join(' ').match(/garage/gi)?.length, w).toBe(1); let seen = 0
  for (const c of D.circuits) for (const cover of [29, 23] as const) for (const s of steps(c, D, cover)) {
    const r = redLines(s, c, D), l = [r.top, r.fuse, r.care].filter(Boolean)
    if (garage(c) || c.id === 'engine-computer') { seen++; expect(r.top ?? '', c.id).toMatch(/garage/); expect(r.care, c.id).toBeUndefined(); twice([...l, ...s.say], c.id); if (!r.fuse) expect(s.say.join(' '), c.id).not.toMatch(/yourself/) }
    if (/Do not drive/.test(s.care ?? '')) expect(l.join(' '), c.id).toMatch(/Do not drive/)
  }
  expect(seen).toBeGreaterThan(10)
  for (const [k, f] of Object.entries(D.fuses)) { const on = D.circuits.filter(c => f.circuits.includes(c.id)), l = slotLines('fuse', k, f.warning, on); if (on.some(c => garage(c))) { expect(l[0], k).toMatch(/garage/); twice(l, k) } else if (!f.warning && !/^bonnet:[123]$/.test(k)) expect(l, k).toEqual([SAFE]) }
})
test('what the part warns of stands above the fuse, and once', () => {
  let fans = 0
  for (const c of D.circuits) for (const cover of [29, 23] as const) for (const s of steps(c, D, cover)) {
    const r = redLines(s, c, D), l = [r.top, r.fuse, r.care].filter(Boolean).join(' '); expect((l.match(/start by itself/g) ?? []).length, c.id).toBeLessThan(2)
    if (s.id !== 'fuse') continue
    expect(r.care, c.id).toBeUndefined(); if (s.care?.includes(FAN)) { fans++; expect(r.top, c.id).toContain(FAN) } if (/Do not drive/.test(s.care ?? '')) expect(r.top, c.id).toMatch(/Do not drive/)
  }
  expect(fans).toBeGreaterThan(5)
})

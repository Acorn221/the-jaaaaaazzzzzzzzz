/** Turns the data into what the panel says, one step at a time. No React and no three here, so that fault.test.ts can read every text. */
import { careOf, TARGETS } from '../find/targets'
import { CARDS } from '../wiring/cards'
import { BOX, SLOT, type BoxId } from './boxes'
import { says, things } from './words'
import type { Cabin, Circuit, Data, FuseStep, Hard, Level } from './types'

export const SAFE = 'Ignition off first. Fit the rating printed on your fuse cover. Never a bigger one, foil or wire: the wires can catch fire. If it blows again, stop: there is a short.'
export const LEAVE = 'Do not take this fuse out: leave it to a garage.'
export const WIRES = 'Take the negative battery lead off before you touch any wires.'
export const COVER = 'Check the diagram on your fuse cover.'
export const SAME = 'Does your box look like this? If not, use the list in your car’s handbook.'
export const OLDER = 'Your car has the older box. It is not drawn here: go by the numbers on your cover.'
/** The highest number on the cover of the fuse box in the cabin, or that it cannot be read. */
export type Cover = 29 | 23 | 0
export const CHEWED = 'Fuel and brake pipes run beside the wires. Smell of petrol, or a wet spot: do not start the car.'
export const NOT_HOME = 'Leave it to a garage.'
/** Red lines from the parts' own cards, where they are about the wiring as well */
const OF: Partial<Record<Hard, string>> = { airbag: 'srsUnit', fuel: 'purgeValve' }
export const hard = (h: Hard) => (OF[h] ? careOf(TARGETS.get(OF[h]!)!) + (h === 'airbag' ? ' ' + NOT_HOME : '') : NOT_HOME)
/** The red line of a circuit or run that is not for home, or nothing */
export const garage = (x?: { notHome?: Hard; homeRepair?: boolean }) => (x?.notHome ? hard(x.notHome) : x?.homeRepair === false ? NOT_HOME : '')
export const WHOLE = 'Never join it: replace the whole cable.'
export const PLACE = 'Make sure on your car that it is the right wire.'
const ABS_NEAR = 'Leave wires in a yellow sleeve, and those of the ABS, alone.', NEAR_ABS = new Set(['rear run right', 'rear run left', 'rear panel run', 'x-door-rear-left', 'x-door-rear-right', 'G501', 'G502'])
/** The wires of the throttle and the pedal may run in it: no drawing of this car's engine harness was found. */
const NOT_SURE = new Set(['front run', 'rear run', 'low run'])
export const FAN = 'The fan can start by itself. Keep your hands clear.'
/** The fuses and relays that feed a fan */
export const fansOwn = (key: string) => /^(bonnet:1[01]|relay:bonnet:(radiator|condenser) fan)$/.test(key)
/** Remarks about the sources that say nothing to an owner */
const told = (s: string) => s.replace(/ ?No drawing( of this run)? for a right-hand drive car\.| ?Printed for the tail lamp in the same bulb\.?/g, '').trim()
/** Pin counts of the American car are not this car's */
export const plugName = (s: string) => (/American/.test(s) ? s.replace(/^\d+-pin plug/, 'Plug').replace(/ on the American car/, '').replace(/^Plug$/, 'Plug in the boot') : s)

export interface Rated { amps?: number | null; ampsAll?: number[] }
const all = (r: Rated) => [...new Set(r.ampsAll?.length ? r.ampsAll : r.amps == null ? [] : [r.amps])].sort((a, b) => a - b)
export const amps = (r: Rated) => { const l = all(r); return l.length ? `${l.join(' or ')} A` : '' }
/** What to say when the rating is open. */
export const unsure = (r: Rated) => { const n = all(r).length; return n === 1 ? '' : n ? 'Check your fuse cover for the right one.' : 'We do not know its rating. Read it on your fuse cover.' }

/** The fuse of a step as the 2008 car most likely has it, and the number under an older cover. */
export interface Pick extends Rated { key: string; no: number; box: BoxId; level: Level; src: string[]; note?: string }
export function pick(f: FuseStep, cover: Cover = 29): Pick | null {
  if (f.box === 'bonnet') return f.key && f.no ? { ...f, key: f.key, no: f.no } : null
  const c: Cabin | undefined = f.byLayout?.[cover === 23 ? '23' : '29']; return c ? { ...c, box: 'cabin' } : null
}
/** Every number for the cabin box is a likely one. */
export const guessed = (box: BoxId, level: Level) => box === 'cabin' || level !== 'certain'

/** A part of the car, on one side if it has two */
export interface Part { id: string; side?: 'left' | 'right'; /** Written beside it on the car */ name?: string; /** The bulb itself, in metres on the right-hand side of the car, where the whole lamp is one part */ at?: [number, number, number] }
const PARTS: [RegExp, string][] = [[/^horn$/, 'horn'], [/^wiper-front$/, 'wiperMotor'], [/^washers$/, 'washerBottle'], [/^radio$/, 'radio'], [/^instruments$/, 'cluster'], [/^starter$/, 'starter'], [/^charging$/, 'alternator'], [/^room-lamps$/, 'ceilingLamp'], [/^ac$/, 'compressor'], [/^(ac|radiator)-fan$/, 'radiator'], [/^blower$/, 'hvFan'], [/^coils-front$/, 'coilsFront'], [/^coils-rear$/, 'coilsRear'], [/^injectors$/, 'injectors'], [/^mirrors$|^mirror-heaters$/, 'mirrors']]
/** Type from Honda's UK parts list for this car (research/numbers-service.md, Bulbs) and Honda's diagrams */
const BULBS: [RegExp, string, string][] = [[/^(dip|main)-/, 'headlightBulb', 'H4, 60/55 W. One bulb makes both beams.'], [/^side-front/, 'sidelightBulb', 'W5W, 5 W.'], [/^tail-/, 'tailLamps', 'W21/5W, 21/5 W. The brake lamp uses the same bulb.'], [/^brake-(left|right)/, 'tailLamps', 'W21/5W, 21/5 W. The tail lamp uses the same bulb.'], [/^number-plate/, 'plateLamps', 'W5W, 5 W. There are two.'], [/^indicator/, 'frontIndicatorBulb', '21 W, front and rear.'], [/^reversing/, 'tailLamps', '21 W.'], [/^fog-rear/, 'tailLamps', '21 W. Which side has the bulb is not known.']]
/** From the drawn lamp (scene/body/lamps): the round bowl of tail and brake lamp, and the inner cup of the reversing lamp */
const INSIDE: [RegExp, [number, number, number]][] = [[/^(tail|brake)-(left|right)/, [-1.68, 0.984, 0.655]], [/^reversing/, [-1.72, 0.887, 0.62]]]
const partOf = (c: Circuit): Part | undefined => { if (c.id === 'fog-rear') return undefined; const b = BULBS.find(x => x[0].test(c.id)), id = b?.[1] ?? PARTS.find(x => x[0].test(c.id))?.[1]; return id && TARGETS.has(id) ? { id, side: /left$/.test(c.id) ? 'left' : /right$/.test(c.id) ? 'right' : undefined, at: INSIDE.find(x => x[0].test(c.id))?.[1], name: b ? /Bulb$/.test(id) || INSIDE.some(x => x[0].test(c.id)) ? 'The bulb' : 'The bulb is in here' : undefined } : undefined }
/** "Does this still work?" Yes means that the fuse is good. Asked for lamps only, where the bulb is the likelier fault. */
export function question(c: Circuit, d: Data, cover: Cover = 29): string[] | null {
  const f = steps(c, d, cover)[0].fuse, s = f && BULBS.some(x => x[0].test(c.id)) ? c.sameFuse.find(x => x.fuse === f.key) : undefined
  return s ? s.circuits.map(i => d.circuits.find(x => x.id === i)!.name) : null
}
/** The order of the checks: for a lamp the bulb first, unless everything on its fuse is dead. */
export function order(c: Circuit, d: Data, cover: Cover, dead: boolean): Step[] {
  const l = steps(c, d, cover); if (dead || !BULBS.some(x => x[0].test(c.id))) return l
  const b = l.find(s => s.id === 'causes'); return b ? [b, ...l.filter(s => s !== b && (s.id !== 'fuse' || !question(c, d, cover)))] : l
}
export interface Step {
  id: 'fuse' | 'causes' | 'before' | 'relay' | 'plug' | 'earth' | 'path'
  /** On the button that leads here */ go: string; title: string; say: string[]
  /** What is a guess here */ tag?: string; /** What to light up on the car and go to */ part?: Part; fuse?: Pick; /** The other one it may be */ either?: Pick; fuses?: (Pick & { job: string })[]; slot?: string | null; plugs?: Circuit['plugs']; care?: string
  /** Runs to light up, and the plug to go to */ runs?: string[]; plug?: string
  src: string[]; notes: string[]
}
const COLOUR: Record<string, string> = { WHT: 'white', BLK: 'black', RED: 'red', YEL: 'yellow', GRN: 'green', BLU: 'blue', BRN: 'brown', PNK: 'pink', ORN: 'orange', LTG: 'light green', GRY: 'grey' }
/** "WHT/RED" to "white with red stripe"; several stand with commas, and what follows in brackets stays */
export const colour = (w: string): string => w.split(/,\s*/).map(q => { if (!/^[A-Z /]+(\s*\(.*)?$/.test(q)) return plain(q); const [, c, more] = /^([A-Z /]+?)(\s*\(.*)?$/.exec(q) ?? [, q, '']; const [a, b] = c!.replace(/LT GRN/g, 'LTG').split('/').map(x => COLOUR[x.trim()] ?? x); return (b ? `${a} with ${b} stripe` : a) + (more ?? '') }).join(', ')
/** A run that ends at one plug, not a thick bundle */
const single = (r?: string) => (r && !/run|sill|crossing|pillar|join|battery|cable/.test(r) ? r : undefined)
export const drawn = (ids: string[]) => ids.filter(r => r in CARDS)
/** For runs whose place is not from a Honda drawing of this car */
export const cards = (ids: string[]) => (drawn(ids).some(r => CARDS[r].level !== 'car') ? PLACE : '')
/** "Bonnet fuse 3": 3 is another fuse in each box */
export const called = (p: { box: BoxId; no: number | string }, of = 'fuse') => `${p.box === 'bonnet' ? 'Bonnet' : 'Cabin'} ${of} ${p.no}`
/** Colour codes inside a sentence, written out */
export const plain = (s: string) => s.replace(/\b(LT GRN|[A-Z]{3})(\/[A-Z]{3})?\b/g, m => (m.split('/').every(x => x === 'LT GRN' || x in COLOUR) ? colour(m) : m))
/** What feeds the part itself, where the last fuse in the data only feeds its relay or control */
const OWN: Record<string, string[]> = { 'radiator-fan': ['bonnet:10'], 'ac-fan': ['bonnet:11'], ac: ['bonnet:11'], blower: ['bonnet:5'], 'mirror-heaters': ['bonnet:7'], 'indicator-left': ['cabin29:4', 'cabin23:5'], 'indicator-right': ['cabin29:4', 'cabin23:5'], 'power-steering': ['bonnet:2'], abs: ['bonnet:4', 'bonnet:15'], immobiliser: ['bonnet:8'], charging: ['bonnet:1'], 'engine-computer': ['cabin29:14', 'cabin23:20'] }
const LIVE = 'Fuses 1 to 3 under the bonnet are bolted down and always live: leave them to a garage.', bolted = (k: string) => /^bonnet:[123]$/.test(k)
export const BOLTED = 'Bolted down and always live, even with the ignition off. Do not take this fuse out: leave it to a garage.'
/** The red line of a fuse. Nobody is told to change a bolted one: switching the ignition off does not make it dead. */
export const fuseCare = (keys: (string | undefined)[], warning?: string | null, airbag = false) => (keys.some(k => k && bolted(k)) ? BOLTED : warning || (airbag ? LEAVE : SAFE))
const sentences = (t: string) => t.match(/[^.]+\.(?=\s|$)/g)?.map(x => x.trim()) ?? []
const toGarage = (t?: string) => /garage/i.test(t ?? '')
/** The red lines of a check. What the part itself warns of comes first, above the fuse and its picture: not a home job, a fan that starts by itself, do not drive. The garage is named once. */
export function redLines(s: Step, c: Circuit, d: Data): { top?: string; fuse?: string; care?: string } {
  const fuse = s.fuse && fuseCare([s.fuse.key, s.either?.key], d.fuses[s.fuse.key]?.warning, c.notHome === 'airbag')
  if (s.id !== 'fuse') return { fuse, care: s.care }
  return toGarage(fuse) && toGarage(s.care) ? { top: sentences(s.care!).map(x => (toGarage(x) ? fuse : x)).join(' ') } : { top: s.care, fuse }
}
/** The same for a fuse or relay picked from its box, which may feed several things */
export function slotLines(kind: 'fuse' | 'relay', key: string, warning: string | null | undefined, circuits: Circuit[]): string[] {
  const own = kind === 'fuse' ? fuseCare([key], warning, circuits.some(c => c.notHome === 'airbag')) : 'Ignition off before you pull it.'; if (toGarage(own)) return [own]
  const shut = circuits.filter(c => garage(c)); if (!shut.length) return [own]
  if (circuits.length === 1) return [garage(shut[0]), own]
  const names = shut.map((c, i) => (i && !/^[A-Z]{2}/.test(c.name) ? c.name[0].toLowerCase() + c.name.slice(1) : c.name)), rest = [...new Set(shut.flatMap(c => sentences(garage(c)).filter(x => !toGarage(x))))]
  return [[...rest, `${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]}: leave ${names.length > 1 ? 'them' : 'it'} to a garage.`].join(' '), own]
}
/** Said first, above the fuse */
const BEFORE: Record<string, string> = { starter: 'Check the battery and its clamps first.' }
const notes = (...l: ({ note?: string } | undefined | null)[]) => l.flatMap(x => (x?.note ? [x.note] : []))

export function steps(c: Circuit, d: Data, cover: Cover = 29): Step[] {
  const f = c.fuses.map(x => ({ x, p: pick(x, cover) })).filter((q): q is { x: FuseStep; p: Pick } => !!q.p), out: Step[] = [], last = c.fuses[c.fuses.length - 1]
  // the fuse that belongs to the part. If its number is not known for this cover, no other fuse is given in its place
  const own = OWN[c.id] ? f.filter(q => OWN[c.id].includes(q.p.key)) : f.filter(q => q.x === last), two: Pick[] = own.length ? own.slice(1).map(q => q.p) : cover === 23 ? [] : (last?.candidates29 ?? []).map(no => ({ ...d.fuses[`cabin29:${no}`], key: `cabin29:${no}`, no, box: 'cabin' as const }))
  const first = own[0]?.p ?? two.shift(), either = two[0], word = own.length ? 'and' : 'or', stop = c.id === 'engine-computer' ? NOT_HOME : garage(c), notDrive = c.warning?.replace('until at least', 'until') ?? (c.id === 'radiator-fan' ? `${FAN} Do not drive if the engine gets hot.` : c.id === 'ac-fan' ? FAN : '')
  const care = [notDrive, stop].filter(Boolean).join(' ') || undefined, bulb = BULBS.find(x => x[0].test(c.id)), part = partOf(c), reach = bulb && TARGETS.get(bulb[1])?.place.reach
  const good = (k: string) => c.sameFuse.filter(s => s.fuse === k).map(s => s.text), wires = () => (out.some(s => s.care?.includes(WIRES)) ? '' : WIRES), join = (...l: string[]) => l.filter(Boolean).join(' ') || undefined
  // not a home job: the red line names the garage, so the remark does not, and nobody hears "check it yourself" about a fuse that has to stay in
  const remark = c.id === 'radiator-fan' ? '' : !stop ? c.note : first && toGarage(fuseCare([first.key, either?.key], d.fuses[first.key]?.warning, c.notHome === 'airbag')) ? '' : sentences(c.note ?? '').filter(x => !toGarage(x)).join(' ')
  out.push(first
    ? { id: 'fuse', go: 'the fuse', title: `${called(first)}${either ? ` ${word} ${either.no}` : ''}${first.key === 'bonnet:1' ? ', the main fuse' : ''}${amps(first) && `, ${amps(first)}`}${either && amps(either) !== amps(first) ? ` and ${amps(either)}` : ''}`, fuse: first, either, slot: SLOT.has(first.key) ? first.key : null, tag: guessed(first.box, first.level) ? 'Number estimated' : undefined, care,
        say: [...(BEFORE[c.id] ? [BEFORE[c.id]] : []), ...good(first.key), ...(either && word === 'or' ? ['Check both.'] : []), ...(remark ? [remark] : [])], src: first.src, notes: notes(last, own[0]?.p) }
    : { id: 'fuse', go: 'the fuse', title: 'Fuse not known', say: ['We do not know which number it has. ' + COVER], care, src: last?.src ?? [], notes: notes(last) })
  if (stop) return out
  if (c.causes.length || c.switch.v) out.push({ id: 'causes', part, go: bulb ? 'the bulb' : c.causes.length ? 'other causes' : 'the switch', title: bulb ? 'The bulb' : c.causes.length ? 'Other causes' : 'The switch', care: join(notDrive, bulb ? careOf(TARGETS.get(bulb[1])!) : ''),
    say: [...(bulb ? [bulb[2], ...(!reach ? [] : bulb[1] === 'frontIndicatorBulb' ? [`Front bulb: ${reach[0].toLowerCase()}${reach.slice(1)}`, 'Rear bulb: with the tailgate open, behind a cover that prises off.'] : [reach])] : []), ...c.causes.slice(bulb ? 1 : 0).map(x => plain(x.v)), ...(c.switch.v && !/not known/.test(c.switch.v) ? [`Switch: ${plain(c.switch.v).replace(/\.$/, '')}.`, ...notes(c.switch).map(plain)] : [])], src: [...c.causes.flatMap(x => x.src), ...c.switch.src], notes: [] })
  for (const r of c.relays) {
    const x = d.relays[r.id]; if (!x) continue
    const s = x.slot ? SLOT.get(x.slot) : undefined, swap = d.swapTest.relays.includes(r.id)
    out.push({ id: 'relay', go: 'the relay', title: x.name, slot: s?.key ?? null, tag: s && (r.level !== 'certain' || x.level !== 'certain') ? 'Position estimated' : undefined, care: 'Ignition off before you pull it.',
      say: [s ? `In ${BOX[s.box].name}, ${s.where}.` : 'We do not know its place. ' + COVER, x.part ? `Part number ${x.part}.` : 'Part number not known.', ...(swap ? [d.swapTest.text] : [])], src: [...x.src, ...r.src, ...(swap ? d.swapTest.src : [])], notes: notes(x, r) })
  }
  const rest = f.filter(q => !(own.length ? own : f.slice(0, 0)).includes(q)).reverse(), hazard = /^indicator/.test(c.id)
  if (rest.length) out.push({ id: 'before', go: 'the other fuses', title: 'The other fuses on its way', say: ['Check these if other things are dead too.'], care: rest.some(q => bolted(q.p.key)) ? LIVE : undefined, fuses: rest.map(q => ({ ...q.p, job: [hazard && q.p.key === 'bonnet:14' ? 'Only if the hazard lights are dead too.' : q.x.job + '.', ...good(q.p.key)].join(' ') })), src: rest.flatMap(q => q.p.src), notes: c.relaysNote ? [c.relaysNote] : [] })
  const runs = drawn(c.route.runs), end = single(runs[0]), lamp = end ? [end] : []
  if (c.plugs.length) out.push({ id: 'plug', go: c.plugs.length > 1 ? 'the plugs' : 'the plug', title: c.plugs.length > 1 ? 'The plugs' : 'The plug', say: ['Look for green, burnt or loose pins.'], plugs: c.plugs, tag: c.plugs.some(p => p.level !== 'certain') ? 'Colours estimated' : undefined, part: lamp.length ? undefined : part, care: join(notDrive, wires(), cards(lamp)), runs: lamp, plug: end, src: c.plugs.flatMap(p => p.src), notes: [...c.plugs.flatMap(p => notes(p)), ...new Set(c.plugs.flatMap(p => (p.wiresFrom ? [`Colours: ${p.wiresFrom}.`] : [])))] })
  for (const e of c.earths) {
    const x = e.id ? d.earths[e.id] : undefined; if (!x?.where && !e.note) continue
    const r = drawn(x?.run ? [x.run] : [])
    out.push({ id: 'earth', go: 'the earth', title: 'The earth point', say: [...(x?.where ? [`${told(x.where).replace(/\.$/, '')}.`, 'It must be tight, clean and free of rust.'] : []), ...(e.note && told(e.note) ? [told(e.note)] : [])], tag: x?.where && (e.level !== 'certain' || x.level !== 'certain') ? 'Position estimated' : undefined, care: x?.where ? join(wires(), NEAR_ABS.has(x.run ?? '') ? ABS_NEAR : '', cards(r)) : undefined, runs: r, plug: r[0], src: [...e.src, ...(x?.src ?? [])], notes: notes(x) })
  }
  const earth = c.earths.flatMap(e => (e.id && d.earths[e.id]?.run ? [d.earths[e.id].run!] : [])), way = [...new Set([...(runs.length ? drawn(['battery to box']) : []), ...runs, ...drawn(earth)])], words = told(plain(c.route.words ?? '')).replace(/ ?(The branch itself is not drawn|The exact spot is likely, not proven)\./g, '')
  out.push({ id: 'path', go: 'the wires', title: 'The way of the wires', say: [words, !runs.length ? (/not drawn/i.test(words) ? '' : 'Not drawn on the car.') : f.some(q => q.p.box === 'cabin') || /not drawn/i.test(c.route.words ?? '') ? 'Not all of it is drawn.' : ''].filter(Boolean), tag: c.route.level !== 'certain' ? 'Route estimated' : undefined, care: join(wires(), cards(way)), runs: way, src: c.route.src, notes: [] })
  for (const s of out) if ((/-fan$/.test(c.id) || [s.fuse, s.either, ...(s.fuses ?? [])].some(x => x && fansOwn(x.key))) && !s.care?.includes(FAN)) s.care = join(FAN, s.care ?? '')
  return out
}

/** "fuse 12", "horn relay": what the fuse page opens on. */
/** The fuse that things which stopped together share: the one with the fewest others on it. */
export function shared(q: string, d: Data): string | undefined {
  const parts = things(q), hit = parts.map(p => d.circuits.filter(c => says(p, c)).map(c => c.id)); if (hit.length < 2 || hit.some(h => !h.length)) return
  return Object.entries(d.fuses).filter(([k, f]) => SLOT.has(k) && hit.every(h => h.some(i => f.circuits.includes(i)))).sort((a, b) => a[1].circuits.length - b[1].circuits.length)[0]?.[0]
}
export function wanted(q: string, d: Data): { box: BoxId; key?: string } {
  const both = shared(q, d); if (both) return { box: SLOT.get(both)!.box, key: both }
  const t = q.toLowerCase(), n = /\b(\d{1,2})\b/.exec(t)?.[1], box: BoxId | null = /dash|cabin|inside|interior|passenger/.test(t) ? 'cabin' : /bonnet|engine|bay/.test(t) ? 'bonnet' : null
  if (/relay/.test(t)) {
    const w = t.split(/[^a-z]+/).filter(x => x.length > 2 && !/^(relays?|the|where|for|bonnet|cabin|dash)$/.test(x)), hits = Object.values(d.relays).filter(r => r.slot && SLOT.has(r.slot) && w.length && w.every(x => (r.name + ' ' + r.does).toLowerCase().includes(x)))
    hits.sort((a, b) => Number(w.every(x => b.name.toLowerCase().includes(x))) - Number(w.every(x => a.name.toLowerCase().includes(x))))
    if (hits[0]) return { box: SLOT.get(hits[0].slot!)!.box, key: hits[0].slot! }
  }
  // a number stands in both boxes up to 16: only the box is asked for then
  if (n && !/relay/.test(t)) { const inBay = SLOT.has(`bonnet:${n}`), inCar = SLOT.has(`cabin29:${n}`); const b = box ?? (inBay && !inCar ? 'bonnet' : !inBay && inCar ? 'cabin' : null); if (b) return { box: b, key: SLOT.has(`${b === 'bonnet' ? 'bonnet' : 'cabin29'}:${n}`) ? `${b === 'bonnet' ? 'bonnet' : 'cabin29'}:${n}` : undefined } }
  return { box: box ?? 'bonnet' }
}
/** "Radio and room lamps": what somebody named, as it stands on this fuse */
export const both = (q: string, key: string, d: Data) => { const l = [...new Set(things(q).flatMap(p => d.circuits.find(c => says(p, c) && d.fuses[key]?.circuits.includes(c.id))?.name ?? []))]; return l.length > 1 ? `${l.map((x, i) => (i ? x[0].toLowerCase() + x.slice(1) : x)).join(' and ')} are on this fuse.` : '' }
/** The line on the page of a run that lies beside ABS wires */
export const beside = (id: string, d: Data) => d.runs[id]?.note ?? (NEAR_ABS.has(id) ? ABS_NEAR : '')
/** The number to ask for at the parts counter, only where one rating is sure. */
export function buy(p: { key: string } & Rated, d: Data) {
  const l = all(p); if (l.length !== 1 || bolted(p.key)) return '' // the bolted ones are not a home job
  const no = p.key.split(':')[1], block = p.key.startsWith('bonnet:') && +no <= 6, b = d.buy.find(x => (block ? new RegExp(`Under-bonnet no\\. (\\d, )*(\\d and )?${no}\\b|no\\. 4, 5 and 6`).test(x.fits) && x.what.includes(` ${l[0]} A`) && (+no > 3) === /push-in/.test(x.what) : x.what === `Small blade fuse (mini), ${l[0]} A`))
  return b ? `New one: ${b.what[0].toLowerCase()}${b.what.slice(1)}, Honda number ${b.part}.` : ''
}
/** What a run's page says about mending it: only the red line where it is not a home job */
export function mend(id: string, d: Data): { stop: string } | { stop: ''; plugs: string[]; wires: string[]; harness: string; plug: string; guess: boolean; tape: string } {
  const r = d.runs[id], stop = garage(r) || (CARDS[id]?.srs ? hard('airbag') : '') || (r?.replaceWhole ? (r.note ? NOT_HOME : `${WHOLE} ${NOT_HOME}`) : !r || NOT_SURE.has(id) || r.cut.some(x => /not known/i.test(x)) ? NOT_HOME : ''); if (stop) return { stop }
  const plug = r?.repairPlug?.v?.replace(/\.$/, '') ?? '', up = (s: string) => s[0].toUpperCase() + s.slice(1)
  return { stop: '', plugs: (r?.plugs ?? []).map(plugName), wires: r?.wires.length ? [...r.wires.map(w => `${up(colour(w.colour))}: ${plain(w.job)}`), ...(r.moreWires ? ['More wires than these run here.'] : [])] : ['Not known.'], harness: r?.harness ? `Harness number ${r.harness}.` : 'Harness number not known.', plug: plug && plug + '.', guess: /\d{5}/.test(plug), tape: d.buy.find(b => b.what === 'Rodent tape')?.part ?? '' }
}
export const AREAS = ['behind the engine', 'engine bay front', 'engine', 'under the car', 'cabin floor', 'dash', 'doors', 'boot', 'tailgate']

import { askAll as askFault, problems as FAULTS } from '../fault/problems'
import { edits, search, words } from '../find/search'
import { TARGETS } from '../find/targets'
import { AREA, asProblem, cardOf, hurry, OLD, old, placeOf, source, SYMPTOMS, type OldArea } from './ageing'
import { GAS, SHUT, STEER, STOPS } from './also'
import { LIST } from './problems'
import type { Likely, Problem } from './types'

/** Researched answers in place of ours: ours on the left, theirs on the right. Owners' words of both are kept, and our warning if theirs has none. */
const INSTEAD: Record<string, string> = {
  'water-boot': 'waterBoot', 'wet-carpet': 'waterFrontFoot', 'mist-inside': 'misting', 'coolant-leak': 'coolantLeak', overheating: 'overheat', 'oil-leak': 'oilLeak', 'petrol-smell': 'fuelSmell', 'burning-smell': 'burnSmell', musty: 'musty', 'knock-bumps': 'knockBumps', 'knock-rear': 'knockRear', 'knock-pull': 'clonkPull',
  'squeal-start': 'beltSqueal', 'vib-idle': 'vibIdle', vibration: 'vibSpeed', 'brake-noise': 'brakeSqueal', 'brake-soft': 'softBrake', 'brake-fluid': 'brakeFluidLeak', handbrake: 'handbrakeWeak', 'click-turn': 'clickTurn', hum: 'humSpeed', 'rattle-under': 'flapUnder', 'rattle-inside': 'trimRattle', 'wind-noise': 'windNoise', 'hard-gear': 'hardGear',
  'clutch-pedal': 'softClutch', 'steering-play': 'vagueSteer', 'steering-heavy': 'stiffSteer', 'door-handle': 'doorStuck', wipers: 'wiperNoise', washers: 'washersDead', 'heater-cold': 'heaterCold', 'ac-warm': 'acWeak', rough: 'misfire', hiss: 'whistleEngine', 'trim-loose': 'looseBits', 'headlight-mist': 'mistLamp', 'headlight-yellow': 'dimHead',
}
/** What the research leaves out because it is not rubber or plastic, but owners have to look at too: put behind its list. */
const ALSO: Record<string, string[]> = { rough: ['egr', 'plugIn'], 'brake-noise': ['brakeF'], overheating: ['coolantTank', 'thermostat', 'radiator'], 'heater-cold': ['thermostat', 'coolantTank'], 'burning-smell': ['clutch', 'loom'], 'steering-heavy': ['eps'], 'ac-warm': ['acCondenser', 'compressor'] }
/** How many of the researched causes stay in front of ours. Pads, plugs, low coolant and the power steering are no old rubber, so the research names them last or not at all. */
const BEFORE: Record<string, number> = { 'brake-noise': 0, rough: 1, 'steering-heavy': 0 }
/** Phrases of theirs that another page answers better */
const NOT: Record<string, RegExp> = { hardGear: /loose|sloppy/, looseBits: /lining|bonnet/, bootStuck: /stay up|falls/, doorStuck: /window/, mistLamp: /rear/, fumes: /blowing|loud/, misfire: /light/, brakeLightsOn: /battery/ }
/** Owners' words the research does not have */
const MORE: Record<string, string[]> = { creakSteer: ['squeak when turning', 'squeaking when turning the wheel', 'steering squeaks', 'creak when turning'], absLight: ['abs', 'abs fault', 'abs light'], softClutch: ['clutch not working', 'clutch gone'] }
const TITLE: Record<string, string> = { rearElec: 'Things in the tailgate or a door come and go' }
/** Answered by the fault finder's page, which shows what wears there as well (also.ts). Left: ours, right: theirs. */
const THEIRS: Record<string, string> = { absLight: 'el-abs' }
/** `~id` in problems.ts */
const small = (x: Likely): Likely => { const o = x.id?.startsWith('~') ? old(x.id.slice(1)) : undefined; return o ? { ...x, id: cardOf(o), name: o.name, where: placeOf(o), urgent: x.urgent ?? hurry(o), known: o.known ? (o.firm ? 2 : 1) : undefined, old: o.mark ? o.id : undefined } : x }
const theirs = new Map(SYMPTOMS.filter(s => s.id !== 'bouncy').map(s => { const p = asProblem(s); return [s.id, { ...p, title: TITLE[s.id] ?? p.title, ask: [...p.ask.filter(a => !NOT[s.id]?.test(a)), ...(MORE[s.id] ?? [])] }] }))
const worn: Problem[] = LIST.map(p => {
  const t = theirs.get(INSTEAD[p.id] ?? ''); if (!t) return { ...p, parts: p.parts.map(small), from: [...new Set([...(p.from ?? []), ...p.parts.flatMap(x => (x.id?.startsWith('~') ? old(x.id.slice(1))?.sources ?? [] : []).map(source))])] }; theirs.delete(t.id)
  const ours = p.parts.filter(x => x.id && ALSO[p.id]?.includes(x.id) && !t.parts.some(y => y.id === x.id && !y.old)), n = BEFORE[p.id], mixed = n !== undefined && ours.length > 0
  let parts = mixed ? [...t.parts.slice(0, n), ...ours, ...t.parts.slice(n)] : [...t.parts, ...ours]
  if (p.id === 'overheating') { const low = parts.filter(x => x.id === 'coolantTank' && !x.old); parts = [...low, ...parts.filter(x => !low.includes(x))] }
  return { ...t, id: p.id, title: p.title, ask: [...new Set([...p.ask, ...t.ask])], stop: t.stop ?? p.stop, sourced: t.sourced && !mixed && p.id !== 'overheating', from: [...new Set([...(t.from ?? []), ...(ours.some(x => x.known) ? p.from ?? [] : [])])], parts }
})
/** Warnings the research left out */
const warn = (p: Problem): Problem => {
  if (p.id === 'sweetSmell') return { ...p, stop: worn.find(q => q.id === 'coolant-leak')?.stop }
  if (p.id === 'creakSteer') return { ...p, stop: 'If the steering knocks, binds or feels loose, do not drive on: have it checked.' }
  // the same as on the fault finder's page for the same complaint
  if (p.id === 'steering-heavy') return { ...p, stop: `${STEER} The electric help is always live, even with the ignition off: leave its fuse and wires to a garage.` }
  if (p.id === 'ac-warm') return { ...p, stop: `${GAS} The fans can start by themselves: keep your hands clear of them and of the belt.` }
  if (p.id === 'door-handle') return { ...p, stop: SHUT }
  return p.id === 'vibration' ? { ...p, stop: `${p.stop ?? ''} If a wheel was off recently, check the wheel nuts before you drive on.`.trim() } : p
}
/** Their page for one of our symptoms keeps our "do not drive" */
const faults = FAULTS.map(p => { const mine = Object.keys(THEIRS).find(k => THEIRS[k] === p.id), stop = STOPS[p.id.slice(3)] ?? (mine && theirs.get(mine)?.stop); return stop ? { ...p, stop } : p })
export const PROBLEMS: Problem[] = [...faults, ...[...worn, ...theirs.values()].map(warn)]
export const problem = (id: string) => PROBLEMS.find(p => p.id === id)

/** Words that mean the same when something is wrong. Each line is one meaning; its first word stands for it. */
const SAME = ['knock knocking knocks clunk clunking clunks clonk clonking thud thudding thump thumping bang banging bangs clank clanking donk dunk', 'squeal squealing squeals squeak squeaking squeaks squeaky screech screeching chirp chirping squeel sqeal', 'rattle rattling rattles tinny buzz buzzing jingle rattly',
  'whine whining whines whiny', 'hum humming hums drone droning rumble rumbling roar roaring growl growling', 'grind grinding grinds scrape scraping scrapes graunch graunching', 'click clicking clicks tick ticking ticks clicky', 'hiss hissing hisses', 'whistle whistling whistles',
  'leak leaks leaking leaked leaky drip dripping drips dripped weeping seeping pissing', 'wet damp soaked soaking puddle flooded floods moist sodden soggy swimming', 'mist misted misting condensashun condensated misty fog fogged fogging foggy steamed condensation moisture', 'smell smells smelling smelly stink stinks stinking whiff pong pongs', 'burn burning burnt burned',
  'smoke smoking smokes smoky smokey', 'loose floppy wobbly sloppy wobbles wobbling wobble wobbly play', 'shake shakes shaking vibration vibrates vibrating vibrate judder juddering judders shudder shuddering', 'break broken broke snapped snap snaps cracked crack split splitting busted knackered bust',
  'stuck stick sticking sticks jammed seized jam', 'stiff heavy hard', 'cold freezing', 'hot overheat overheating overheats overheated boiling', 'petrol fuel', 'bump bumps pothole potholes speedbump speedbumps humps hump', 'start starting starts startup started', 'turn turning turns corner corners cornering bends lock',
  'brake brakes braking', 'gearstick gearlever gearknob shifter', 'aircon ac airconditioning', 'coolant antifreeze', 'steering steer', 'windscreen windshield', 'headlight headlights headlamp headlamps headlite headlites', 'fall falls falling fell drop drops dropped dropping droops drooping', 'hang hangs hanging hung sag sagging sags dangling', 'back rear', 'inside interior', 'under underneath beneath',
  'wheel wheels', 'window windows', 'wiper wipers', 'door doors', 'light lights lamp lamps', 'boot trunk hatch', 'tyre tyres tire tires', 'not wont doesnt dont cant isnt aint no never stopped refuses', 'slip slips slipping slipped', 'pull pulls pulling', 'smear smearing smeering smeering smeary smears streaks streaky streak', 'handbrake', 'hose hoses pipe pipes', 'lose losing loss losses disappearing vanishing', 'work working works', 'mould mouldy musty mildew', 'carpet carpets mat mats', 'footwell footwells', 'fast quick quickly', 'engine motor', 'suspension', 'blow blowing blows', 'jerk jerks jerky jerking hesitates hesitation stutters stutter lumpy', 'misfire misfires misfiring']
const MEAN = new Map(SAME.flatMap(l => { const w = l.split(' '); return w.map(x => [x, w[0]] as const) }))
const JOIN: [RegExp, string][] = [[/\bgear ?(stick|stik|lever|knob|shift(er)?)\b/g, 'gearstick'], [/\bhead ?(light|lamp)s?\b/g, 'headlight'], [/\b(air ?con(ditioning|ditioner)?|a ?\/ ?c|air conditioning)\b/g, 'aircon'], [/\bhand ?brake|parking brake\b/g, 'handbrake'], [/\bfoot ?wells?\b/g, 'footwell'], [/\bspeed ?bumps?\b/g, 'bumps'], [/\bwind ?(screen|shield)\b/g, 'windscreen'], [/\bstart(ing|s)? up\b/g, 'start'], [/\bsteam(ed|ing)? up\b/g, 'misted'], [/\bstay(s|ing)? up\b/g, 'stay'], [/\bcan ?not\b/g, 'cant'], [/\bburn(t|ing) rubber\b/g, 'burning rubber'], [/\bfull lock\b/g, 'lock'], [/\bknock sensor\b/g, 'knocksensor'], [/\bhot air\b/g, 'hotair'], [/\btail ?gate|boot ?(lid|door)|back door|hatch(back)? door\b/g, 'boot'], [/\bheat shield\b/g, 'heatshield'], [/\bscreen ?wash(er)?\b/g, 'washer'], [/\bpower steering\b/g, 'steering']]
const SMALL = new Set('the a an my is are it its of for to in on and car honda jazz i im ive when while with from at that this there has have get gets getting got some s t very really bit bits comes coming come goes going go up out after into over noise sound sounds noisy make makes making me by be was after under-'.split(' '))
/** Any of these says that something is wrong. Without one, a search is for a part and gives no answer page. */
const COMPLAINT = new Set('knock squeal rattle whine hum grind click hiss whistle leak wet mist smell burn smoke loose shake break stuck stiff hot fall hang not slip smear lose mould jerk misfire steam yellow cloudy hazy dull faded bouncy low leaning crooked slow rough weak soft spongy sink sinks sinking wrong fault faulty problem noise blocked hole worn musty draught draughty creak creaking twang scraping dragging drift drifts wander wanders wandering uneven failed failure fails dead cutting stalling stalls stall pulsing pulse hunting crunch crunches crunching jolt fumes blow perished rotten brittle gone empty topping steam yellowed dim warm sticky sweet lumpy flapping'.split(' '))

const joined = (s: string) => { for (const [r, to] of JOIN) s = s.replace(r, to); return s }
const raw = (q: string) => joined(q.toLowerCase().normalize('NFKD').replace(/[’'`]/g, '')).split(/[^a-z0-9]+/).filter(Boolean)
const mean = (w: string) => MEAN.get(w) ?? w
/** Noise words count only when nothing else says what kind of noise it is. */
const strip = (l: string[]) => l.filter(w => !SMALL.has(w))
const PHRASES = PROBLEMS.filter(p => !p.panel).flatMap(p => p.ask.map(a => ({ p, w: [...new Set(strip(raw(a)).map(mean))] })))
const KNOWN = new Set([...PHRASES.flatMap(x => x.w), ...MEAN.keys(), ...COMPLAINT, ...SMALL, 'fuse', 'fuses', ...[...TARGETS.values()].flatMap(t => words(t.name + ' ' + (t.place.also ?? '')))])
const SPELL = [...new Set([...PROBLEMS.filter(p => !p.panel).flatMap(p => p.ask.flatMap(raw)), ...MEAN.keys(), ...COMPLAINT])].filter(w => w.length > 3)
/** Words of parts and places, and those that belong to each answer */
const PART = new Set([...TARGETS.values()].flatMap(t => words(t.name).map(mean))); for (const x of 'side driver drivers passenger passengers front back left right upper lower inside under of the car s air water oil end'.split(' ')) PART.delete(x)
/** Water here is water where it should not be. */
const PLACE = new Set('boot footwell headlight light inside carpet under floor door seat'.split(' '))
const OWN = new Map(PROBLEMS.map(p => [p, new Set([...PHRASES.filter(x => x.p === p).flatMap(x => x.w), ...p.parts.flatMap(x => words(`${x.name ?? ''} ${TARGETS.get(x.id ?? '')?.name ?? ''}`).map(mean))])]))
/** A word nobody knows is taken for the nearest one that is known. */
function spell(w: string) {
  if (KNOWN.has(w) || w.length < 4 || /\d/.test(w)) return w
  const most = w.length > 6 ? 2 : 1; let best = w, d = most + 1
  for (const k of SPELL) { const e = edits(w, k, most) + (k[0] === w[0] ? 0 : 0.5); if (e < d) { d = e; best = k } }
  return best
}
const count = new Map<string, number>(); for (const x of PHRASES) for (const w of x.w) count.set(w, (count.get(w) ?? 0) + 1)
const weigh = (w: string) => Math.log(1 + PHRASES.length / (1 + (count.get(w) ?? 0)))
const sum = (l: Iterable<string>) => { let s = 0; for (const w of l) s += weigh(w); return s }

export interface Hit { /** answers, best first */ list: Problem[]; /** Something is wrong, but we have no answer: where to look round, null if the search does not say where */ lost?: OldArea | null; /** The question is about age itself: the parts it names, if any, and where */ aged?: Aged }
export interface Aged { area: OldArea | null; parts: { /** in ageing.json */ id: string; name: string; where: string; /** The card that says it, for what has no card of its own among the small parts */ card: string | null }[] }
/** "Perished", "old rubber", "cracked hose": words for age alone, or for decay together with something that perishes */
const AGE = /\b(perish\w*|age?ing|aged|brittle|old cars?|rubber and plastic)\b/, DECAY = /\b(old|cracked|cracking|split|splitting|rotten|hardened|dried|worn|crumbling|degraded)\b/, STUFF = /\b(rubbers?|plastics?|hoses?|pipes?|seals?|bush|bushes|boots?|gaiters?|grommets?|gaskets?|mounts?|mountings?|belts?|clips?|foam|sealant|sealer|tyres?|tires?|blades?)\b/
const VAGUE = /^(perish\w*|age?ing|aged|brittle|rubbers?|plastics?|old|cracked|cracking|split|splitting|rotten|hardened|dried|worn|crumbling|degraded|parts?|what|which|buy|buying)$/
const RANK = { stop: 0, soon: 1, later: 2 }, one = (w: string) => { const m = mean(w); return m.length > 3 ? m.replace(/s$/, '') : m }
function aged(q: string): Aged | undefined {
  const typed = raw(q), l = [typed, typed.map(spell)].find(w => { const t = w.join(' '); return AGE.test(t) || (DECAY.test(t) && STUFF.test(t)) }); if (!l) return
  const w = strip(l).filter(x => !VAGUE.test(x)).map(one)
  const parts = w.length ? OLD.filter(o => { const n = raw(o.name).map(one); return w.every(x => n.includes(x)) }).sort((a, b) => RANK[a.urgency] - RANK[b.urgency]).slice(0, 6) : []
  return { area: w.length ? whereAbout(strip(l).map(mean)) : null, parts: parts.map(o => ({ id: o.id, name: o.name, where: placeOf(o), card: o.mark ? null : cardOf(o) })) }
}
const cache = new Map<string, Hit>()
export function answers(q: string): Hit { let h = cache.get(q); if (!h) { if (cache.size > 200) cache.clear(); const old = aged(q); h = work(q); if (old) h = { list: h.list, aged: old }; cache.set(q, h) } return h }
function work(q: string): Hit {
  // "clutch" is the one under the pedal, unless the air conditioning is named
  const pedal = /\bclutch\b/i.test(q) && !/\b(ac|a\/c|air|aircon|compressor|magnetic)\b/i.test(q)
  const fault = askFault(q).filter(p => !(pedal && p.id === 'el-ac')).map(p => problem(p.id) ?? p)
  const all = joined(raw(q).map(spell).join(' ')).split(' ').filter(Boolean), w = [...new Set(strip(all).map(mean))], bad = w.some(x => COMPLAINT.has(x)) || /\bnois[ey]/.test(all.join(' ')) || w.includes('water') && w.some(x => PLACE.has(x)) && !/\b(pump|bottle|sensor|tank)\b/.test(q), has = new Set(w)
  if (!w.length || w.join() === 'not') return { list: fault } // "no sound": "no" alone says nothing
  const own = sum(w), best = new Map<Problem, number>()
  for (const { p, w: f } of PHRASES) {
    const both = f.filter(x => has.has(x)); if (!both.length || !bad && !(w.length > 1 && both.length === f.length && f.length === w.length)) continue
    if (!both.some(x => COMPLAINT.has(x)) && f.some(x => COMPLAINT.has(x)) && w.some(x => COMPLAINT.has(x))) continue // the same part, but another fault
    const away = w.some(x => PART.has(x) && !COMPLAINT.has(x) && !OWN.get(p)!.has(x)) // it is about another part
    const s = sum(both) / Math.sqrt(sum(f) * own) * (away ? 0.7 : 1); if (s > (best.get(p) ?? 0)) best.set(p, s)
  }
  const got = [...best].sort((a, b) => b[1] - a[1]), top = got[0]?.[1] ?? 0
  const list = got.filter(([, s]) => s >= 0.62 && s > top - 0.12).slice(0, 3).map(g => g[0])
  // one answer for one fault: theirs stands, and names our worn parts itself
  if (fault.length) return { list: [...fault, ...list.filter(p => !THEIRS[p.id] && p.id !== 'rearElec')].slice(0, 4) }
  const one = [...new Set(list.map(p => (THEIRS[p.id] ? problem(THEIRS[p.id]) ?? p : p)))]
  return one.length || !bad ? { list: one } : { list: one, lost: whereAbout(w) }
}
const SPOT: [RegExp, OldArea][] = [[/^(engine|bonnet|belt|radiator|coolant|battery)$/, 'bay'], [/^(under|wheel|tyre|brake|suspension|exhaust|gearbox|clutch|bump|turn|steering|underside)$/, 'under'], [/^(door|boot|window|roof|mirror|sill|headlight|bumper|light|wiper|windscreen|back)$/, 'doors'], [/^(inside|dash|dashboard|seat|seats|cabin|carpet|footwell|vents|gearstick|heater|aircon|glovebox|radio)$/, 'cabin']]
function whereAbout(w: string[]): OldArea | null {
  for (const [r, a] of SPOT) if (w.some(x => r.test(x))) return a
  const rest = w.filter(x => !COMPLAINT.has(x)).join(' '), t = rest ? search(rest)[0] : undefined
  return t ? AREA[t.place.area] : null
}

import { PARTS, type PartInfo } from '../../data/parts'
import type { UI } from '../../store'
import { BOXES, INNER } from './boxes'
import { AREAS, BELOW, placeOf, type Area, type Box, type Place } from './places'
import { SPOTS } from './spots'

/** Everything the finder can show: every card, and the pieces in spots.ts. */
export interface Target extends PartInfo { id: string; part: string; place: Place; box?: Box }
/** Notices that no page of Honda's gives. Their cards say so where they name their sources. */
export const PRACTICE = new Set('radiator radiatorCap coolantTank belt alternator compressor wheel spareWheel toolKit battery batteryTerminals batteryTray fuelCap fuelFlap brakeF brakeR brakePipes servo absUnit handbrake windowRegulator bonnetStay gasStruts injectors engineMount gearCase acCondenser brakePipeNuts absPlug brakeFluid fuseBox fuseBoxCabin exhaust catalyst rearSilencer'.split(' '))
const noted = (id: string, e: PartInfo['evidence']) => e && PRACTICE.has(id) ? { ...e, note: e.note + ' Safety advice: general workshop practice.' } : e
const all: Target[] = [
  ...Object.entries(PARTS as Record<string, PartInfo>).map(([id, p]) => ({ ...p, id, part: id, evidence: noted(id, p.evidence), place: placeOf(id, BOXES[id], INNER.has(id)), box: BOXES[id] })),
  // a piece that has been given a card of its own is listed once, as that card
  ...Object.entries(SPOTS).filter(([id]) => !(id in PARTS)).map(([id, s]) => ({ name: s.name, text: s.text, evidence: noted(id, s.evidence), id, part: s.part ?? id, place: s.place, box: BOXES[id] })),
]
export const TARGETS = new Map(all.map(t => [t.id, t]))
/** The entry being looked at: a piece of a part if one was asked for, else the part. */
export const currentId = (u: Pick<UI, 'selected' | 'focus'>) => (u.focus && TARGETS.get(u.focus)?.part === u.selected ? u.focus : u.selected)

const mid = (b: Box) => [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2] as const
/** The car's own left and right, whichever way you look at it. */
export function sideOf(b?: Box): 'left' | 'right' | 'middle' | 'both' | '' {
  if (!b) return ''
  const z = mid(b)[2]
  if (Math.abs(z) < 0.12 && b[5] - b[2] > 0.75) return 'both'
  return z > 0.15 ? 'right' : z < -0.15 ? 'left' : 'middle'
}
const SIDE = { left: 'left (passenger\'s) side', right: 'right (driver\'s) side', middle: 'middle', both: '', '': '' }
const LEAD: Record<Area, string> = { bay: 'Under the bonnet', engine: 'Inside the engine', gearbox: 'Gearbox end of the engine, under the bonnet', corner: 'At the wheels', under: 'Under the car', cabin: 'Inside the cabin', doors: 'Doors', boot: 'In the boot', outside: 'Outside the car', steel: 'Steel body' }
/** Where a part is, in one line. */
export function whereIs(t: Target) {
  const pair = t.box && PAIRED.has(t.id), side = t.id === 'body' || t.place.area === 'engine' ? '' : pair ? 'both sides' : SIDE[sideOf(t.box)]
  const low = t.place.reach === BELOW
  return [low && t.place.area === 'bay' ? 'Under the engine' : low && t.place.area === 'gearbox' ? 'Under the car, on the gearbox' : LEAD[t.place.area], side, t.place.near].filter(Boolean).join(', ')
}
/** Fitted once on each side: shown on the driver's side first. */
export const PAIRED = new Set(Object.keys(BOXES).filter(k => BOXES[k][6] === 1))
const REACH: Record<Area, string> = {
  bay: 'From above, with the bonnet open.', engine: 'Only with the engine taken apart.', gearbox: 'Only with the gearbox out of the car.', corner: 'With the wheel off.',
  under: 'From underneath, with the car raised and supported on stands.', cabin: 'From inside the car.', doors: 'With the door open.', boot: 'With the boot open.', outside: 'From outside.', steel: 'Part of the welded body.',
}
export const reachOf = (t: Target) => t.place.reach ?? REACH[t.place.area]

const UNDER = 'Never go under a car held only by a jack. Use stands on hard, level ground, at the car\'s four jacking points.'
const RAISED = 'Never go under a car held only by a jack: use stands on hard, level ground, at its four jacking points.'
const GARAGE = 'If you have not done this work before, leave it to a garage.', FUEL = 'Petrol catches fire easily. No flames or sparks. Leave this to a garage.', HOT = 'Let the engine cool first. Never open the cooling system while it is hot.', GAS = 'The air conditioning is under pressure even with the engine off. Never open its pipes: a garage with the right equipment has to do that.', STOP = 'Engine off and key out first.'
const FANS = 'The cooling fans can start by themselves, even with the engine off: keep hands and sleeves clear.', LIVE = 'The thick cable here is live even with the key out: take the negative battery lead off first.', NO_OPENING = 'Never open the cooling system while the engine is hot.'
const BAGS = 'Airbag parts sit in this area and can fire. Before you take anything apart: key out, negative battery lead off, then wait at least 3 minutes. Do not pull at or unplug anything yellow.'
const BATT = 'Take the negative lead off first and put it back last. Never let a tool touch both posts, or the positive post and the body. No flames or sparks: the gas can explode, and the acid burns skin and eyes.'
const LIFT = 'Hard, level ground, handbrake on, first gear, a block against a wheel that stays down, and the jack only at the car\'s lifting points. Loosen the nuts a little before you raise the car, and tighten them fully with the wheel back on the ground. Never go under a car held only by a jack.'
const PUMP = 'After any work on the brakes, press the pedal until it is hard before you drive.', VAPOUR = 'Petrol vapour catches fire easily. No flames, sparks or cigarettes.', HANG = 'The rear engine mount sits on the subframe: hang the engine from a hoist before the subframe is lowered.', DISCHARGE = 'Gas discharge lamps use high voltage: if the car has them, leave them to a dealer.'
/** The same line for each of these cards. Later entries in CARE win. */
const each = (ids: string, line: string) => Object.fromEntries(ids.split(' ').map(k => [k, line]))
/** One line for what can hurt someone or the car, the worst first. Written for people who have never done the job. care.test.ts holds the lists that must keep theirs. */
const CARE: Record<string, string> = {
  ...Object.fromEntries('brakeF brakeR brakePipes servo brakeFluid clutchFluid handbrake pedals rack eps steering strut lowerArm rearSpring rearBeam subframe absUnit absPlug brakePipeNuts absFront absRear absFrontLead absRearLead absRing absRingRear brakeSwitch gasStruts'.split(' ').map(k => [k, GARAGE])),
  ...Object.fromEntries('tank injectors canister purgeValve'.split(' ').map(k => [k, FUEL])), ...Object.fromEntries('radiator radiatorCap coolantTank waterPump thermostat coolantSensor hvMatrix hvMatrixCover hvHoses'.split(' ').map(k => [k, HOT])), ...Object.fromEntries('hvEvaporator hvValve hvAcPipes hvValveCover hvSensor acLow acHigh acSwitch acPipes acCondenser'.split(' ').map(k => [k, GAS])),
  ...Object.fromEntries('oilFilter oilSwitch gbFiller'.split(' ').map(k => [k, 'Hot oil burns. Let the engine cool first.'])),
  ...Object.fromEntries('coils coilsFront coilsRear plugIn plugEx belt alternator starter loom throttle crankSensor camSensor knockSensor mapSensor pedalSensor reverseSwitch'.split(' ').map(k => [k, STOP])), ...Object.fromEntries('exhaust exhaustManifold catalyst rearSilencer o2Front o2Rear'.split(' ').map(k => [k, 'It stays hot for a long time after driving.'])),
  jackingPoints: 'Hard, level ground, handbrake on, first gear, and a block against a wheel that stays down. If the edge is rusty or bent, do not lift there. Never go under a car held only by a jack: use axle stands.',
  trolleyPoints: 'Hard, level ground. Block the wheels that stay down, in front and behind. Never go under a car held only by a jack: use axle stands.',
  sump: 'Hot oil burns. Let the engine cool first. The gearbox has a drain plug of its own, on the passenger\'s side: do not mix them up.',
  gbDrain: 'Hot oil burns. Let the engine cool first. This is not the engine oil plug: that one is in the oil pan.',
  egr: STOP + ' Let the engine cool first: exhaust gas flows through this valve, and it and the pipes near it stay hot for a long time after driving.',
  ...each('battery batteryTerminals batteryTray', BATT), ...each('starter loom', `${LIVE} ${STOP}`), alternator: `${LIVE} ${FANS} ${STOP}`, belt: `${RAISED} Engine off and key out first, and keep hands and sleeves clear: the cooling fans can start by themselves, even with the engine off.`,
  ...each('radiatorCap coolantTank', `${HOT} ${FANS}`), radiator: `${HOT} ${FANS} The air conditioning part in front of it is under pressure: never open its pipes.`, compressor: `${GAS} ${FANS} ${STOP}`,
  ...each('seats steering wiperLever lightLever', `${BAGS} ${GARAGE}`), ...each('heater console seatFootCovers dash glovebox gloveInner radio cluster cabinTrim beltAdjuster hazardSwitch bPillarTrim frontSillTrim carpet doorRR doorRL', BAGS), ...each('airbag sideAirbag srsUnit pretensioner impactSensor seatBelts', 'Never knock, unplug or test these parts yourself: an airbag or belt tensioner can go off.'),
  ...each('hvCase hvMatrix', `${GAS} ${NO_OPENING}`), hvEvapDuct: GAS, ...each('fuelCap fuelFlap', VAPOUR), ...each('fillerGuard fillerConduit', FUEL), injectors: `Petrol stays under pressure in the rail after the engine is off, and can spray out. ${FUEL}`, ...each('wheel spareWheel toolKit', LIFT), ...each('acPipes acLow acHigh acSwitch acLabel', GAS), acCondenser: `${GAS} ${FANS}`, absPlug: `Ignition off before you unplug it. ${GARAGE}`, ...each('brakePipes servo absUnit brakePipeNuts', `${PUMP} ${GARAGE}`), ...each('brakeF brakeR', `Press the pedal until it is hard before you drive. ${RAISED.slice(0, -1)}; do not breathe in brake dust, and leave the job to a garage if it is new to you.`),
  strut: `The spring is squeezed with great force: never undo the nut below the top one without a spring compressor. ${GARAGE}`, rearSpring: `Support the axle on a jack before you undo a damper: the axle drops, and the spring can come out. ${GARAGE}`,
  handbrake: `The car can roll: block the wheels before you slacken or undo it. ${GARAGE}`, windowRegulator: 'The glass drops when its bolts are out: tape it up first. The motor can trap fingers: unplug it before you reach in.',
  bonnetStay: 'The bonnet falls without its stay: let someone hold it first.', gasStruts: 'The tailgate falls without its struts: let someone hold it first, and leave it to a garage if this is new to you. Filled with gas under pressure: never open, drill or heat one.',
  brakeFluid: `Brake fluid is poisonous and strips paint: use only the type printed on the cap. ${GARAGE}`,
  fuseBox: 'Fuses 1 to 3 are bolted down and always live, even with the ignition off: do not take them out, leave them to a garage. For the others: ignition off first, and fit only the rating printed on your fuse cover. Never a bigger one, foil or wire: the wires can catch fire.',
  fuseBoxCabin: 'Leave the airbag fuses to a garage. For the others: ignition off first, and fit only the rating printed on your fuse cover. Never a bigger one, foil or wire: the wires can catch fire.',
  eps: `Its supply is live even with the ignition off. ${GARAGE}`,
  ...each('exhaust catalyst rearSilencer', `${RAISED} Work on a cold exhaust only, as it stays hot for a long time after driving, and support it before the last bolt comes out.`),
  engineMount: `These mounts carry the engine and gearbox: support both before you undo any of them. ${GARAGE}`, gearCase: `Its mounts help to carry the engine: support both engine and gearbox before you undo any of them. ${GARAGE}`, ...each('subframe rack', `${HANG} ${GARAGE}`),
  ...Object.fromEntries('headlamps headlightBulb frontIndicatorBulb sidelightBulb'.split(' ').map(k => [k, 'Lights off, and let the bulb cool. Do not touch its glass.'])), ...each('headlamps headlightBulb', `${DISCHARGE} Lights off, and let the bulb cool. Do not touch its glass.`),
}
/** What to be careful about, or nothing. Work under the car, or with a wheel off, always says so. */
export function careOf(t: Target) { const own = CARE[t.id]; return [own, !own?.includes('held only by a jack') && (/on stands|wheel off/i.test(reachOf(t)) || t.place.area === 'under') ? UNDER : ''].filter(Boolean).join(' ') }

/** What a card shows of its warning before "All warnings" is pressed, the worst first. Each line stands for what the pattern finds in the full text. */
const SHORT: [RegExp, string][] = [
  [/Never knock, unplug or test/, 'An airbag or belt tensioner can go off: never knock, unplug or test it.'],
  [/Airbag parts sit/, 'Airbags can fire: key out, negative battery lead off, then wait at least 3 minutes.'], [/anything yellow/, 'Do not unplug anything yellow.'],
  [/Fuses 1 to 3/, 'Fuses 1 to 3 are always live: do not take them out.'], [/airbag fuses/, 'Leave the airbag fuses to a garage.'], [/Never a bigger one/, 'Never fit a bigger fuse.'],
  [/without a spring compressor/, 'Great spring force: never undo the nut below the top one without a spring compressor.'], [/the spring can come out/, 'The spring can come out: support the axle first.'],
  [/hang the engine/, 'Hang the engine from a hoist first.'], [/support both/, 'Support the engine and gearbox first.'],
  [/The car can roll/, 'The car can roll: block the wheels first.'], [/bonnet falls/, 'The bonnet falls without its stay: let someone hold it first.'], [/tailgate falls/, 'The tailgate falls without its struts: let someone hold it first.'], [/Filled with gas/, 'Gas under pressure: never open, drill or heat a strut.'], [/glass drops/, 'The glass drops when its bolts are out: tape it up first.'], [/motor can trap/, 'The motor can trap fingers: unplug it first.'],
  [/can spray out/, 'Petrol can spray out even with the engine off.'], [/Petrol (vapour )?catches fire/, 'Petrol catches fire easily: no flames or sparks.'],
  [/gas can explode/, 'Negative lead off first. No sparks: the gas can explode.'], [/thick cable here is live/, 'The thick cable is always live: negative battery lead off first.'], [/supply is live/, 'Its supply is live even with the ignition off.'],
  [/Never open the cooling system/, 'Never open the cooling system while it is hot.'], [/air conditioning (part in front of it )?is under pressure/, 'Under pressure: never open the air conditioning pipes.'],
  [/until it is hard/, 'Press the brake pedal until it is hard before you drive.'], [/high voltage/, 'Gas discharge lamps use high voltage: leave those to a dealer.'],
  [/held only by a jack/, 'Never go under a car held only by a jack.'], [/stays? down/, 'Hard, level ground only: block the wheels that stay down.'], [/fans can start/, 'The fans can start by themselves.'],
  [/Hot oil burns/, 'Hot oil burns: let the engine cool first.'], [/stays? hot for a long time/, 'Exhaust parts stay hot for a long time after driving.'], [/poisonous/, 'Brake fluid is poisonous: use only the type printed on the cap.'], [/before you unplug it/, 'Ignition off before you unplug it.'], [/leave it to a garage/, 'Leave it to a garage if this is new to you.'],
]
/** The warning in one or two short lines. The line about the jack is never left out. A warning that is short already stays as it is. */
export function briefly(care: string) {
  if (care.length <= 100) return care
  const all = SHORT.filter(([r]) => r.test(care)).map(([, s]) => s), jack = all.find(s => /only by a jack/.test(s)), two = all.slice(0, 2)
  return (jack && !two.includes(jack) ? [two[0], jack] : two).join(' ') || care
}

/** Whether something recorded as holding `id` belongs to this entry. */
export const holdsFor = (id: string, t: Target) => id === t.id || (t.id === t.part && t.id !== 'body' && TARGETS.get(id)?.part === t.id)
/** The list for each area, ordered so that neighbours in the list are neighbours on the car. */
export const BY_AREA = (Object.keys(AREAS) as Area[]).map(area => {
  const left = all.filter(t => t.place.area === area), out: Target[] = []
  left.sort((a, b) => (b.box ? mid(b.box)[0] : -9) - (a.box ? mid(a.box)[0] : -9))
  while (left.length) {
    const from = out[out.length - 1]?.box, d = (t: Target) => { if (!from || !t.box) return from ? 9 : 0; const a = mid(from), b = mid(t.box); return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
    let k = 0; for (let i = 1; i < left.length; i++) if (d(left[i]) < d(left[k])) k = i
    out.push(left.splice(k, 1)[0])
  }
  return { area, title: AREAS[area], list: out }
}).filter(g => g.list.length)
export function neighbour(id: string, by: 1 | -1) {
  const g = BY_AREA.find(g => g.list.some(t => t.id === id))?.list; if (!g) return null
  return g[(g.findIndex(t => t.id === id) + by + g.length) % g.length].id
}

import { describe, expect, it } from 'vitest'
import { FIXINGS } from '../../data/fixings'
import { STEPS } from '../../data/rebuild'
import { SPOTS } from './spots'
import { briefly, careOf, PRACTICE, TARGETS } from './targets'

/** What can hurt someone, by kind, and the cards that must say so in their warning: the worst of it shows at once (briefly), the rest after "All warnings". A card that goes missing here has lost its warning in a merge: put the warning back, do not shorten the list. */
const GROUPS: [string, string, RegExp][] = [
  ['airbag nearby', 'steering seats heater console seatFootCovers dash glovebox gloveInner radio cluster cabinTrim beltAdjuster wiperLever lightLever hazardSwitch bPillarTrim frontSillTrim carpet', /airbag.*negative battery lead off.*at least 3 minutes.*yellow/i],
  ['airbag itself', 'airbag sideAirbag srsUnit pretensioner impactSensor seatBelts', /never knock, unplug or test.*can go off/i],
  ['air conditioning pressure', 'compressor radiator hvEvaporator hvValve hvAcPipes hvValveCover hvSensor hvCase hvMatrix hvEvapDuct acPipes acLow acHigh acSwitch acCondenser acLabel', /air conditioning.*under pressure.*never open its pipes/i],
  ['hot coolant', 'radiator radiatorCap coolantTank waterPump thermostat coolantSensor hvMatrix hvMatrixCover hvHoses hvCase', /never open the cooling system while (it|the engine) is hot/i],
  ['hot oil or exhaust', 'sump gbDrain gbFiller oilFilter oilSwitch egr exhaust exhaustManifold catalyst rearSilencer o2Front o2Rear', /hot/i],
  ['fans', 'radiator radiatorCap coolantTank belt alternator compressor acCondenser', /fans can start by themselves/i],
  ['brakes', 'brakeF brakeR brakePipes servo absUnit brakePipeNuts', /press the pedal until it is hard before you drive/i],
  ['spring force', 'strut', /never undo the nut.*without a spring compressor/i], ['spring force', 'rearSpring', /support the axle.*spring can come out/i],
  ['fuel', 'tank injectors canister purgeValve fuelCap fuelFlap fillerGuard fillerConduit', /petrol.*catches fire easily.*no flames/i],
  ['fuel pressure', 'injectors', /under pressure.*spray out/i], ['rolling away', 'handbrake', /block the wheels before/i], ['falling glass', 'windowRegulator', /glass drops.*trap fingers/i], ['falling lid', 'gasStruts bonnetStay', /falls without.*hold it first/i],
  ['battery', 'battery batteryTerminals batteryTray', /negative lead off first.*both posts.*no flames.*acid/i],
  ['live cable', 'starter alternator loom', /live even with the key out.*negative battery lead/i],
  ['engine support', 'engineMount gearCase', /support both/i], ['engine support', 'subframe rack', /hang the engine from a hoist/i],
  ['lifting', 'wheel spareWheel toolKit', /level ground.*block against a wheel.*lifting points.*never go under a car held only by a jack/i],
  ['wheel off', 'absFront absRear absFrontLead absRearLead absRing absRingRear', /leave it to a garage.*never go under a car held only by a jack/i],
  ['under the car', 'strut rearSpring brakeF brakeR subframe rack lowerArm sump tank exhaust', /never go under a car held only by a jack/i],
  ['ignition', 'absPlug', /ignition off/i],
  ['brake dust', 'brakeF brakeR', /do not breathe in brake dust/i],
  ['brake fluid', 'brakeFluid', /poisonous and strips paint.*type printed on the cap/i],
  ['fuses', 'fuseBox fuseBoxCabin', /ignition off first.*fit only the rating printed on your fuse cover.*never a bigger one, foil or wire.*catch fire/i], ['always live', 'fuseBox', /^Fuses 1 to 3 are bolted down and always live, even with the ignition off: do not take them out, leave them to a garage\./], ['airbag fuses', 'fuseBoxCabin', /^Leave the airbag fuses to a garage\./], ['always live', 'eps', /live even with the ignition off/],
  ['under the car', 'belt washerBottle catalyst rearSilencer', /never go under a car held only by a jack/i],
  ['heavy exhaust', 'exhaust catalyst rearSilencer', /cold exhaust only.*support it before the last bolt/i],
  ['gas pressure', 'gasStruts', /gas under pressure: never open, drill or heat/i],
  ['high voltage', 'headlamps headlightBulb', /high voltage/i],
]
describe('the whole warning', () => {
  it.each(GROUPS.flatMap(([kind, ids, says]) => ids.split(' ').map(id => [kind, id, says] as const)))('%s: %s', (_, id, says) => { const t = TARGETS.get(id); expect(t, id).toBeTruthy(); expect(careOf(t!)).toMatch(says) })
  it('is short enough to be read', () => { for (const t of TARGETS.values()) expect(careOf(t).length, t.id).toBeLessThan(330) })
  it('is not passed off as Honda\'s where it is general practice', () => { for (const id of PRACTICE) expect(TARGETS.get(id)?.evidence?.note, id).toMatch(/general workshop practice/) })
})
it('tells the fuse rating once on both fuse box cards: in the red line, which a phone shows without a tap', () => { for (const id of ['fuseBox', 'fuseBoxCabin']) expect(TARGETS.get(id)?.text, id).not.toMatch(/rating printed/) })
it('warns at the bolts that let a spring or a fuel tank loose', () => {
  const how = (hold: string, name: RegExp) => FIXINGS.filter(f => f.holds === hold && name.test(f.name)).map(f => f.how ?? '')
  for (const [hold, name, says] of [['strut', /top nut/, /second nut, lower.*holds the squeezed spring/], ['rearSpring', /lower bolt/, /Support the axle/], ['fuelFlap', /screw/, /Put the cap back on/]] as const) { const all = how(hold, name); expect(all.length, hold).toBeGreaterThan(0); for (const h of all) expect(h).toMatch(says) }
})
it('says to hang the front caliper up, not by its hose', () => {
  const how = FIXINGS.filter(f => f.holds === 'brakeF' && /caliper/.test(f.name)).map(f => f.how ?? '')
  expect(how.length).toBe(8); for (const h of how) expect(h).toMatch(/Hang the caliper from a wire, never by its hose/)
})
it('warns in the guide about eyes and solvent', () => {
  const w = (id: string) => (STEPS.find(s => s.id === id)?.warnings ?? []).join(' ')
  for (const id of ['rem-hubs', 'refit-hubs', 'counter-off-nut', 'counter-on-nut']) expect(w(id), id).toMatch(/Wear eye protection/)
  expect(w('insp-clean')).toMatch(/No flames near solvent/)
  expect(w('rem-hubs')).toMatch(/rock the car off its stands: if it will not move, stop/)
})
it('keeps a warning on the card of something inside a part that has one', () => { for (const [k, s] of Object.entries(SPOTS)) { const p = s.part && TARGETS.get(s.part); if (p && careOf(p)) expect(careOf(TARGETS.get(k)!), `${k} in ${s.part}`).not.toBe('') } })
describe('the short warning', () => {
  const S = (id: string) => briefly(careOf(TARGETS.get(id)!))
  it('is there for every card that has a warning, and is short', () => { for (const t of TARGETS.values()) { const c = careOf(t); if (!c) continue; const s = briefly(c); expect(s.length, t.id).toBeGreaterThan(20); expect(s.length, `${t.id}: ${s}`).toBeLessThan(130) } })
  it('never leaves out the jack', () => { for (const t of TARGETS.values()) if (/only by a jack/.test(careOf(t))) expect(briefly(careOf(t)), t.id).toMatch(/only by a jack/) })
  it.each([['airbag', /go off/], ['steering', /Airbags can fire.*3 minutes/], ['strut', /nut below the top one.*spring compressor/], ['wheel', /only by a jack.*stay down/], ['brakeFluid', /type printed on the cap/], ['dash', /3 minutes.*yellow/], ['injectors', /spray out.*no flames/], ['battery', /explode/], ['starter', /live/], ['radiator', /while it is hot/], ['compressor', /never open/], ['brakeF', /pedal/], ['fuseBox', /always live.*bigger fuse/], ['fuseBoxCabin', /airbag fuses.*bigger fuse/], ['subframe', /hoist/], ['gasStruts', /falls/], ['handbrake', /roll/]] as const)('%s starts with the worst', (id, r) => expect(S(id)).toMatch(r))
})
it('says each warning once', () => { for (const t of TARGETS.values()) expect(careOf(t).match(/held only by a jack/g)?.length ?? 0, t.id).toBeLessThan(2) })
it('warns in the guide where the engine hangs, and before the road test', () => {
  const w = (id: string) => (STEPS.find(s => s.id === id)?.warnings ?? []).join(' ')
  expect(w('rem-hoist')).toMatch(/hang safely before any mount/); expect(w('rem-subframe')).toMatch(/hoist carries the engine/); expect(w('rem-mounts')).toMatch(/Never undo the bracket that the chain hangs from/); expect(w('check-road')).toMatch(/brake pedal until it is hard/)
})

import { describe, expect, it } from 'vitest'
import { advice } from '../find/search'
import { TARGETS } from '../find/targets'
import { cardOf, OLD } from './ageing'
import { answers, problem, PROBLEMS } from './match'
import { SPOTS } from './spots'
import { beltEnd, light, useMarks } from './marks'
import { ALSO, STOPS } from './also'
import { problems as FAULTS } from '../fault/problems'

/** What owners type, and the answer page that has to come first. The second list has spelling mistakes and slang. */
export const PLAIN: Record<string, string> = {
  'water in boot': 'water-boot', 'wet boot': 'water-boot', 'boot is full of water': 'water-boot', 'water in spare wheel well': 'water-boot', 'boot leaking': 'water-boot', 'wet carpet': 'wet-carpet', 'passenger footwell is wet': 'wet-carpet', 'water dripping from dash': 'wet-carpet',
  'windows misting up inside': 'mist-inside', 'puddle under car': 'puddle', 'headlight misted up': 'headlight-mist', 'condensation in headlight': 'headlight-mist', 'water in headlight': 'headlight-mist', 'cloudy headlight': 'headlight-yellow', 'water in tail light': 'tail-lamp-water',
  'coolant leak': 'coolant-leak', 'losing coolant': 'coolant-leak', 'antifreeze leak': 'coolant-leak', 'overheating': 'overheating', 'steam from bonnet': 'overheating', 'oil leak': 'oil-leak', 'oil dripping on drive': 'oil-leak', 'petrol smell': 'petrol-smell', 'smell of petrol': 'petrol-smell', 'fuel leak': 'petrol-smell',
  'burning smell': 'burning-smell', 'burning rubber smell': 'burning-smell', 'smoke from engine': 'smoke-engine', 'blue smoke from exhaust': 'smoke-exhaust', 'musty smell from vents': 'musty',
  'knocking over bumps': 'knock-bumps', 'clunk over speed bumps': 'knock-bumps', 'suspension knocking': 'knock-bumps', 'knocking from the back': 'knock-rear', 'clunk when pulling away': 'knock-pull', 'squeals on start': 'squeal-start', 'belt squealing': 'squeal-start', 'steering wheel shakes at speed': 'vibration', 'shaking when braking': 'brake-judder',
  'brakes squeaking': 'brake-noise', 'grinding when braking': 'brake-noise', 'soft brake pedal': 'brake-soft', 'handbrake not holding': 'handbrake', 'clicking when turning': 'click-turn', 'humming noise when driving': 'hum', 'gearbox whine': 'gearbox-whine', 'rattle under car': 'rattle-under', 'plastic hanging down under car': 'rattle-under',
  'rattle from dashboard': 'rattle-inside', 'exhaust blowing': 'exhaust-loud', 'wind noise from door': 'wind-noise', 'broken spring': 'bouncy', 'gear stick loose': 'gearstick', 'hard to get into gear': 'hard-gear', 'clutch slipping': 'clutch-slip', 'clutch pedal stays down': 'clutch-pedal', 'car pulls to left': 'steering-play', 'heavy steering': 'steering-heavy',
  'bonnet wont open': 'bonnet-stuck', "boot won't stay up": 'tailgate-drops', 'window dropped into door': 'window-stuck', 'door handle broken': 'door-handle', 'wipers smearing': 'wipers', 'washer jets blocked': 'washers', 'heater blowing cold': 'heater-cold', 'aircon not cold': 'ac-warm', 'engine misfire': 'rough', 'hissing from engine': 'hiss', 'engine rattle on cold start': 'engine-rattle', 'bumper hanging off': 'trim-loose', 'roof lining sagging': 'headlining',
}
export const ROUGH: Record<string, string> = {
  'watter in boot': 'water-boot', 'boot soaking wet': 'water-boot', 'my boot is swimming': 'water-boot', 'carpet soggy drivers side': 'wet-carpet', 'wet foot well': 'wet-carpet', 'windscreen steaming up inside': 'mist-inside', 'headlite misted': 'headlight-mist', 'head lamp fogged up': 'headlight-mist', 'headlight condensashun': 'headlight-mist',
  'coolent leak': 'coolant-leak', 'antifreze leaking': 'coolant-leak', 'loosing coolant': 'coolant-leak', 'overheeting': 'overheating', 'oil pissing out': 'oil-leak', 'stinks of petrol': 'petrol-smell', 'pertol smell': 'petrol-smell', 'burnin smell': 'burning-smell', 'burning smel': 'burning-smell', 'stinks of burnt rubber': 'burning-smell',
  'nocking over bumps': 'knock-bumps', 'knoking over bumps': 'knock-bumps', 'clonking over potholes': 'knock-bumps', 'suspention knocking': 'knock-bumps', 'squeels on start': 'squeal-start', 'sqeals when starting': 'squeal-start', 'screeching fan belt': 'squeal-start', 'squeeky brakes': 'brake-noise', 'brakes sqealing': 'brake-noise', 'handbreak not holding': 'handbrake',
  'clickin when turning': 'click-turn', 'gearbox wining': 'gearbox-whine', 'gearstick floppy': 'gearstick', 'gear stik loose': 'gearstick', 'gears crunching': 'hard-gear', 'cluch slipping': 'clutch-slip', 'exaust blowing': 'exhaust-loud', 'boot lid wont stay up': 'tailgate-drops', 'tailgate keeps falling on my head': 'tailgate-drops', 'windscreen wipers smeering': 'wipers', 'air con aint cold': 'ac-warm', 'heating blows cold': 'heater-cold', 'vents stink': 'musty',
}
/** Searches for a part or a job. They must not give an answer page. */
const PARTS_ONLY = ['oil filter', 'boot light', 'brake light', 'headlight bulb', 'water pump', 'timing belt', 'spark plugs', 'battery', 'pollen filter', 'bonnet release', 'change clutch', 'heater matrix', 'gear lever', 'door seal', 'boot seal', 'coolant', 'brake pads', 'washer fluid', 'exhaust', 'knock sensor', 'steering rack', 'front bumper', 'oil change', 'cold air intake', 'driveshaft boot', 'hot air duct', 'wing mirror', 'starter motor', 'roof lining', 'engine mount']
/** Something is wrong, and we do not know the answer: only where to look round. */
const LOST: Record<string, string | null> = { 'seat squeals': 'cabin', 'glovebox stuck': 'cabin', 'sunvisor broken': 'cabin', 'radiator buzzing': 'bay', 'something is broken': null }

describe('something is wrong', () => {
  it('has at least 80 searches, a third of them misspelt or in slang', () => { const a = Object.keys(PLAIN).length, b = Object.keys(ROUGH).length; expect(a + b).toBeGreaterThanOrEqual(80); expect(b / (a + b)).toBeGreaterThan(1 / 3) })
  it.each(Object.entries({ ...PLAIN, ...ROUGH }))('answers "%s"', (q, id) => { expect(answers(q).list[0]?.id).toBe(id) })
  it.each(PARTS_ONLY)('gives no answer page for "%s"', q => { expect(answers(q).list.filter(p => p.group === 'worn').map(p => p.id)).toEqual([]); expect(answers(q).lost).toBeUndefined() })
  it.each(Object.entries(LOST))('says that it does not know "%s"', (q, area) => { expect(answers(q).list).toEqual([]); expect(answers(q).lost).toBe(area) })
  it('names only parts that exist', () => { expect(PROBLEMS.flatMap(p => p.parts.map(x => x.id)).filter(id => id && !TARGETS.has(id))).toEqual([]); expect(OLD.filter(o => (o.card ?? o.near) && !cardOf(o)).map(o => `${o.id}: ${o.card ?? o.near}`)).toEqual([]) })
  it('has a name for every part without a card, and one page for each id', () => { expect(PROBLEMS.flatMap(p => p.parts).filter(x => !x.id && !x.name)).toEqual([]); expect(new Set(PROBLEMS.map(p => p.id)).size).toBe(PROBLEMS.length) })
  it('keeps the warning that the search used to give', () => {
    const lost = Object.keys({ ...PLAIN, ...ROUGH }).filter(q => /do not (drive|start)|stop as soon|do not rely|poisonous|never open/i.test(advice(q).join()) && !answers(q).list[0].stop && !/up inside/.test(q)) // the old answer took a steamed-up windscreen for a steaming engine
    expect(lost).toEqual([])
  })
  it('puts a red warning on brakes, steering, fuel and overheating', () => { for (const p of PROBLEMS) if (!p.panel && /brake|steer|petrol|overheat/.test(p.id)) expect(p.stop, p.id).toBeTruthy() })
  it('says "known" only where a source is named', () => { expect(PROBLEMS.filter(p => p.parts.some(x => x.known) && !p.from?.length).map(p => p.id)).toEqual([]) })
  it('puts the usual cause first, and warns', () => {
    const of = (id: string) => PROBLEMS.find(p => p.id === id)!, ids = (id: string) => of(id).parts.map(x => x.old ?? x.id)
    expect(ids('brake-noise')[0]).toBe('brakeF'); expect(ids('overheating')[0]).toBe('coolantTank'); expect(ids('overheating')).toContain('radiator'); expect(ids('steering-heavy').indexOf('eps')).toBeLessThan(2); expect(ids('rough').slice(0, 3).sort()).toEqual(['coils', 'egr', 'plugIn'])
    for (const id of ['sweetSmell', 'creakSteer', 'vibration']) expect(of(id).stop, id).toBeTruthy()
  })
  it('gives one answer for a fault that the fault finder has too', () => {
    for (const q of ['abs light on', 'abs light', 'abs fault', 'abs warning light']) expect(answers(q).list.map(p => p.id), q).toEqual(['el-abs']); expect(answers('abs light on').list[0].stop).toMatch(/do not drive/)
    for (const q of ['boot light not working', 'heated rear window not working', 'rear wiper not working']) expect(answers(q).list.some(p => p.id === 'rearElec'), q).toBe(false)
    const ids = new Set(FAULTS.map(p => p.id)); for (const [c, l] of Object.entries(ALSO)) { expect(ids, c).toContain('el-' + c); for (const id of l) expect(OLD.some(o => o.id === id), id).toBe(true) }
  })
  it('understands how owners say it', () => { for (const [q, id] of Object.entries({ 'squeak when turning': 'creakSteer', 'smells of petrol': 'petrol-smell', 'coolant is going down': 'coolant-leak', 'knocking over bumps': 'knock-bumps' })) expect(answers(q).list[0]?.id, q).toBe(id) })
  it('marks every small part on the car, and only those', () => { expect(OLD.filter(o => o.mark && !(o.id in SPOTS)).map(o => o.id)).toEqual([]); expect(Object.keys(SPOTS).filter(id => !OLD.some(o => o.id === id && o.mark))).toEqual([]) })
  it('keeps the marks on the car', () => { for (const [id, s] of Object.entries(SPOTS)) for (const [x, y, z] of [...s.rings, ...s.lines.flat()]) { expect(Math.abs(x), id).toBeLessThan(1.96); expect(y, id).toBeGreaterThan(0.12); expect(y, id).toBeLessThan(1.56); expect(Math.abs(z), id).toBeLessThan(0.84) } })
  it('keeps lines short', () => { for (const p of PROBLEMS.filter(p => !p.panel)) { expect(p.answer.length, p.id).toBeLessThan(260); for (const x of p.parts) expect(x.how.length, p.id).toBeLessThan(260) } })
})
it('says at the belt that the fans can start with the engine off', () => { expect(OLD.find(o => o.id === 'auxBelt')?.safety).toMatch(/engine running\. The fans can start by themselves, even with the engine off: keep your hands clear\./) })
it('looks at the belt end from above, and only when all of it is there', () => { const at = (id: string) => { light(PROBLEMS.find(p => p.id === id)!.parts); return beltEnd(useMarks.getState().lit) }; expect(at('squeal-start')).toBe(true); for (const id of ['coolant-leak', 'oil-leak', 'headlight-yellow', 'washerLeak']) expect(at(id), id).toBe(false) })
it('gives no answer that has nothing to do with it', () => {
  const ids = (q: string) => answers(q).list.map(p => p.id); expect(ids('fuses')).toEqual(['el-fuses']); expect(ids('no sound')).toEqual(['el-radio'])
  for (const q of ['no clutch', 'clutch not working']) { expect(ids(q)[0], q).toBe('clutch-pedal'); expect(ids(q), q).not.toContain('el-ac') } expect(ids('ac clutch not working')).toContain('el-ac')
})
it('says the same about safety on both pages for one complaint', () => {
  for (const [ours, c] of [['steering-heavy', 'power-steering'], ['ac-warm', 'ac'], ['door-handle', 'locking']]) { expect(STOPS[c]).toBeTruthy(); expect(problem(ours)?.stop, ours).toContain(STOPS[c]); expect(problem('el-' + c)?.stop, c).toBe(STOPS[c]) }
  expect(problem('steering-heavy')?.stop).toMatch(/always live.*garage/); expect(problem('ac-warm')?.stop).toMatch(/fans can start by themselves/); expect(problem('petrol-smell')?.stop).toMatch(/^Do not start the engine.*flames, cigarettes/); expect(problem('brakeLightsOn')?.stop).toMatch(/^Do not drive/)
})

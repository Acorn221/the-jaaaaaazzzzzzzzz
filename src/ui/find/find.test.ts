import { describe, expect, it } from 'vitest'
import { poseFor } from '../../scene/find/frame'
import { rig } from '../../scene/find/rig'
import { PARTS } from '../../data/parts'
import { FRONT } from '../../scene/bay/noseShown'
import { useArrived } from '../../perf/at'
import { edgeOf } from '../../scene/find/fit'
import { shut, useUI } from '../../store'
import { close, takeThere } from './actions'
import { BOXES } from './boxes'
import { hasPlace } from './places'
import { SAID } from './said'
import { advice, missing, search } from './search'
import { ASKED, SPOTS } from './spots'
import { BY_AREA, careOf, neighbour, sideOf, TARGETS, whereIs } from './targets'

/** What people type, and what has to be among the first three. */
const ASK: [string, string][] = [
  ['pressure switch', 'acSwitch'], ['battery', 'battery'], ['horn', 'horn'], ['pollen filter', 'hvFilter'], ['cabin filter', 'hvFilter'], ['heater matrix', 'hvMatrix'], ['heater core', 'hvMatrix'], ['blower motor', 'hvFan'], ['evaporator', 'hvEvaporator'], ['oil filter', 'oilFilter'], ['petrol cap', 'fuelCap'], ['fuel flap', 'fuelFlap'], ['interior fuse box', 'fuseBoxCabin'], ['fuse', 'fuseBox'], ['gearbox drain plug', 'gbDrain'], ['rear shock absorber', 'rearSpring'],
  ['shocks', 'strut'], ['starter motor', 'starter'], ['front brake caliper', 'brakeF'], ['bonnet release', 'bonnetRelease'], ['hood release', 'bonnetRelease'], ['trunk lining', 'bootTrim'], ['cv joint', 'gbOuterJoint'], ['stub axle', 'strut'],
  ['undertray', 'splashShield'], ['splash shield', 'splashShield'], ['engine cover underneath', 'splashShield'], ['arch liner', 'innerFender'], ['earth', 'battery'], ['alternater', 'alternator'], ['batery', 'battery'], ['radaitor', 'radiator'],
  ['front bumper', 'frontBumper'], ['radiator support', 'frSupport'], ['upper rail', 'frUpperRail'], ['headlight', 'headlamps'], ['tail light', 'tailLamps'], ['where is the spare wheel', 'spareWheel'], ['windshield washer', 'washerBottle'], ['muffler', 'rearSilencer'], ['grille', 'grille'], ['spark plugs', 'plugIn'],
]
/** 67 searches from research/workflows.md: words owners use on their forum, and what has to come first. '' means that nothing in the model answers it, and the page has to say so. */
const FIRST: Record<string, string> = {
  'headlight bulb': 'headlightBulb', 'indicator bulb': 'frontIndicatorBulb', sidelight: 'sidelightBulb', 'rear indicator wiring': 'rearLoom', 'rear light wiring': 'rearLoom', sidelights: 'sidelightBulb', 'side light': 'sidelightBulb', 'parking light': 'sidelightBulb', 'position lamp': 'sidelightBulb', 'sidelight bulb': 'sidelightBulb', 'brake light bulb': 'tailLamps', 'number plate light': 'plateLamps', 'fuse': 'fuseBoxCabin',
  'cigarette lighter': 'console', 'cigarette lighter fuse': 'fuseBoxCabin', 'fuse 24': 'fuseBoxCabin', 'change oil': 'sump', 'check oil': 'dipstick', 'top up oil': 'oilCap', 'oil change': 'sump',
  'dipstick': 'dipstick', 'flat battery': 'battery', 'jump start': 'battery', 'coil': 'coils', 'coil pack': 'coils', 'misfire': 'coils', 'spark plugs': 'plugIn', 'egr': 'egr', 'egr valve': 'egr',
  'engine light': 'egr', 'water in boot': 'bootFloor', 'water leak': 'bootFloor', 'wet carpet': 'bootFloor', 'gearbox bearing': 'gbBearingMainFront', 'input shaft bearing': 'gbBearingMainFront',
  'whining noise': 'gbBearingMainFront', 'rebuild gearbox': 'gearCase', 'gearbox oil': 'gbFiller', 'cotter pin': 'gbCotterPin', 'ground cable': 'battery', 'glovebox': 'glovebox', 'change clutch': 'clutch', 'handbrake': 'handbrake', 'rear caliper': 'brakeR',
  'brake pads': 'brakeF', 'pollen filter': 'hvFilter', 'cabin filter': 'hvFilter', 'air filter': 'airbox', 'washer jet': 'washerBottle', 'washer fluid': 'washerBottle', 'wiper blade': 'wipers',
  'fold seats': 'magic', 'magic seats': 'magic', 'flat tyre': 'spareWheel', 'jacking points': 'jackingPoints', 'jacking point': 'jackingPoints', 'jack': 'jackingPoints', 'jack up': 'jackingPoints', 'axle stand': 'jackingPoints', 'axle stands': 'jackingPoints', 'lift point': 'jackingPoints', 'lifting points': 'jackingPoints', 'towing eye': 'towingEye', 'tow hook': 'towingEye', 'seat belt': 'seatBelts', 'floor mat': 'floorMats', carpet: 'carpet', 'heel plate': 'carpet', 'door hinge': 'doorHinges', 'check strap': 'checkStrap', striker: 'striker', bulkhead: 'bulkhead', firewall: 'bulkhead', 'inner wing': 'innerWing', 'b pillar trim': 'bPillarTrim', 'obd port': '', 'airbag': 'airbag', 'airbag light': 'airbag',
  'radio': 'radio', 'remove radio': 'radio', 'door lock': 'doorLatch', 'central locking': 'doorLatch', 'wheel bearing': 'brakeF', 'drop link': 'subframe', 'drain plug': 'sump',
  'ac service port': 'acLow', 'low pressure port': 'acLow', 'high pressure port': 'acHigh', 'regas': 'acLow', 'ac charging point': 'acLow', 'ac pressure switch': 'acSwitch', 'ac pipes': 'acPipes',
  'coolant': 'coolantTank', 'ac condenser': 'acCondenser', condenser: 'acCondenser', 'rust': 'brakePipes', 'bonnet': 'bonnet', 'open bonnet': 'bonnetRelease', 'boot': 'tailgate', 'aux': 'radio', 'catalytic converter': 'catalyst',
  'rear fog': 'tailLamps', 'mirror': 'centreMirror', 'tyre pressure': 'wheel',
}
/** Sensors, switches and parts that wear, by the names a fault reader or a parts counter uses, and what has to come first. */
const SENSORS: Record<string, string> = {
  'crank sensor': 'crankSensor', 'crankshaft position sensor': 'crankSensor', 'ckp sensor': 'crankSensor', 'cam sensor': 'camSensor', 'camshaft position sensor': 'camSensor', 'tdc sensor': 'camSensor',
  'oxygen sensor': 'o2Front', 'lambda sensor': 'o2Front', 'o2 sensor': 'o2Front', 'front oxygen sensor': 'o2Front', 'upstream o2 sensor': 'o2Front', 'rear lambda sensor': 'o2Rear', 'rear oxygen sensor': 'o2Rear', 'downstream oxygen sensor': 'o2Rear', 'post cat lambda': 'o2Rear',
  'knock sensor': 'knockSensor', 'coolant temperature sensor': 'coolantSensor', 'water temperature sensor': 'coolantSensor', 'temperature sensor': 'coolantSensor', 'ect sensor': 'coolantSensor', 'map sensor': 'mapSensor', 'pressure sensor': 'mapSensor', 'manifold pressure sensor': 'mapSensor', 'intake air temperature sensor': 'mapSensor', 'iat sensor': 'mapSensor',
  'throttle body': 'throttle', 'throttle position sensor': 'throttle', 'tps': 'throttle', 'accelerator pedal sensor': 'pedalSensor', 'egr valve': 'egr', 'injectors': 'injectors', 'fuel injector': 'injectors', 'front coils': 'coilsFront', 'rear coils': 'coilsRear', 'ignition coils': 'coils', 'front spark plugs': 'plugIn', 'rear spark plugs': 'plugEx',
  'abs pump': 'absUnit', 'abs module': 'absUnit', 'abs unit': 'absUnit', 'brake pipe nut': 'brakePipeNuts', 'abs ring': 'absRing', 'rear abs ring': 'absRingRear', 'reluctor ring': 'absRing', 'abs sensor wire': 'absFrontLead', 'abs sensor': 'absFront', 'front abs sensor': 'absFront', 'rear abs sensor': 'absRear', 'wheel speed sensor': 'absFront', 'speed sensor': 'gbVssBody', 'purge valve': 'purgeValve', 'evap purge valve': 'purgeValve', 'purge solenoid': 'purgeValve', 'oil pressure switch': 'oilSwitch', 'oil pressure sensor': 'oilSwitch',
  'door handle': 'doorHandle', 'outside door handle': 'doorHandle', 'inside door handle': 'doorHandleIn', 'interior door handle': 'doorHandleIn', 'grab handle': 'grabHandles', 'door seal': 'doorSeal', 'door seals': 'doorSeal', 'door rubber': 'doorSeal', 'boot seal': 'bootSeal', 'exhaust': 'exhaust', 'exhaust valve': 'valveEx', 'airbag control unit': 'srsUnit', 'airbag': 'airbag', 'bonnet seal': 'bonnetSeal',
  'reverse light switch': 'reverseSwitch', 'brake light switch': 'brakeSwitch', 'brake pedal switch': 'brakeSwitch', 'ecu': 'ecu', 'aux belt': 'belt', 'belt tensioner': 'belt', 'cambelt': 'chain', 'sump plug': 'sump', 'main relay': 'fuseBox', 'thermostat': 'thermostat', 'coolant loss': 'coolantTank', 'exhaust leak': 'exhaustManifold', 'handbrake switch': 'handbrake', 'handbrake cable': 'handbrake', 'handbrake not holding': 'handbrake', 'water pump leak': 'waterPump',
}
/** Steel behind the front bumper: found in the normal car, not in the bare frame. */
const STEEL: Record<string, string> = { 'crash bar': 'frBeam', 'front crash bar': 'frBeam', 'bumper bar': 'frBeam', 'bumper beam': 'frBeam', 'slam panel': 'frPanel', 'front bumper': 'frontBumper', 'side impact beam': 'impactBeam', 'side crash bar': 'impactBeam' }
/** Everyday names, British and American, and what has to come first. */
const EVERYDAY: Record<string, string> = {
  radiator: 'radiator', rad: 'radiator', 'radiator cap': 'radiatorCap', 'rad cap': 'radiatorCap', 'bottom hose': 'radiator', 'coolant reservoir': 'coolantTank', 'coolant reservoir tank': 'coolantTank', 'coolant bottle': 'coolantTank', 'expansion tank': 'coolantTank', 'overflow bottle': 'coolantTank', 'degas bottle': 'coolantTank',
  'wiper switch': 'wiperLever', 'wiper stalk': 'wiperLever', 'washer switch': 'wiperLever', 'light switch': 'lightLever', 'headlight switch': 'lightLever', 'indicator stalk': 'lightLever', 'indicator switch': 'lightLever', 'turn signal switch': 'lightLever', 'hazard switch': 'hazardSwitch', 'hazard lights': 'hazardSwitch',
  'luggage cover': 'luggageCover', 'parcel shelf': 'luggageCover', 'cargo cover': 'luggageCover', 'tonneau cover': 'luggageCover', 'load cover': 'luggageCover', 'boot cover': 'luggageCover', 'boot seal': 'bootSeal', 'boot rubber': 'bootSeal', 'tailgate seal': 'bootSeal', 'trunk seal': 'bootSeal', 'hatch seal': 'bootSeal', 'boot weatherstrip': 'bootSeal',
  'rear wiper': 'rearWiper', 'rear wiper blade': 'rearWiper', 'wiper arm': 'wipers', 'wiper blades': 'wipers', aerial: 'aerial', antenna: 'aerial', 'third brake light': 'tailgate', 'boot lid': 'tailgate', 'trunk lid': 'tailgate',
  wheel: 'wheel', 'steering wheel': 'steering', 'hub cap': 'wheel', 'instrument cluster': 'cluster', 'horn button': 'steering', 'window switch': 'doorTrim', 'door pocket': 'doorTrim', 'seat belt buckle': 'seats', headrest: 'seats', 'steering gaiter': 'rack', 'stabiliser bar': 'subframe', 'sway bar': 'subframe', 'top mount': 'strut',
  drivebelt: 'belt', 'serpentine belt': 'belt', 'timing chain tensioner': 'chain', 'intake pipe': 'intake', 'brake hose': 'brakePipes', 'gear linkage': 'lever', 'clutch slave cylinder': 'gbSlaveBody', 'exhaust hanger': 'exhaust', 'bonnet cable': 'bonnetCable', 'fuel line': 'tank', 'clutch cable': 'gbSlaveBody', 'ht leads': 'coils',
}
describe('find', () => {
  it.each(Object.entries(STEEL))('finds "%s"', (q, id) => { expect(search(q)[0]?.id).toBe(id) })
  it('does not put that steel before the parts people mean', () => { for (const q of ['bumper', 'radiator', 'wing', 'headlight', 'bonnet lock']) expect(search(q)[0]?.id.startsWith('fr') && search(q)[0]?.id !== 'frontBumper', q).toBe(false) })
  it('shows the steel at the front in the normal car', () => { for (const id of FRONT) { expect(TARGETS.get(id)?.place.area, id).toBe('bay'); expect(TARGETS.get(id)?.part, id).toBe(id) } })
  it.each(Object.entries(EVERYDAY))('everyday name "%s"', (q, id) => { expect(search(q)[0]?.id).toBe(id) })
  it('adds everyday names only to things that exist', () => { expect(Object.keys(SAID).filter(id => !TARGETS.has(id))).toEqual([]) })
  it.each(['front fog light', 'mud flap', 'roof rack', 'sunroof'])('says that "%s" is not in the model', q => { expect(missing(q).length).toBeGreaterThan(0) })
  it.each(Object.entries(SENSORS))('finds "%s"', (q, id) => { expect(search(q)[0]?.id).toBe(id) })
  it.each(['pcv valve', 'pcv', 'maf sensor', 'air flow meter', 'outside temperature sensor', 'radiator fan switch', 'fuel level sensor', 'fuel pressure regulator', 'inertia switch', 'parking sensor', 'tpms', 'immobiliser', 'ignition switch', 'exhaust gasket'])('says that "%s" is not in this model', q => { expect(missing(q).length).toBe(1); expect(search(q)).toEqual([]) })
  it('warns about the jack wherever a part may be reached from below', () => { for (const id of ['crankSensor', 'knockSensor', 'oilSwitch', 'o2Front', 'o2Rear', 'sump']) expect(careOf(TARGETS.get(id)!), id).toMatch(/only by a jack/); expect(careOf(TARGETS.get('oilSwitch')!)).toMatch(/Hot oil burns/) })
  it('tells the two drain plugs apart in the notice of both cards', () => { expect(careOf(TARGETS.get('sump')!)).toMatch(/gearbox has a drain plug of its own/); expect(careOf(TARGETS.get('gbDrain')!)).toMatch(/not the engine oil plug/) })
  it('leads to the engine drain plug on the oil pan card', () => { for (const q of ['drain plug', 'drain bolt', 'sump plug', 'engine oil drain plug', 'oil drain plug']) { expect(advice(q).join(), q).toMatch(/back of the oil pan.*two drain plugs.*gearbox drain plug/); expect(search(q)[0]?.id).toBe('sump'); expect(missing(q)).toEqual([]) } })
  it.each(['p0335', 'P0420 code', 'fault code'])('does not explain "%s"', q => { expect(advice(q).join()).toMatch(/does not explain fault codes/); expect(search(q)).toEqual([]) })
  it('marks the sensors whose place is a guess', () => { for (const id of ['crankSensor', 'camSensor', 'coolantSensor', 'knockSensor', 'oilSwitch', 'mapSensor', 'pedalSensor', 'o2Rear', 'absFront', 'absRear']) expect(TARGETS.get(id)!.evidence!.level, id).toBe('estimated') })
  it.each(Object.entries(FIRST))('first for "%s"', (q, id) => { expect(search(q)[0]?.id ?? '').toBe(id); if (!id) expect([...missing(q), ...advice(q)].length).toBeGreaterThan(0) })
  it.each([
    ['brake warning light', /Do not drive/, 'brakeFluid'], ['brake fluid leak', /Do not drive/, 'brakeFluid'], ['no brakes', /Do not drive/, 'brakeFluid'], ['oil warning light', /switch the engine off at once/, 'dipstick'], ['oil light', /switch the engine off at once/, 'dipstick'],
    ['temperature warning light', /scald/, 'coolantTank'], ['overheating', /scald/, 'coolantTank'], ['battery warning light', /not being charged/, 'alternator'], ['airbag warning light', /Leave it to a garage/, 'airbag'], ['warning light', /red light/, 'cluster'],
    ['petrol leak', /flames/, 'tank'], ['fuel leak', /flames/, 'tank'], ['smell of petrol', /flames/, 'tank'], ['engine warning light', /flashes/, 'egr'], ['steering heavy', /electric power steering/, 'eps'], ['heavy steering', /electric power steering/, 'eps'],
    ['gearbox noise', /among others/, 'gbBearingMainFront'], ['brake pedal goes to floor', /Do not drive/, 'brakeFluid'], ['brake light on dash', /Do not drive/, 'brakeFluid'], ['brake light', /search "brake warning light"/, 'tailLamps'], ['smoke from engine', /999/, undefined], ['burning smell', /999/, undefined], ['fire', /999/, undefined], ['door open light', /not shut/, 'doorLatch'], ['indicator not working', /blown/, 'frontIndicatorBulb'], ['brake lights not working', /at the back/, 'tailLamps'], ['power steering light', /electric power steering/, 'eps'], ['eps light', /electric power steering/, 'eps'], ['power steering warning light', /electric power steering/, 'eps'],
    ['whining noise', /among others/, 'gbBearingMainFront'], ['rust', /can burst/, 'brakePipes'], ['flat tyre', /only by a jack/, 'spareWheel'], ['jacking points', /only by a jack/, 'jackingPoints'],
  ] as [string, RegExp, string | undefined][])('answers "%s"', (q, say, id) => { expect(advice(q).join()).toMatch(say); expect(search(q)[0]?.id).toBe(id) })
  it.each([['main bearing', 'bearingBridge'], ['driveshaft bearing', 'driveshaft'], ['alternator whine', 'alternator'], ['power steering whine', 'eps'], ['blue smoke exhaust', undefined], ['brake fluid', 'brakeFluid'], ['oil pressure switch', undefined]] as [string, string | undefined][])('has no advice for "%s"', (q, id) => { expect(advice(q)).toEqual([]); if (id) expect(search(q)[0]?.id).toBe(id) })
  it('says that there is no diagnostic socket', () => { expect(missing('obd').map(m => m.name)).toEqual(['Diagnostic socket']) })
  it('does not send anyone with rain in the boot to the water pump', () => { expect(search('water in boot').map(t => t.id)).not.toContain('waterPump') })
  it('names where each answer comes from', () => { expect(ASKED.filter(a => /stop|stay|known|owners/i.test(a.say ?? '') && !a.from).map(a => a.say)).toEqual([]) })
  it('does not take a coolant or oil leak for rain', () => { expect(advice('water pump leak')).toEqual([]); expect(advice('oil leak in engine')).toEqual([]); expect(advice('fuse box')).toEqual([]) })
  it('names only parts that exist in its answers', () => { expect(ASKED.flatMap(a => a.ids).filter(id => !TARGETS.has(id))).toEqual([]) })
  it.each(ASK)('%s', (q, id) => { expect(search(q).slice(0, 3).map(t => t.id)).toContain(id) })
  it('shows the handbrake lever from inside the car, on a wide and on an upright screen', () => {
    // its cables reach to the rear wheels: framed with them, the eye ended up behind the car
    const place = TARGETS.get('handbrake')!.place, box = BOXES.handbrake, was = rig.aspect
    for (const aspect of [1.6, 0.46]) { rig.aspect = aspect; const [x, y, z] = poseFor(box, place).at; expect(x).toBeGreaterThan(-1.4); expect(x).toBeLessThan(0.5); expect(y).toBeGreaterThan(0.75); expect(y).toBeLessThan(1.4); expect(Math.abs(z)).toBeLessThan(0.6) }
    rig.aspect = was
  })
  it('says what is not modelled', () => {
    expect(missing('pollen filter')).toEqual([]); expect(missing('petrol cap')).toEqual([])
    expect(missing('battery')).toEqual([]); expect(missing('oil filter')).toEqual([]); expect(search('zzzz')).toEqual([])
  })
  it('puts parts on the right side of the car', () => {
    expect(sideOf(BOXES.battery)).toBe('left'); expect(sideOf(BOXES.fuseBoxCabin)).toBe('right'); expect(sideOf(BOXES.fuelFlap)).toBe('left'); expect(sideOf(BOXES.bonnetRelease)).toBe('right')
    expect(whereIs(TARGETS.get('battery')!)).toContain('left (passenger')
  })
  it('lists every part once, and next then previous comes back', () => {
    const ids = BY_AREA.flatMap(g => g.list.map(t => t.id)); expect(ids.length).toBe(TARGETS.size); expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(neighbour(neighbour(id, 1)!, -1)).toBe(id)
  })
  it('knows where every part is', () => {
    const say = (id: string, need: string) => `"${id}": ${need} (how to: top of src/ui/find/places.ts)`
    expect([...TARGETS.keys()].filter(k => !BOXES[k]).map(k => say(k, `add its box to src/ui/find/boxes.ts, or run: node src/ui/find/measure.mjs ${k}`))).toEqual([])
    expect(Object.keys(PARTS).filter(k => !hasPlace(k)).map(k => say(k, 'add a line to PLACES in src/ui/find/places.ts'))).toEqual([])
  })
})

/** Whether a card really finds its meshes shows only in the running car: cards.mjs opens every card there. These catch what the source alone can show. */
describe('cards have something drawn for them', () => {
  const source = Object.values(import.meta.glob('../../scene/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }) as Record<string, string>).join('\n')
  it('every mesh name a card looks for is given to a mesh', () => {
    for (const [id, s] of Object.entries(SPOTS)) for (const n of s.mesh.names ?? []) expect(new RegExp(`name[=:]\\{?\\s*["'\`]${n}["'\`]|["'\`]${n}["'\`]`).test(source), `${id}: ${n}`).toBe(true)
  })
  it('the measured box of a card lies within the boxes it is found by', () => {
    for (const [id, s] of Object.entries(SPOTS)) { const b = BOXES[id], r = s.mesh.boxes; if (!b || !r || s.mesh.names || s.mesh.panel) continue
      for (const k of [0, 1, 2]) { expect(b[k] as number, `${id} ${k}`).toBeGreaterThan(Math.min(...r.map(q => q[k] as number)) - 0.0125); expect(b[k + 3] as number, `${id} ${k + 3}`).toBeLessThan(Math.max(...r.map(q => q[k + 3] as number)) + 0.0125) } }
  })
})
it('puts the doors back when a view is chosen after a part was shown', () => {
  const open = () => useUI.getState().open
  useArrived.setState({ at: 1 }); useUI.getState().set({ open: shut, before: null })
  takeThere('windowRegulator'); expect(open().FR).toBe(true)
  close(); useUI.getState().go('cabin'); expect(open().FR).toBe(false)
  // one the person opened stays open
  useUI.getState().toggle('RL'); takeThere('windowRegulator'); useUI.getState().go('cabin'); expect(open()).toEqual({ ...shut, RL: true })
  useUI.getState().set({ open: shut }); useArrived.setState({ at: 0 })
})
it('knows which edge a panel lies at', () => {
  expect([edgeOf(8, 374, 390), edgeOf(8, 320, 844), edgeOf(516, 320, 844), edgeOf(12, 340, 1280), edgeOf(968, 300, 1280)]).toEqual(['bottom', 'left', 'right', 'left', 'right'])
})
it('lists the fixings and torques we hold on the cards of belts, hinges, check straps and strikers', async () => {
  const { FIXINGS } = await import('../../data/fixings'), { holdsFor } = await import('./targets'), { torques } = await import('../numbers/lookup')
  const on = (id: string) => FIXINGS.filter(f => [f.holds, ...(f.also ?? [])].some(h => holdsFor(h, TARGETS.get(id)!)))
  expect(['seatBelts', 'striker', 'doorHinges', 'checkStrap'].map(id => on(id).length)).toEqual([8, 8, 24, 2])
  for (const f of on('seatBelts')) expect(f.torque, f.id).toMatch(/^32 N·m/)
  expect(torques.get('seatBelts')!.map(t => t.value).join()).toMatch(/32/); expect(torques.get('striker')!.map(t => t.value + t.how).join()).toMatch(/18.*US manual/)
})

/* TO ADD A PART TO THE FINDER
   1. Give it a card in PARTS (data/parts.ts or your own items file) and draw it inside <Part id="yourId">.
   2. Add one line to PLACES below:  yourId: p('bay', 'beside the battery', 'everyday and US names', { from: [0.7, 1, 0.4], open: ['bonnet'] }),
      Never write left or right: that is worked out from the box. `from` points from the part to the eye; choose a side it can really be seen from.
      `open` lists the doors and lids to open; leave it out and the area decides (AREAS).
   3. Add its box to boxes.ts, car metres, smallest corner first:  yourId: [x0, y0, z0, x1, y1, z1],  with a trailing 1 if there is one on each side.
      Or let the running car measure it:  node src/ui/find/measure.mjs yourId   (how to run it is at the top of that file).
   4. A click that opens it or takes it off: add a button for the card with addAct in acts.ts.
   5. If MISSING or ASKED in spots.ts says it is not modelled, or SPOTS has a stand-in for it, delete that line.
   People also search for symptoms ("water in boot"). Those answers are in ASKED in spots.ts, and find.test.ts holds what each search has to give first.
   npx vitest run src/ui/find  names whatever is still missing. */
import { PARTS } from '../../data/parts'
import type { Opening } from '../../store'

/** Where each part is, for people looking for it. Sides are never written by hand: they are worked out from the part's box. */
export const AREAS = {
  bay: 'Under the bonnet', engine: 'Inside the engine', gearbox: 'Gearbox and clutch', corner: 'Wheels, brakes and suspension', under: 'Under the car',
  cabin: 'Inside the cabin', doors: 'Doors', boot: 'Boot', outside: 'Outside', steel: 'Steel body',
} as const
export type Area = keyof typeof AREAS
export type Box = [number, number, number, number, number, number, number?]
export interface Place {
  area: Area
  /** Neighbours, read off the model: "behind the headlamp" */ near?: string
  /** Everyday and UK/US names */ also?: string
  /** What stands in the way, if the area does not say it */ reach?: string
  open?: Opening[]
  /** From the part towards the eye; +z is the driver's side and is mirrored for a part on the left */ from?: [number, number, number]
  /** For what an owner uses by hand, and what shows although most of it sits inside something: nothing is ever faded, so `from` must really see it */ plain?: boolean
  /** Only the meshes inside these count towards its place: leaves out long cables and pipes */ core?: Box[]
}
const p = (area: Area, near = '', also = '', more: Partial<Place> = {}): Place => ({ area, near, also, ...more })
const LOW: [number, number, number] = [0.35, -1, 0.3], FRONT: [number, number, number] = [1, 0.75, 0.15]
export const BELOW = 'From underneath, with the car raised and supported on stands.'
const HOSES = 'Low down behind the engine. Let it cool before you touch a coolant hose.'
const TRIM = 'Behind trim in the cabin, which has to come off first.'
const SRS = 'Part of the airbag system. Leave it to a garage: it can fire if it is handled wrongly.'

export const PLACES: Record<string, Place> = {
  fuelFlap: p('outside', 'above the rear wheel', 'petrol flap filler door cover tank door refuel', { from: [-0.35, 0.25, 1] }),
  fuelCap: p('outside', 'behind the fuel flap, above the rear wheel', 'petrol cap fuel cap gas cap filler lid', { plain: true, from: [-0.5, 0.35, 1], reach: 'From outside, with the fuel flap open.', open: ['flap' as Opening] }),
  // under the bonnet
  washerBottle: p('bay', 'behind the bumper, ahead of the front wheel; its blue cap is behind the headlamp', 'washer windscreen screenwash screen wash windshield fluid reservoir pump jet', { core: [[1.58, 0.68, 0.38, 1.68, 0.76, 0.47]], from: [-0.4, 1, -0.4], reach: 'Through the right front wheel arch, with the car on stands if the wheel comes off.' }),
  horn: p('bay', 'under the side rail, below the washer bottle', 'hooter beep honk', { from: [0.6, -0.5, 1], reach: BELOW }),
  batteryTray: p('bay', 'round the battery', 'battery clamp strap hold down bracket box tray', { from: [0.7, 0.9, 0.45] }),
  bonnetSeal: p('bay', 'under the rear edge of the bonnet', 'hood rubber weatherstrip cowl seal', { from: [1, 0.7, 0.2] }),
  subframeWeight: p('under', 'on the front lip of the front subframe', 'dynamic damper mass vibration', { from: [0.8, -0.8, 0.3] }),
  rearSillTrim: p('cabin', 'along the sill inside each rear door', 'scuff plate kick plate door sill cover step trim', { from: [-0.4, 1, 1], open: ['RR'] }),
  seatFootCovers: p('cabin', 'on the floor, at the ends of the front seat rails', 'seat rail cover trim bolt', { core: [[-0.1, 0.24, 0.05, 0.44, 0.4, 0.6]], from: [-0.9, 0.9, 0.5], open: ['RR'] }),
  beltAdjuster: p('cabin', 'on the pillar beside each front seat', 'seat belt seatbelt height adjuster anchor pillar', { from: [0.3, 0.2, -1] }),
  hingeCovers: p('outside', 'at both ends of the black panel below the windscreen', 'hood hinge cover cowl end cap', { from: [0.6, 1, -0.3] }),
  bonnetStayClip: p('bay', 'in the left inner wing, beside the strut tower', 'hood prop rod grommet clip bush', { from: [0.2, 0.8, 1] }),
  bootFloor: p('boot', 'the floor of the boot, over the spare wheel', 'boot floor lid carpet board cover trunk', { from: [-1, 1, 0] }),
  spareWheel: p('boot', 'under the boot floor', 'spare tyre tire space saver puncture flat', { from: [-1, 0.72, 0.06], plain: true, reach: 'Open the boot and lift the floor.' }),
  toolKit: p('boot', 'inside the spare wheel, under the boot floor', 'wheel brace wrench lug nut tools bag jack', { from: [-0.7, 1, 0] }),
  wiperMotor: p('bay', 'under the black panel below the windscreen', 'windscreen windshield wiper motor linkage mechanism rods spindle', { from: [0.6, 1, -0.2], reach: 'Under the scuttle panel. The wiper arms and the panel come off first.' }),
  battery: p('bay', 'beside the air cleaner', '12v car battery terminals flat jump start earth lead ground cable', { core: [[1.27, 0.52, -0.56, 1.51, 0.9, -0.32]], from: [0.7, 0.9, 0.45] }),
  airbox: p('bay', 'above the gearbox, next to the battery', 'air filter box housing element air intake'),
  servo: p('bay', 'against the bulkhead, in front of the driver', 'brake booster master cylinder brake fluid reservoir clutch fluid', { core: [[1.12, 0.6, 0.19, 1.32, 0.94, 0.43]], from: [0.9, 0.9, -0.35] }),
  radiator: p('bay', 'at the very front, behind the grille', 'coolant cooling fan water rad antifreeze', { core: [[1.64, 0.22, -0.39, 1.78, 0.73, 0.35]], from: [1, 0.45, 0.35] }),
  fuseBox: p('bay', 'beside the wing', 'fuses fusebox relay box engine bay fuse blown', { plain: true, core: [[1.31, 0.75, 0.42, 1.43, 0.85, 0.61]], from: [0.8, 1, -0.3] }),
  loom: p('bay', 'along the engine', 'wiring harness wires electrics cables connector earth ground', { from: FRONT }),
  engineMount: p('bay', 'around the engine and gearbox', 'engine mounting motor mount rubber', { reach: 'The right mount and the top gearbox mount from above, with the bonnet open. The front and rear ones from under the car, with it on stands.', from: [0.6, 1, 0.5] }),
  valveCover: p('bay', 'on top of the engine', 'rocker cover cam cover' + ('oilCap' in PARTS ? '' : ' oil filler cap oil cap top up oil'), { from: FRONT }),
  oilCap: p('bay', 'on top of the engine', 'oil filler cap oil cap lid top up oil add oil fill engine oil', { plain: true, from: [1, 0.8, 0.25], reach: 'From above, with the bonnet open.' }),
  coils: p('bay', 'on top of the engine', 'coil pack ignition coil misfire', { from: FRONT }),
  plugIn: p('bay', 'at the front of the engine, below the coils', 'spark plug sparkplug front plugs', { from: FRONT, reach: 'From above, with the bonnet open. The ignition coils cover them.' }),
  plugEx: p('bay', 'at the back of the engine, below the coils', 'spark plug sparkplug rear plugs', { from: [-0.5, 1, 0.15], reach: 'From above, with the bonnet open. The ignition coils cover them.' }),
  intake: p('bay', 'on the front of the engine', 'inlet manifold engine cover', { from: FRONT }),
  throttle: p('bay', 'above the engine, beside the air cleaner', 'throttle valve butterfly carburettor accelerator cable idle throttle position sensor tps etb', { core: [[1.33, 0.77, -0.15, 1.47, 0.91, 0.11]] }),
  injectors: p('bay', 'on the front of the engine', 'fuel injector fuel rail petrol gas', { from: FRONT }),
  exhaustManifold: p('bay', 'behind the engine, against the bulkhead', 'exhaust header downpipe heat shield', { from: [-0.4, 1, 0.3] }),
  alternator: p('bay', 'at the front of the engine, by the belt', 'dynamo generator charging battery light', { from: [1, 0.7, 0.3] }),
  waterPump: p('bay', 'at the front of the engine, by the belt', 'coolant pump leak', { from: [0.9, 0.5, 0.7], core: [[1.46, 0.35, 0.26, 1.62, 0.49, 0.37]] }),
  compressor: p('bay', 'low down at the front of the engine', 'air con aircon ac a/c pump conditioning', { from: [1, 0.35, 0.5] }),
  belt: p('bay', 'on the end of the engine nearest the driver', 'fan belt aux belt drive belt alternator belt serpentine auxiliary squeal', { from: [0.4, 0.5, 1], reach: 'From above and through the right front wheel arch, with the car on stands if the wheel comes off.' }),
  pulley: p('bay', 'low down on the end of the engine nearest the driver', 'crank pulley harmonic balancer', { from: [0.4, 0.2, 1], reach: 'Through the right front wheel arch, with the wheel off.' }),
  oilFilter: p('bay', 'low down at the front of the engine, on the oil pan', 'oil change service filter cartridge', { from: [0.8, -0.8, 0.2], reach: BELOW, open: [] }),
  sump: p('bay', 'at the very bottom of the engine', 'sump oil drain oil change leak', { from: [-0.75, -1, 0.35], reach: BELOW, open: [] }),
  starter: p('bay', 'at the front of the engine, low down beside the gearbox', 'starter solenoid clicking wont start', { from: [0.75, 1, -0.2] }),
  egr: p('bay', 'on top of the engine at the driver\'s end', 'exhaust gas recirculation valve', { from: FRONT }),
  thermostat: p('bay', 'at the gearbox end of the cylinder head', 'overheating coolant housing', { from: [0.8, 0.9, -0.3] }),
  dipstick: p('bay', 'at the front of the engine, with an orange handle', 'check oil level dip stick', { plain: true, core: [[1.45, 0.64, 0.08, 1.66, 0.74, 0.22]], from: [0.6, 1, 0.2] }),
  chainCase: p('bay', 'on the end of the engine nearest the driver', 'timing cover cam chain cover', { from: [0.4, 0.5, 1] }),
  block: p('bay', 'the middle part of the engine', 'engine block motor', { from: FRONT }),
  head: p('bay', 'the upper part of the engine', 'cylinder head', { from: FRONT }),
  // inside the engine
  crank: p('engine', '', 'crank shaft'), rod: p('engine', '', 'con rod conrod big end'), piston: p('engine', '', 'pistons rings'),
  valveIn: p('engine', 'at the top, towards the front', 'inlet valve'), valveEx: p('engine', 'at the top, towards the back', 'exhaust valve'),
  cam: p('engine', 'at the top', 'cam shaft camshaft'), rocker: p('engine', 'at the top', 'rocker arm tappets'), chain: p('engine', 'at the driver\'s end', 'cam chain cambelt timing belt', { from: [0.4, 0.4, 1] }),
  bearingBridge: p('engine', 'below the crankshaft', 'main bearing caps'), oilPump: p('engine', 'on the end of the crankshaft nearest the driver', '', { from: [0.4, 0.3, 1] }), headGasket: p('engine', 'between the block and the cylinder head', 'blown head gasket'),
  // gearbox and clutch
  flywheel: p('gearbox', 'between the engine and the gearbox', 'ring gear'), clutch: p('gearbox', 'between the engine and the gearbox', 'clutch plate disc pressure plate slipping'),
  gearCase: p('bay', 'below the battery and the air cleaner', 'gearbox transmission manual gear box case', { from: [0.7, 0.5, 1] }), mainshaft: p('gearbox', '', 'input shaft'), countershaft: p('gearbox', '', 'layshaft output shaft'),
  synchro: p('gearbox', '', 'synchromesh crunching'), diff: p('gearbox', 'at the back of the gearbox', 'differential final drive'),
  // corners
  driveshaft: p('corner', 'from the gearbox to each front wheel', 'cv joint drive shaft half shaft axle clicking stub axle boot gaiter', { from: [0.5, -0.8, 0.9], reach: BELOW }),
  strut: p('corner', 'behind the front wheels', 'shock absorber shocks front suspension spring damper macpherson stub axle knuckle hub carrier wheel bearing', { from: [0.7, 0.25, 1], reach: 'With the front wheel off. The top nut is under a cap below the windscreen cover.' }),
  lowerArm: p('corner', 'behind the front wheels, low down', 'wishbone control arm track control arm ball joint suspension bush', { from: [0.4, -0.7, 0.8], reach: BELOW }),
  rearSpring: p('corner', 'inside the rear wheels', 'rear shock absorber shocks damper coil spring suspension', { from: [-0.6, 0.15, 1], reach: 'With the car raised on stands and the rear wheel off.' }),
  rearBeam: p('corner', 'between the rear wheels', 'rear axle trailing arm torsion beam back axle', { from: [-0.7, -0.6, 0.5], reach: BELOW }),
  brakeF: p('corner', 'inside the front wheels', 'front brake caliper calliper pads disc rotor discs brakes squeal', { from: [0.5, 0.15, 1], reach: 'With the front wheel off.' }),
  brakePipes: p('under', 'from the master cylinder to the ABS unit, back to the bulkhead, then along the left of the tunnel to the rear wheels', 'brake lines hard lines brake pipe hydraulic leak corrosion', { from: [0.3, -1, -0.3], reach: 'From underneath, and from the engine bay for the climb up the bulkhead.' }),
  brakeR: p('corner', 'inside the rear wheels', 'rear brake caliper calliper pads disc rotor drum shoes brakes', { from: [-0.5, 0.15, 1], reach: 'With the rear wheel off.' }),
  wheel: p('corner', 'one at each corner', 'tyre tire rim alloy puncture flat wheel nut lug', { from: [0.35, 0.2, 1], reach: 'From outside.' }),
  // underneath
  subframe: p('under', 'below the back of the engine', 'cross member anti roll bar sway bar drop link', { from: LOW }), rack: p('under', 'behind the engine, low down', 'steering rack track rod end tie rod power steering gaiter', { from: [0.2, -1, 0.3] }),
  eps: p('under', 'on the steering rack', 'power steering motor pas electric steering', { from: [0.1, -1, 0.3] }), exhaust: p('under', 'along the middle and right of the floor', 'muffler silencer tailpipe tail pipe lambda blowing', { from: [-0.35, -1, 0.35] }),
  splashShield: p('under', 'below the radiator', 'undertray under tray engine cover underneath belly pan bottom cover', { from: [0.5, -1, 0.3] }),
  innerFender: p('corner', 'inside the front wheel arches', 'wheel arch liner arch liners splash guard inner wing fender liner', { from: [0.5, -0.8, 0.9], reach: 'From the wheel arch and from underneath, with the wheel off.' }),
  tank: p('under', 'below the front seats', 'petrol tank gas tank fuel pump filler neck', { core: [[-0.11, 0.15, -0.46, 0.64, 0.37, 0.46]], from: [0.2, -1, 0.45] }),
  // cabin air system
  hvMatrix: p('cabin', 'behind the centre of the dash, on the driver\'s side', 'heater matrix core radiator coolant leak heating', { from: [-0.6, 0.3, 1], reach: TRIM }),
  hvMatrixCover: p('cabin', 'on the driver\'s side of the heater', 'heater pipe clamp cover', { from: [-0.6, 0.3, 1], reach: TRIM }),
  hvCase: p('cabin', 'behind the centre of the dash', 'heater box unit housing hvac casing', { from: [-1, 0.5, 0.5], reach: TRIM }),
  hvSeal: p('cabin', 'on top of the heater', 'heater foam gasket', { from: [-0.6, 1, 0.3], reach: TRIM }),
  hvEvaporator: p('cabin', 'behind the centre of the dash, on the passenger\'s side', 'aircon air con conditioning evaporator core cooling coil', { from: [-0.6, 0.3, -1], reach: TRIM }),
  hvEvapTray: p('cabin', 'under the evaporator', 'evaporator tray', { from: [-0.6, -0.3, -1], reach: TRIM }),
  hvValve: p('cabin', 'beside the evaporator, against the bulkhead', 'expansion valve txv aircon', { from: [-0.4, 0.3, -1], reach: TRIM }),
  hvAcPipes: p('cabin', 'where the air conditioning pipes pass through the bulkhead', 'aircon pipes grommet evaporator lines', { from: [-0.4, 0.4, -1], reach: TRIM }),
  hvValveCover: p('cabin', 'over the expansion valve', 'expansion valve cover', { from: [-0.4, 0.3, -1], reach: TRIM }),
  hvSensor: p('cabin', 'in the evaporator\'s fins', 'evaporator thermostat thermistor temperature sensor', { from: [-1, 0.2, -0.8], reach: TRIM }),
  hvDrain: p('cabin', 'under the heater, going down through the floor', 'aircon drain hose tube water wet carpet condensation', { from: [-1, 0.1, -0.6], reach: TRIM }),
  hvEvapDuct: p('cabin', 'between the blower and the heater', 'evaporator duct cover', { from: [-1, 0.2, -0.6], reach: TRIM }),
  hvResistor: p('cabin', 'behind the glovebox, between the blower and the heater', 'blower resistor heater fan speed pack', { from: [-1, -0.1, -0.6], reach: TRIM }),
  hvBlower: p('cabin', 'behind the glovebox', 'heater blower housing fan box recirculation', { from: [-1, 0.3, -0.5], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. ' + TRIM }),
  hvFan: p('cabin', 'low down behind the glovebox', 'heater blower motor fan wheel squirrel cage', { from: [-0.8, -0.5, -0.5], reach: TRIM }),
  hvFilter: p('cabin', 'behind the glovebox, on top of the blower', 'pollen filter cabin air filter dust interior hepa', { from: [-1, 0.08, -0.25], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. It is behind the inner glovebox, which pulls out.' }),
  hvFilterTray: p('cabin', 'behind the glovebox', 'pollen filter cabin filter tray lid housing', { from: [-1, 0.08, -0.25], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. It is behind the inner glovebox, which pulls out.' }),
  hvIntake: p('cabin', 'between the blower and the bulkhead', 'fresh air intake duct outside', { from: [-0.8, 0.7, -0.5], reach: TRIM }),
  hvDucts: p('cabin', 'under the top of the dash', 'air ducts vents demister defroster pipes', { from: [-1, 0.8, 0.3], reach: TRIM }),
  hvFlaps: p('cabin', 'inside the heater, behind the centre of the dash', 'blend door mix flap mode door heater flap stuck hot cold air direction', { from: [-1, 0.6, -0.5], reach: TRIM }),
  hvLinkage: p('cabin', 'on the passenger\'s side of the heater, and at the top of the blower', 'heater lever linkage arm cable pin', { from: [-1, 0.2, -0.7], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. ' + TRIM }),
  hvCables: p('cabin', 'from the heater panel to the heater and the blower', 'heater control cable temperature cable recirculation cable stuck', { from: [-1, 0.3, -0.6], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. ' + TRIM }),
  hvRear: p('cabin', 'low under the heater, then under the carpet and the front seats', 'rear foot duct heater vent rear footwell', { from: [-1, 0.5, 0.4], reach: TRIM }),
  hvHoses: p('bay', 'behind the engine, from the bulkhead to the gearbox end of the head', 'heater hose coolant hose pipe grommet clamp water leak', { from: [0.5, 1, -0.5], reach: HOSES }),
  hvFeet: p('cabin', 'at the bottom of the heater', 'foot vents footwell duct', { from: [-1, 0.1, 0.3], reach: TRIM }),
  // cabin
  // on the roof, inside
  centreMirror: p('cabin', 'at the top of the windscreen', 'rear view mirror rearview interior mirror dipping day night anti dazzle', { from: [-1, -0.1, 0.35], open: [] }), roofLining: p('cabin', 'the whole ceiling', 'headliner headlining roof lining ceiling cloth', { from: [-0.6, -0.8, 0.1], open: [] }),
  sunvisors: p('cabin', 'above the windscreen', 'sun visor sunvisor shade vanity mirror airbag label', { core: [[0.14, 1.37, 0.09, 0.33, 1.47, 0.51]], from: [-1, -0.4, -0.45], open: [] }), grabHandles: p('cabin', 'above the doors', 'grab rail handle roof handle coat hook hanger', { core: [[-0.13, 1.38, 0.38, 0.1, 1.48, 0.5]], from: [-0.1, -0.45, -1], open: [] }),
  mapLamp: p('cabin', 'above the interior mirror', 'reading light spotlight map light interior light courtesy bulb', { from: [-0.8, -1, 0.1], open: [] }), ceilingLamp: p('cabin', 'in the middle of the ceiling', 'interior light dome light courtesy lamp roof light cabin bulb door switch', { from: [-0.4, -1, 0.2], open: [] }),
  seats: p('cabin', '', 'seat driver passenger chair', { from: [-0.1, 0.35, 1] }), magic: p('cabin', 'behind the front seats', 'rear seats back seat fold flat headrests head restraints', { from: [0.6, 0.6, 0.8], open: ['RR'] }),
  glovebox: p('cabin', 'in front of the passenger', 'glove box compartment lid handle catch storage', { core: [[0.59, 0.9, -0.42, 0.66, 0.95, -0.29]], from: [-1, 0.3, -0.4], open: ['FL'] }), gloveInner: p('cabin', 'behind the glovebox lid', 'inner glove box liner insert', { from: [-1, 0.25, -0.35], open: ['FL'], reach: 'Airbag parts sit in this area: read Honda\'s airbag precautions before you start. Open the glovebox lid first.' }),
  dash: p('cabin', '', 'dashboard fascia', { from: [-1, 0.35, 0.1] }), pedals: p('cabin', 'in the driver\'s footwell', 'clutch pedal brake pedal accelerator gas pedal', { core: [[0.84, 0.42, 0.17, 1.16, 0.85, 0.46]], from: [-1, 0.1, 0.15] }),
  steering: p('cabin', 'in front of the driver', 'steering wheel horn column', { core: [[0.31, 0.74, 0.13, 0.5, 1.13, 0.53]], from: [-1, 0.35, -0.1] }), lever: p('cabin', 'between the front seats', 'gearstick gear stick shifter gear knob', { from: [-0.8, 0.8, 0.4], core: [[0.31, 0.46, -0.07, 0.45, 0.72, 0.07]] }),
  radio: p('cabin', 'in the middle of the dash', 'stereo cd player head unit audio', { from: [-1, 0.2, 0.1] }), heater: p('cabin', 'in the middle of the dash, below the radio', 'heating climate fan speed demist hvac blower air con switch', { from: [-1, 0.25, 0.1] }),
  cluster: p('cabin', 'behind the steering wheel', 'speedometer speedo rev counter tachometer dials gauges warning light fuel gauge dash lights', { from: [-1, 0.2, 0] }), console: p('cabin', 'between the front seats', 'cup holder 12v socket cigarette lighter tray', { from: [-0.6, 1, 0.5] }),
  handbrake: p('cabin', 'between the front seats', 'parking brake emergency brake e-brake hand brake handbrake cable handbrake switch parking brake switch equaliser ratchet', { plain: true, core: [[-0.02, 0.46, -0.05, 0.25, 0.6, 0.01]], from: [-0.85, 0.6, 0.06] }), fuseCover: p('cabin', 'under the dash, by the driver\'s right knee', 'fuse lid panel', { from: [-1, 0.05, 0.3], reach: 'From the driver\'s seat or the open driver\'s door.' }),
  ecu: p('cabin', 'behind the dash', 'engine computer ecu ecm brain control module', { core: [[0.7, 0.35, -0.78, 0.99, 0.9, -0.13]], from: [-1, 0.3, 0.2], reach: TRIM }), srsUnit: p('cabin', 'under the middle of the dash', 'airbag computer srs light module', { core: [[0.6, 0.2, -0.15, 0.95, 0.45, 0.15]], from: [-1, 0.5, 0.4], reach: SRS }),
  airbag: p('cabin', 'in the steering wheel and above the glovebox', 'srs air bag', { from: [-1, 0.4, 0], reach: SRS }), sideAirbag: p('cabin', 'in the outer edge of the front seat backs', 'srs air bag seat', { from: [0.3, 0.3, 1], reach: SRS }),
  pretensioner: p('cabin', 'at the foot of the centre pillars', 'seatbelt seat belt', { from: [0.3, 0.3, -1], reach: SRS }), impactSensor: p('bay', 'at the front corners, and at the foot of each centre pillar', 'crash sensor srs airbag sensor', { from: [-0.8, 1, 0], reach: SRS }),
  // steel at the front: the frame view's cards, shown in the normal car
  frBeam: p('bay', 'behind the front bumper', 'crash bar bumper bar bumper reinforcement impact bar armature', { open: [], from: [1, 0.25, 0.35], reach: 'With the front bumper off. Two bolts on each side hold it.' }),
  frPanel: p('bay', 'across the front, over the radiator', 'slam panel upper tie bar', { from: [0.6, 1, 0.3], reach: 'From above, with the bonnet open. Part of the welded body: it does not come off.' }),
  frSupport: p('bay', 'round the radiator', 'radiator support carrier lower tray centre stay crossmember', { from: [1, 0.3, 0.35], reach: 'With the front bumper off. Part of the welded body: it does not come off.' }),
  frLampPanel: p('bay', 'behind and below each headlamp', 'headlight mounting bracket', { from: [1, 0.4, 0.5], reach: 'With the front bumper and the headlamp off. Part of the welded body: it does not come off.' }),
  frUpperRail: p('bay', 'along the top edge of each front wing', 'inner wing rail apron', { from: [0.3, 1, 0.5], reach: 'With the front wing off. Part of the welded body: it does not come off.' }),
  // doors, boot
  doorTrim: p('doors', 'on the inside of each door', 'door card panel window switch armrest speaker', { from: [-0.8, 0.3, -0.3] }), windowRegulator: p('doors', 'inside each side door', 'electric window motor winder stuck', { from: [-1, 0.25, 0.3], reach: 'With the door trim off.' }),
  doorLatch: p('doors', 'inside the back edge of each door', 'door lock catch central locking', { from: [-1, 0.2, 0], reach: 'With the door trim off.' }), impactBeam: p('doors', 'inside each door', 'door bar side crash protection', { from: [-0.8, 0.3, -0.3], reach: 'With the door trim off.' }),
  bootTrim: p('boot', 'round the load space', 'trunk lining carpet floor side panel boot lamp', { from: [-1, 0.6, 0.1] }), gateTrim: p('boot', 'inside the tailgate', 'boot lid trim hatch trunk lid panel', { from: [-0.6, -0.5, 0.1] }),
  body: p('outside', '', 'paint panels wing fender bumper door roof bonnet hood boot lid trunk windscreen windshield', { from: [0.8, 0.35, 0.8], reach: 'From outside.' }),
}

/** Gearbox pieces in the bell between the engine and the gearbox: out of sight, though not inside the gear casing. */
const BELL = new Set('gbReleaseBearing gbReleaseForkBolt gbReleaseSpring gbPilotBearing gbDowelEngine gbFlywheelPin gbLowerPlate'.split(' '))
const SHAFT = new Set('gbShaftBar gbOuterJoint gbInnerJoint gbShaftSetRing gbTripodClip gbShaftStopRing gbShaftBoot gbBootBand gbShaftDamper gbHeatCover gbHeatCoverBolt'.split(' '))
const ALSO: Record<string, string> = {
  gbOuterJoint: 'cv joint constant velocity stub axle clicking', gbInnerJoint: 'cv joint tripod', gbShaftBoot: 'cv boot gaiter split rubber', gbDrain: 'gearbox oil drain transmission fluid sump plug change',
  gbCotterPin: 'cotter pin', gbFiller: 'gearbox oil level fill transmission fluid top up', gbReleaseBearing: 'throwout bearing thrust', gbVssBody: 'speedo sensor speedometer', gbSlaveBody: 'clutch cylinder leak', gbBleeder: 'bleed nipple clutch', gbHanger: 'lifting eye bracket',
}
/** Names a mechanic would use for the bare steel panels. */
const STEEL: Record<string, string> = { frSill: 'rocker', frSillIn: 'rocker', frFloor: 'floorpan', frRail: 'chassis leg', frHousing: 'wheel arch inner fender', frWheelFront: 'wheel arch inner fender footwell', frRail2: '' }

export const hasPlace = (id: string) => id in PLACES || /^(gb|fr)/.test(id)
/** A place for any card, with one worked out for the gearbox and steel body pieces that have no line above. */
export function placeOf(id: string, box?: Box, inner = false): Place {
  if (PLACES[id]) return PLACES[id]
  if (id.startsWith('fr')) return p('steel', '', STEEL[id] ?? '', { ...(id === 'frHousing' && { core: [[-1.6, 0.22, -0.77, -0.84, 0.74, 0.77]] as Box[] }) /* its shade runs on along the sill */, reach: 'Part of the welded body. It does not come off.', from: box && (box[1] + box[4]) / 2 < 0.4 ? [0.3, -1, 0.4] : [0.6, 0.35, 1] })
  if (!id.startsWith('gb')) return p('outside')
  const also = ALSO[id] ?? ''
  if (SHAFT.has(id)) return p('corner', 'on the driveshafts', also + ' driveshaft drive shaft axle', { from: [0.5, -0.8, 0.9], reach: BELOW })
  if (BELL.has(id)) return p('gearbox', 'between the engine and the gearbox', also, { reach: 'Only with the gearbox off the engine.', from: [0.6, 0.5, -1] })
  if (inner) return p('gearbox', 'inside the casing', also, { reach: 'Only with the gearbox out of the car and its casing split.' })
  const y = box ? (box[1] + box[4]) / 2 : 0.4, x = box ? (box[0] + box[3]) / 2 : 1.35
  const near = 'on the outside, ' + (y < 0.33 ? 'low down' : y > 0.44 ? 'on top' : 'halfway up') + (x > 1.45 ? ', at the front' : x < 1.22 ? ', at the back' : '')
  return p('gearbox', near, also, y < 0.36 ? { plain: true, from: [0.3, -0.8, 0.9], reach: BELOW, open: [] } : { plain: true, from: [0.5, 1, 0.5], reach: 'From above, with the bonnet open.' })
}

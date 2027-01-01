/* What the cards of the wiring view say. Sources: research/docs-wiring.md. No three here.
   `level` is about the way the run takes: car = drawn by Honda for the right-hand drive Jazz of this shape; related = drawn or photographed on a related
   car, or on the older version with a cable throttle; guess = worked out by us. Colours come from the shapes, `tint` says what printed them. */
export type Level = 'car' | 'related' | 'guess'
export interface Card { name: string; level: Level; /** where it runs and what it plugs into */ way: string; /** which part of it is estimated, if not all of it */ est?: string; /** where it comes from, one line; empty for an estimate without a source */ how: string; /** Honda's name for the plug or earth point */ code?: string; /** where the colours were printed; none if they are not known */ tint?: string; ways?: string; /** part of the airbag system */ srs?: true; /** said first in the red line */ first?: string }

const BODY = 'Honda\'s wiring location drawing, right-hand drive Jazz, May 2006.'
const LOOM = 'Honda\'s harness drawing, right-hand drive Jazz with a cable throttle.'
const PHOTO = 'Photos of related cars.'
const GATE = 'Honda\'s tailgate drawing, mirrored.'
const INDOOR = (k: string, rear = false) => US08(rear ? (k === 'right' ? 'G05456566' : 'G05456565') : k === 'right' ? 'G05456564' : 'G05456563')
const ROOF = 'Honda workshop manual, the places of the lamps only.'
const OURS = ''
const US = 'Honda\'s drawings of the American car, mirrored.'
/** Honda's 2008 manual for the American car, by picture number (research/docs-wiring.md, section 18). Only for what does not depend on the side of the wheel. */
const US08 = (picture: string) => `Honda 2008 US manual, picture ${picture}; exact way estimated.`
const BAY_L = 'G05456552', BAY_R = 'G05456553', FLOOR_L = 'G05456559', FLOOR_R = 'G05456560'
const EFI = 'Honda\'s diagram for the older version with a cable throttle', MAN = 'Honda\'s circuit diagrams, May 2006', OWNER = 'one owner\'s copy of a diagram'
const c = (name: string, level: Level, way: string, how: string, code?: string, tint?: string, ways?: string, est?: string): Card => ({ name, level, way, how, code, tint, ways, est })
const each = <T,>(list: readonly T[], f: (x: T, i: number) => [string, Card]) => Object.fromEntries(list.map(f))

const RUNS: Record<string, Card> = {
  ...each(['C130', 'C128', 'C126', 'C124'], (k, i) => [k, c(`Front ignition coil ${i + 1}`, 'related', 'From the run along the front of the engine to the coil.', i ? LOOM : PHOTO, k, EFI)]),
  ...each(['C135', 'C134', 'C133', 'C132'], (k, i) => [k, c(`Rear ignition coil ${i + 1}`, 'related', 'From the channel behind the engine to the coil.', LOOM, k, EFI)]),
  ...each(['C129', 'C127', 'C125', 'C123'], (k, i) => [k, c(`Injector ${i + 1}`, 'guess', 'Up and over the fuel rail to the run along the front of the engine.', OURS, k, EFI)]),
  C131: c('EGR valve', 'related', 'In a ribbed sleeve, past the first front coil to the front run.', PHOTO, 'C131', EFI, '5 or 6 ways'),
  'throttle body': c('Throttle body', 'guess', 'From the main junction above the gearbox.', OURS, undefined, OWNER),
  'pedal sensor': c('Accelerator pedal sensor', 'guess', 'Behind the battery, back to the main junction.', OURS, undefined, OWNER),
  C119: c('Purge valve', 'guess', 'To the front run beside the throttle body.', OURS, 'C119', EFI),
  C120: c('Intake pressure and air temperature sensor', 'guess', 'On the intake; its place comes from a photo.', OURS),
  C104: c('Coolant temperature sensor', 'related', 'At the gearbox end of the cylinder head.', LOOM, 'C104', EFI),
  C105: c('Camshaft (TDC) sensor', 'related', 'At the gearbox end of the cylinder head.', LOOM, 'C105', EFI),
  C136: c('Crankshaft sensor', 'guess', 'Down the chain end of the engine.', OURS, 'C136', EFI),
  C121: c('Knock sensor', 'related', 'Front of the block, to the low run.', US08('G05456551'), 'C121'),
  'oil pressure switch': c('Oil pressure switch', 'related', 'Front of the block, to the low run.', US08('G05456551'), undefined, MAN),
  C122: c('Alternator, control plug', 'related', 'From the low run across the front of the block.', LOOM, 'C122', MAN),
  'starter solenoid': c('Starter, control wire', 'related', 'From the low run across the front of the block.', LOOM, undefined, MAN),
  'compressor clutch': c('Air conditioning compressor', 'related', 'From the engine bay harness, down past the right end of the radiator to the compressor.', US08(BAY_L), undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  C103: c('Speed sensor', 'related', 'From the top of the gearbox up to the main junction.', LOOM, 'C103', EFI),
  'reversing lamp switch': c('Reversing lamp switch', 'related', 'On the gearbox, up to the main junction.', LOOM, undefined, MAN),
  C102: c('Front oxygen sensor', 'related', 'From the catalyst under the floor, up the bulkhead to the engine harness.', LOOM, 'C102', EFI),
  C218: c('Rear oxygen sensor', 'guess', 'Up through a rubber grommet in the tunnel to a plug inside the centre console.', 'Honda workshop manual, version with a cable throttle.', 'C218', EFI),
  'rear run': c('Engine harness, rear run', 'related', 'From the main junction, in a black channel behind the rear coils.', PHOTO),
  'front run': c('Engine harness, front run', 'related', 'From the main junction along the front coils and injectors.', LOOM),
  'low run': c('Engine harness, low run', 'related', 'Across the front of the block, for the alternator, starter, knock sensor and oil pressure switch.', US08('G05456551')),
  'cabin run': c('Engine harness to the cabin', 'related', 'From the main junction through a grommet in the bulkhead.', LOOM),
  'cover run': c('Engine harness, gearbox end', 'related', 'Front to back past the gearbox end of the engine cover.', PHOTO),
  G101: c('Earth point G101', 'related', 'Earth of the ignition coils, the engine\'s sensors and the control unit, bolted to the engine at the gearbox end.', LOOM, 'G101', EFI),
  'control unit': c('Engine control unit', 'guess', 'Four plugs at the far left of the dash, then behind the dash to the bulkhead grommet.', '', undefined, OWNER, 'Four plugs'),
  'battery to box': c('Battery to the under-bonnet fuse box', 'car', 'Positive cable, behind the engine to the driver\'s side.', BODY),
  'battery to starter': c('Battery to the starter', 'car', 'Positive cable, down past the gearbox.', BODY),
  'alternator cable': c('Alternator output cable', 'guess', 'From the alternator to the main fuse in the under-bonnet box.', OURS),
  G1: c('Battery earth G1', 'car', 'Negative cable from the battery to the body beside it.', BODY, 'G1'),
  G2: c('Engine earth G2', 'car', 'Short cable from the right engine mounting to the body.', BODY, 'G2'),
  G3: c('Gearbox earth G3', 'car', 'Short cable from the gearbox to the front of the body.', BODY, 'G3', undefined, undefined, 'gearbox end'),
  G201: c('Earth point G201', 'car', 'Under the right headlamp, on a ledge of the body. Earth of the right front lamps and both washer pumps.', BODY, 'G201', MAN, undefined, 'what is earthed here'),
  G202: c('Earth point G202', 'car', 'On the upright panel behind the right end of the bumper, ahead of and below G201.', BODY, 'G202', undefined, '2 rings', 'the exact spot'),
  G301: c('Earth point G301', 'car', 'Below the left headlamp, on the side of the body. Earth of the left front lamps and both cooling fans.', BODY, 'G301', undefined, '5 rings', 'the exact spot, and what is earthed here'),
  'x-bulkhead-right': c('Engine bay harness, from the cabin', 'car', 'From the fuse box under the dash through a grommet in the cabin\'s right front corner.', BODY, undefined, undefined, undefined, 'the exact way and the grommet'),
  'x-wing-right': c('Engine bay harness, under the right wing', 'car', 'From the grommet along the inner wing, outside the strut tower, to the fuse box under the bonnet.', BODY, undefined, undefined, undefined, 'the exact way'),
  'front wiper motor': c('Front wiper motor', 'related', 'From the harness under the right wing, past the strut tower, to the motor under the scuttle panel.', US08(BAY_R), undefined, undefined, '5 ways'),
  'x-washers': c('Washer pumps', 'related', 'From the engine bay harness by the right headlamp down the washer bottle to both pumps.', US08(BAY_R)),
  'x-horn': c('Horn', 'related', 'From the engine bay harness by the right headlamp down to the horn behind the bumper.', US08(BAY_R)),
  'front run bay': c('Engine bay harness', 'car', 'From the under-bonnet box to the right headlamp and along the front panel to the left one.', BODY),
  'headlamp right': c('Right headlamp bulb', 'car', 'To the back of the right headlamp.', BODY, undefined, MAN),
  'headlamp left': c('Left headlamp bulb', 'car', 'To the back of the left headlamp.', BODY, undefined, MAN),
  ...each(['right', 'left'], k => ['front indicator ' + k, c(`${k === 'right' ? 'Right' : 'Left'} front indicator bulb`, 'related', 'Behind the lamp at the end nearest the grille, to the front harness.', US08(k === 'right' ? BAY_R : BAY_L), undefined, undefined, '2 ways')]),
  ...each(['right', 'left'], k => ['sidelight ' + k, c(`${k === 'right' ? 'Right' : 'Left'} sidelight bulb`, 'related', 'Behind the upper outer part of the lamp, down to the front harness.', US08(k === 'right' ? BAY_R : BAY_L), undefined, MAN, '2 ways')]),
  'condenser fan': c('Air conditioning fan', 'related', 'On the fan\'s frame, the right one of the two, to the front harness.', US08(BAY_L), undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'ac pressure switch': c('Air conditioning pressure switch', 'related', 'On the pipe at the right of the condenser, up to the front harness.', US08(BAY_R), undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'abs unit': c('ABS unit', 'related', 'From the front harness beside the right headlamp up to the unit. Leave ABS wiring to a garage.', US08(BAY_R), 'C301', undefined, '25 ways'),
  ...each(['right', 'left'], k => ['front wheel sensor ' + k, c(`Front wheel speed sensor plug, ${k}`, 'related', 'On the inner wing ahead of the strut tower, to the front harness. Leave ABS wiring to a garage.', US08(k === 'right' ? BAY_R : BAY_L), undefined, 'Honda\'s list for the plug of the ABS unit, May 2006')]),
  'radiator fan': c('Radiator fan', 'related', 'On the fan\'s frame, the left one of the two, to the front harness.', US08(BAY_L), undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'sill right': c('Floor harness, right sill', 'car', 'From the fuse box under the dash, down behind the kick panel and along the driver\'s sill under the trim.', BODY),
  'sill left': c('Floor harness, left sill', 'car', 'From the crossing back along the passenger\'s sill under the trim.', BODY),
  'floor crossing': c('Floor harness, crossing', 'car', 'Under the carpet from the driver\'s sill, over the tunnel, to the passenger\'s sill.', BODY, undefined, undefined, undefined, 'distance from the front of the car'),
  'console plug': c('Plug at the centre console', 'car', 'From the crossing up to the middle of the car. Most likely the floor plug of the airbag control unit, under the front of the console.', BODY, undefined, undefined, undefined, 'what it plugs into, and how far forward it is'),
  G501: c('Earth point G501', 'car', 'On the inside of the passenger\'s sill, just behind the centre pillar.', BODY, 'G501'),
  G502: c('Earth point G502', 'car', 'On the inside of the driver\'s sill, just behind the centre pillar. Earth of the rear lamps, number plate lamps, boot lamp and rear screen heater.', BODY, 'G502', undefined, undefined, 'what is earthed here'),
  ...each(['right', 'left'], k => ['seat airbag ' + k, c(`Side airbag plug, ${k} front seat`, 'related', 'Under the front of the seat.', US)]),
  ...each(['right', 'left'], k => ['seat buckle ' + k, c(`Belt buckle switch plug, ${k} front seat`, 'related', 'Under the front of the seat.', US, undefined, k === 'right' ? MAN : undefined)]),
  ...each(['right', 'left'], k => ['tensioner ' + k, c(`Belt tensioner, ${k}`, 'related', 'Over the sill to the belt reel in the foot of the centre pillar.', US08(k === 'right' ? FLOOR_R : FLOOR_L))]),
  ...each(['right', 'left'], k => ['crash sensor ' + k, c(`Side crash sensor, ${k}`, 'guess', 'On the sill at the foot of the centre pillar, under the floor harness, behind the sill trim.', 'Honda workshop manual, right-hand drive Jazz; exact place estimated.')]),
  'rear run right': c('Floor harness, over the right wheel arch', 'car', 'From the driver\'s sill over the wheel arch, behind the boot trim, to the right rear lamp.', BODY),
  'rear run left': c('Floor harness, over the left wheel arch', 'car', 'From the passenger\'s sill over the wheel arch, behind the boot trim. It ends at the boot lamp.', BODY),
  'rear panel run': c('Floor harness, across the back', 'car', 'From the right rear lamp, behind the boot\'s end trim, to the left rear lamp.', BODY),
  ...each(['right', 'left'], k => ['rear lamp ' + k, c(`${k === 'right' ? 'Right' : 'Left'} rear lamp`, 'car', 'Four plugs on the back of the lamp.', BODY, undefined, MAN, 'Four plugs', 'which plug is for which bulb')]),
  'boot lamp': c('Boot lamp', 'car', 'From the end of the left run to the lamp in the boot\'s left side trim.', BODY),
  ...each(['right', 'left'], k => ['wheel sensor ' + k, c(`Rear wheel speed sensor plug, ${k}`, 'related', 'On the front of the rear wheel arch, by the rear door, under the edge of the boot trim.', US08(FLOOR_L))]),
  'tailgate join': c('Tailgate harness, plug to the floor harness', 'related', 'Behind the boot trim by the right rear lamp.', GATE),
  'tailgate pillar': c('Tailgate harness, up the pillar', 'related', 'From the plug by the right rear lamp up the pillar to the ribbed rubber sleeve at the roof.', GATE),
  'tailgate run': c('Tailgate harness, in the lid', 'related', 'From the sleeve down beside the glass, across below it, and up the other side to the second heater plug.', GATE),
  'high brake lamp': c('High brake lamp', 'related', 'From the sleeve along the top of the lid to the lamp.', GATE),
  ...each(['right', 'left'], k => ['heater ' + k, c(`Rear screen heater, ${k} plug`, 'related', 'On the edge of the heated glass.', GATE, undefined, k === 'right' ? MAN : undefined)]),
  'rear wiper motor': c('Rear wiper motor', 'related', 'From the run below the glass to the motor.', GATE),
  'number plate lamps': c('Number plate lamps', 'related', 'From the run below the glass, one plug to each lamp.', GATE, undefined, MAN),
  'tailgate latch': c('Tailgate latch', 'related', 'From the run below the glass to the lock motor and its switch.', GATE, undefined, MAN, 'A plug for the switch and one for the motor'),
  ...each(['driver', 'passenger'], (k, i) => ['x-door-' + k, c(i ? 'Front passenger door harness' : 'Driver\'s door harness', 'related', `Through the rubber sleeve between the hinges, then back along the inside of the door behind the trim. Its plug is ${i ? 'under the left end of the dash' : 'by the fuse box under the dash'}.`, US08(i ? 'G05456564' : 'G05456563'))]),
  ...each(['right', 'left'], k => ['door window ' + k, c(`Window motor, ${k} front door`, 'related', 'Behind the trim, above the motor.', INDOOR(k))]),
  ...each(['right', 'left'], k => ['door lock ' + k, c(`Door lock, ${k} front door`, 'related', 'From the harness back to the lock at the rear edge of the door.', INDOOR(k))]),
  ...each(['right', 'left'], k => ['door speaker ' + k, c(`Speaker, ${k} front door`, 'related', 'Behind the speaker.', INDOOR(k))]),
  ...each(['right', 'left'], k => ['door switches ' + k, c(`Window switches, ${k} front door`, 'related', 'Behind the trim, under the switches in the armrest.', INDOOR(k))]),
  ...each(['right', 'left'], k => ['door mirror ' + k, c(`Door mirror, ${k}`, 'related', 'From the foot of the mirror down inside the front of the door, in a ribbed tube.', INDOOR(k))]),
  ...each(['right', 'left'], k => ['door repeater ' + k, c(`Side repeater, ${k} mirror`, 'guess', 'From the foot of the mirror up to the indicator in its outer end.', OURS)]),
  ...each(['right', 'left'], k => ['x-door-rear-' + k, c(`Rear door harness, ${k}`, 'guess', 'From a plug in the centre pillar through the rubber sleeve, down behind the speaker, then up and back behind the trim.', INDOOR(k, true))]),
  ...each(['right', 'left'], k => ['rear door window ' + k, c(`Window motor, ${k} rear door`, 'related', 'Behind the trim, just below the motor.', INDOOR(k, true))]),
  ...each(['right', 'left'], k => ['rear door lock ' + k, c(`Door lock, ${k} rear door`, 'related', 'From the harness back to the lock at the rear edge of the door.', INDOOR(k, true))]),
  ...each(['right', 'left'], k => ['rear door speaker ' + k, c(`Speaker, ${k} rear door`, 'related', 'Behind the speaker.', INDOOR(k, true))]),
  ...each(['right', 'left'], k => ['rear door switches ' + k, c(`Window switch, ${k} rear door`, 'related', 'Behind the trim, under the switch in the armrest.', INDOOR(k, true))]),
  'x-dash': c('Dash harness', 'guess', 'Along the beam behind the dash, from the fuse box to the plug of the left front door. The airbag wiring is here too: leave it to a garage.', 'Honda 2008 US manual, picture G05456556, mirrored; way estimated.'),
  ...each(['right', 'left'], k => ['front door switch ' + k, c(`Door switch, ${k} front door`, 'related', 'Low in the centre pillar. Tells the car that the door is open.', US08(k === 'right' ? FLOOR_R : FLOOR_L), undefined, undefined, '1 way')]),
  ...each(['right', 'left'], k => ['rear door switch ' + k, c(`Door switch, ${k} rear door`, 'related', 'At the front of the rear wheel arch. Tells the car that the door is open.', US08(k === 'right' ? FLOOR_R : FLOOR_L), undefined, undefined, '1 way')]),
  'x-roof': c('Roof harness', 'guess', 'On top of the roof lining, between the two lamps. It most likely comes up the right windscreen pillar from the fuse box.', US08('G05456562')),
  'map lamps': c('Map lamps', 'guess', 'Above the front roof lamp.', ROOF),
  'ceiling lamp': c('Ceiling lamp', 'guess', 'Above the middle roof lamp.', ROOF),
  'fuel pump': c('Fuel pump and gauge', 'guess', 'On top of the tank, under a cover below the centre console. The lead most likely comes from the dash harness, through the console. The fuel tank is there: leave this plug to a garage.', 'Honda workshop manual, plug and its place.', 'C217', MAN),
}
/** Said first in the red line: what is live or can move with the ignition off. Only the two battery cables have no fuse at all (data/circuits.json). */
const FAN = 'The fan can start by itself. Keep your hands clear.', THICK = 'Always live, even with the key out, and no fuse protects it: take the negative battery lead off first.'
const FIRST: Record<string, string> = { 'battery to box': THICK, 'battery to starter': THICK, 'alternator cable': 'Always live, even with the key out: take the negative battery lead off first.', 'radiator fan': FAN, 'condenser fan': FAN }
/** The airbag system's own plugs and leads: the seat's buckle switch is wired to its control unit as well. */
export const CARDS: Record<string, Card> = Object.fromEntries(Object.entries(RUNS).map(([id, x]) => [id, /^(seat|tensioner|crash|console plug)/.test(id) ? { ...x, srs: true } : id in FIRST ? { ...x, first: FIRST[id] } : x]))
/** every card not from a Honda drawing of this car says so, airbag parts too */
export const warning = (c: Card) => [c.first, c.level !== 'car' && 'Do not use this route for electrical work.', c.srs && 'Part of the airbag system. Leave it to a garage: it can fire if it is handled wrongly.'].filter(Boolean).join(' ')

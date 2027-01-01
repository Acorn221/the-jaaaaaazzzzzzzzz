/* What the cards of the wiring view say. Sources: research/docs-wiring.md. No three here.
   `level` is about the way the run takes: car = drawn by Honda for the right-hand drive Jazz of this shape; related = drawn or photographed on a related
   car, or on the older version with a cable throttle; guess = worked out by us. Colours come from the shapes, `tint` says what printed them. */
export type Level = 'car' | 'related' | 'guess'
export interface Card { name: string; level: Level; /** where it runs and what it plugs into */ way: string; /** which part of it is estimated, if not all of it */ est?: string; /** where it comes from, one line; empty for an estimate without a source */ how: string; /** Honda's name for the plug or earth point */ code?: string; /** where the colours were printed; none if they are not known */ tint?: string; ways?: string; /** part of the airbag system */ srs?: true; /** said first in the red line */ first?: string }

const BODY = 'Honda\'s wiring location drawing, right-hand drive Jazz, May 2006.'
const LOOM = 'Honda\'s harness drawing, right-hand drive Jazz with a cable throttle.'
const PHOTO = 'Photos of related cars.'
const GATE = 'Honda\'s tailgate drawing, mirrored.'
const DOOR = 'Honda workshop manual, plugs and clips in the door only.'
const ROOF = 'Honda workshop manual, the places of the lamps only.'
const OURS = '', HOLDER = 'Honda workshop manual and photos of the lamp, plugs only.'
const US = 'Honda\'s drawings of the American car, mirrored.'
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
  C121: c('Knock sensor', 'guess', 'Front of the block, to the low run.', OURS, 'C121'),
  'oil pressure switch': c('Oil pressure switch', 'guess', 'Front of the block, to the low run.', OURS, undefined, MAN),
  C122: c('Alternator, control plug', 'related', 'From the low run across the front of the block.', LOOM, 'C122', MAN),
  'starter solenoid': c('Starter, control wire', 'related', 'From the low run across the front of the block.', LOOM, undefined, MAN),
  'compressor clutch': c('Air conditioning compressor', 'guess', 'Down the chain end of the engine.', OURS, undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  C103: c('Speed sensor', 'related', 'From the top of the gearbox up to the main junction.', LOOM, 'C103', EFI),
  'reversing lamp switch': c('Reversing lamp switch', 'related', 'On the gearbox, up to the main junction.', LOOM, undefined, MAN),
  C102: c('Front oxygen sensor', 'related', 'From the catalyst under the floor, up the bulkhead to the engine harness.', LOOM, 'C102', EFI),
  C218: c('Rear oxygen sensor', 'guess', 'Up through a rubber grommet in the tunnel to a plug inside the centre console.', 'Honda workshop manual, version with a cable throttle.', 'C218', EFI),
  'rear run': c('Engine harness, rear run', 'related', 'From the main junction, in a black channel behind the rear coils.', PHOTO),
  'front run': c('Engine harness, front run', 'related', 'From the main junction along the front coils and injectors.', LOOM),
  'low run': c('Engine harness, low run', 'guess', 'Across the front of the block, for the alternator, starter and sensors.', 'Honda\'s harness drawing, version with a cable throttle.'),
  'cabin run': c('Engine harness to the cabin', 'related', 'From the main junction through a grommet in the bulkhead.', LOOM),
  'cover run': c('Engine harness, gearbox end', 'related', 'Front to back past the gearbox end of the engine cover.', PHOTO),
  G101: c('Earth point G101', 'related', 'Earth of the engine\'s sensors and control unit, bolted to the engine at the gearbox end.', LOOM, 'G101', EFI),
  'control unit': c('Engine control unit', 'guess', 'Four plugs at the far left of the dash, then behind the dash to the bulkhead grommet.', '', undefined, OWNER, 'Four plugs'),
  'battery to box': c('Battery to the under-bonnet fuse box', 'car', 'Positive cable, behind the engine to the driver\'s side.', BODY),
  'battery to starter': c('Battery to the starter', 'car', 'Positive cable, down past the gearbox.', BODY),
  'alternator cable': c('Alternator output cable', 'guess', 'From the alternator to the main fuse in the under-bonnet box.', OURS),
  G1: c('Battery earth G1', 'car', 'Negative cable from the battery to the body beside it.', BODY, 'G1'),
  G2: c('Engine earth G2', 'car', 'Short cable from the right engine mounting to the body.', BODY, 'G2'),
  G3: c('Gearbox earth G3', 'car', 'Short cable from the gearbox to the front of the body.', BODY, 'G3', undefined, undefined, 'gearbox end'),
  G201: c('Earth point G201', 'car', 'Earth of the front harness, at the front on the driver\'s side.', BODY, 'G201', MAN),
  'front run bay': c('Engine bay harness', 'car', 'From the under-bonnet box to the right headlamp and along the front panel to the left one.', BODY),
  'headlamp right': c('Right headlamp bulb', 'car', 'To the back of the right headlamp.', BODY, undefined, MAN),
  'headlamp left': c('Left headlamp bulb', 'car', 'To the back of the left headlamp.', BODY, undefined, MAN),
  ...each(['right', 'left'], k => ['front indicator ' + k, c(`${k === 'right' ? 'Right' : 'Left'} front indicator bulb`, 'guess', 'Behind the lamp at the end nearest the grille, to the front harness.', HOLDER, undefined, undefined, '2 ways')]),
  ...each(['right', 'left'], k => ['sidelight ' + k, c(`${k === 'right' ? 'Right' : 'Left'} sidelight bulb`, 'guess', 'Behind the upper outer part of the lamp, down to the front harness.', HOLDER, undefined, MAN, '2 ways')]),
  'condenser fan': c('Air conditioning fan', 'guess', 'On the fan\'s frame, to the front harness.', OURS, undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'ac pressure switch': c('Air conditioning pressure switch', 'guess', 'On the pipe at the right of the condenser, up to the front harness.', OURS, undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'abs unit': c('ABS unit', 'guess', 'From the front harness beside the right headlamp up to the unit. Leave ABS wiring to a garage.', 'Honda workshop manual, plug and unit.', 'C301', undefined, '25 ways'),
  ...each(['right', 'left'], k => ['front wheel sensor ' + k, c(`Front wheel speed sensor plug, ${k}`, 'guess', 'On the inner wing ahead of the strut tower, to the front harness. Leave ABS wiring to a garage.', 'Photo of a related car.', undefined, 'Honda\'s list for the plug of the ABS unit, May 2006')]),
  'radiator fan': c('Radiator fan', 'guess', 'On the fan\'s frame, to the front harness.', OURS, undefined, 'Honda\'s air conditioning diagram, version with a cable throttle'),
  'sill right': c('Floor harness, right sill', 'car', 'From the fuse box under the dash, down behind the kick panel and along the driver\'s sill under the trim.', BODY),
  'sill left': c('Floor harness, left sill', 'car', 'From the crossing back along the passenger\'s sill under the trim.', BODY),
  'floor crossing': c('Floor harness, crossing', 'car', 'Under the carpet from the driver\'s sill, over the tunnel, to the passenger\'s sill.', BODY, undefined, undefined, undefined, 'distance from the front of the car'),
  'console plug': c('Plug at the centre console', 'car', 'From the crossing up into the console.', BODY),
  G501: c('Earth point G501', 'car', 'On the inside of the passenger\'s sill, just behind the centre pillar.', BODY, 'G501'),
  G502: c('Earth point G502', 'car', 'On the inside of the driver\'s sill, just behind the centre pillar.', BODY, 'G502'),
  ...each(['right', 'left'], k => ['seat airbag ' + k, c(`Side airbag plug, ${k} front seat`, 'related', 'Under the front of the seat.', US)]),
  ...each(['right', 'left'], k => ['seat buckle ' + k, c(`Belt buckle switch plug, ${k} front seat`, 'related', 'Under the front of the seat.', US, undefined, k === 'right' ? MAN : undefined)]),
  ...each(['right', 'left'], k => ['tensioner ' + k, c(`Belt tensioner, ${k}`, 'guess', 'Over the sill to the belt reel in the foot of the centre pillar.', 'Honda\'s wiring drawings, place of the plug only.')]),
  ...each(['right', 'left'], k => ['crash sensor ' + k, c(`Side crash sensor, ${k}`, 'guess', 'Over the sill and up the foot of the centre pillar.', 'Honda workshop manual, place of the sensor only.')]),
  'rear run right': c('Floor harness, over the right wheel arch', 'car', 'From the driver\'s sill over the wheel arch, behind the boot trim, to the right rear lamp.', BODY),
  'rear run left': c('Floor harness, over the left wheel arch', 'car', 'From the passenger\'s sill over the wheel arch, behind the boot trim. It ends at the boot lamp.', BODY),
  'rear panel run': c('Floor harness, across the back', 'car', 'From the right rear lamp, behind the boot\'s end trim, to the left rear lamp.', BODY),
  ...each(['right', 'left'], k => ['rear lamp ' + k, c(`${k === 'right' ? 'Right' : 'Left'} rear lamp`, 'car', 'Four plugs on the back of the lamp.', BODY, undefined, MAN, 'Four plugs', 'which plug is for which bulb')]),
  'boot lamp': c('Boot lamp', 'car', 'From the end of the left run to the lamp in the boot\'s left side trim.', BODY),
  ...each(['right', 'left'], k => ['wheel sensor ' + k, c(`Rear wheel speed sensor plug, ${k}`, 'guess', 'On the floor under the front edge of the boot trim, ahead of the rear spring.', 'Photos of the real sensor lead.')]),
  'tailgate join': c('Tailgate harness, plug to the floor harness', 'related', 'Behind the boot trim by the right rear lamp.', GATE),
  'tailgate pillar': c('Tailgate harness, up the pillar', 'related', 'From the plug by the right rear lamp up the pillar to the ribbed rubber sleeve at the roof.', GATE),
  'tailgate run': c('Tailgate harness, in the lid', 'related', 'From the sleeve down beside the glass, across below it, and up the other side to the second heater plug.', GATE),
  'high brake lamp': c('High brake lamp', 'related', 'From the sleeve along the top of the lid to the lamp.', GATE),
  ...each(['right', 'left'], k => ['heater ' + k, c(`Rear screen heater, ${k} plug`, 'related', 'On the edge of the heated glass.', GATE, undefined, k === 'right' ? MAN : undefined)]),
  'rear wiper motor': c('Rear wiper motor', 'related', 'From the run below the glass to the motor.', GATE),
  'number plate lamps': c('Number plate lamps', 'related', 'From the run below the glass, one plug to each lamp.', GATE, undefined, MAN),
  'tailgate latch': c('Tailgate latch', 'related', 'From the run below the glass to the lock motor and its switch.', GATE, undefined, MAN, 'Number of wires not known'),
  ...each(['driver', 'passenger'], (k, i) => ['x-door-' + k, c(i ? 'Front passenger door harness' : 'Driver\'s door harness', 'guess', 'Through the rubber sleeve between the hinges, then back along the inside of the door behind the trim.', DOOR)]),
  ...each(['right', 'left'], k => ['door window ' + k, c(`Window motor, ${k} front door`, 'guess', 'Behind the trim, above the motor.', DOOR)]),
  ...each(['right', 'left'], k => ['door lock ' + k, c(`Door lock, ${k} front door`, 'guess', 'From the harness back to the lock at the rear edge of the door.', DOOR)]),
  ...each(['right', 'left'], k => ['door speaker ' + k, c(`Speaker, ${k} front door`, 'guess', 'Behind the speaker, on a ribbed lead.', DOOR)]),
  ...each(['right', 'left'], k => ['door switches ' + k, c(`Window switches, ${k} front door`, 'guess', 'Behind the trim, under the switches in the armrest.', DOOR)]),
  ...each(['right', 'left'], k => ['door mirror ' + k, c(`Door mirror, ${k}`, 'guess', 'From the foot of the mirror down inside the front of the door, in a ribbed tube.', 'Honda\'s drawing of the American mirror.')]),
  ...each(['right', 'left'], k => ['door repeater ' + k, c(`Side repeater, ${k} mirror`, 'guess', 'From the foot of the mirror up to the indicator in its outer end.', OURS)]),
  ...each(['right', 'left'], k => ['x-door-rear-' + k, c(`Rear door harness, ${k}`, 'guess', 'Through the rubber sleeve between the hinges, then back along the inside of the door behind the trim.', DOOR)]),
  ...each(['right', 'left'], k => ['rear door window ' + k, c(`Window motor, ${k} rear door`, 'guess', 'Behind the trim, just below the motor.', DOOR)]),
  ...each(['right', 'left'], k => ['rear door lock ' + k, c(`Door lock, ${k} rear door`, 'guess', 'From the harness back to the lock at the rear edge of the door.', DOOR)]),
  ...each(['right', 'left'], k => ['rear door speaker ' + k, c(`Speaker, ${k} rear door`, 'guess', 'Behind the speaker, on a ribbed lead.', DOOR)]),
  ...each(['right', 'left'], k => ['rear door switches ' + k, c(`Window switch, ${k} rear door`, 'guess', 'Behind the trim, under the switch in the armrest.', DOOR)]),
  'x-roof': c('Roof harness', 'guess', 'On top of the roof lining, between the two lamps.', ROOF),
  'map lamps': c('Map lamps', 'guess', 'Above the front roof lamp.', ROOF),
  'ceiling lamp': c('Ceiling lamp', 'guess', 'Above the middle roof lamp.', ROOF),
  'fuel pump': c('Fuel pump and gauge', 'guess', 'On top of the tank, under a cover in the floor below the centre console. The fuel tank is there: leave this plug to a garage.', 'Honda workshop manual, plug and its place.', 'C217', MAN),
}
/** Said first in the red line: what is live or can move with the ignition off. Only the two battery cables have no fuse at all (data/circuits.json). */
const FAN = 'The fan can start by itself. Keep your hands clear.', THICK = 'Always live, even with the key out, and no fuse protects it: take the negative battery lead off first.'
const FIRST: Record<string, string> = { 'battery to box': THICK, 'battery to starter': THICK, 'alternator cable': 'Always live, even with the key out: take the negative battery lead off first.', 'radiator fan': FAN, 'condenser fan': FAN }
/** The airbag system's own plugs and leads: the seat's buckle switch is wired to its control unit as well. */
export const CARDS: Record<string, Card> = Object.fromEntries(Object.entries(RUNS).map(([id, x]) => [id, /^(seat|tensioner|crash)/.test(id) ? { ...x, srs: true } : id in FIRST ? { ...x, first: FIRST[id] } : x]))
/** every card not from a Honda drawing of this car says so, airbag parts too */
export const warning = (c: Card) => [c.first, c.level !== 'car' && 'Do not use this route for electrical work.', c.srs && 'Part of the airbag system. Leave it to a garage: it can fire if it is handled wrongly.'].filter(Boolean).join(' ')

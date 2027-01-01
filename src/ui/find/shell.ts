import type { Place } from './places'
import type { Spot } from './spots'

/* Cards for the body, the cabin's lining and what hangs under the floor: things that are drawn, but that belong to no other part.
   They are found by the names of their meshes. scene/find/clicks.test.ts builds the whole car and names any that lose theirs. */
const spot = (name: string, text: string, level: 'sourced' | 'derived' | 'estimated', note: string, names: string[], place: Place, part?: string): Spot => ({ name, text, evidence: { level, note }, mesh: { names }, place, part })
const DOOR = 'Photos of 2008 cars. Size and position estimated.', UNDER = 'Photos of the underside. Height and shape estimated.'
export const SHELL: Record<string, Spot> = {
  // the body round the engine
  innerWing: spot('Inner wings', 'The painted steel on each side of the engine bay, with the strut towers.', 'estimated', 'Photos. Shape estimated.',
    ['inner-wing', 'wing-grommets'], { area: 'bay', near: 'at the sides of the engine bay', also: 'inner fender apron strut tower inner wing panel', from: [0.3, 1, -0.6] }),
  bulkhead: spot('Bulkhead', 'The steel wall between the engine bay and the cabin, with sound-deadening felt on it.', 'estimated', 'Pipe holes: Honda\'s drawings. Shape estimated.',
    ['bulkhead', 'bulkhead-felt'], { area: 'bay', near: 'behind the engine', also: 'firewall fire wall dash panel sound deadening insulation', from: [1, 0.6, 0] }),
  mountPocket: spot('Engine mount pocket', 'A pocket in the side of the wheel well that makes room for the engine mount.', 'estimated', 'Mount bolt: Honda\'s frame chart. Shape estimated.',
    ['mount-pocket'], { area: 'bay', near: 'beside the engine mount, on the driver\'s side', also: 'engine mount recess wheel well pocket', from: [0.5, 1.6, 0] }),
  bonnetStops: spot('Bonnet stops', 'Rubber buffers that the shut bonnet rests on.', 'estimated', 'Photos. Size and position estimated.',
    ['bonnet-stops'], { area: 'bay', near: 'at the front corners, on the panel over the radiator', also: 'hood bump stop rubber buffer bonnet rattle bonnet rubber', from: [0.7, 1, 0.3], core: [[1.68, 0.7, 0.35, 1.75, 0.75, 0.47]] }),
  frontLabel: spot('Blue label on the front panel', 'A printed label.', 'derived', 'Photo of an engine bay, in which its wording cannot be read.',
    ['front-label'], { area: 'bay', near: 'on the panel over the radiator', also: 'sticker blue label front panel sticker', from: [0.4, 1, 0] }),
  acLabel: spot('Air conditioning label', 'Says which gas the air conditioning holds: HFC134a, also called R134a.', 'derived', 'Photo of an engine bay.',
    ['ac-label'], { area: 'bay', near: 'on the panel over the radiator', also: 'refrigerant sticker r134a hfc134a gas type aircon', from: [0.4, 1, 0] }),
  // lining of the cabin
  carpet: spot('Carpet', 'Covers the floor, the tunnel and the front wheel housings.', 'estimated', 'Photos. Edges and thickness estimated.',
    ['carpet'], { area: 'cabin', near: 'on the floor', also: 'floor carpet floor covering heel plate heel pad', from: [-1, 1, 1] }),
  floorMats: spot('Rear floor mats', 'Loose mats in the rear footwells.', 'estimated', 'Size and shape estimated.',
    ['floor-mats'], { area: 'cabin', near: 'in front of the rear seats', also: 'floor mat car mat mats rubber mat', from: [-0.5, 1.6, 1], open: ['RR'] }),
  seatBelts: spot('Seat belts', 'In the front belts, a small explosive charge pulls the belt tight in a crash. Have a garage replace any belt worn in a crash, and one that is frayed or does not lock.', 'estimated', 'Tensioners at the front: Honda UK brochures, 2005 and 2006. Belts worn in a crash: Honda\'s 2008 US Fit handbook. Rear belts: photos. Run of the front belts and anchors estimated.',
    ['seat-belt'], { area: 'cabin', near: 'on the centre pillars and beside the rear seats', also: 'seat belt seatbelt safety belt webbing strap belt anchor belt tongue', from: [0, 0.3, -1], open: [] }),
  bPillarTrim: spot('Centre pillar trim', 'The light cover on the upper part of the pillar between the doors.', 'estimated', 'Edges: photos. Depth estimated.',
    ['b-pillar-trim'], { area: 'cabin', near: 'between the front and rear doors', also: 'b pillar trim b-pillar trim pillar cover pillar panel door post', from: [0.5, 0, 0] }),
  frontSillTrim: spot('Front sill and lower pillar trim', 'Dark plastic along the sill inside each front door and up the lower half of the centre pillar.', 'estimated', 'Edges: photos. Depth estimated.',
    ['front-sill-trim'], { area: 'cabin', near: 'along the sill inside each front door', also: 'sill trim scuff plate sill cover lower b pillar trim b-pillar', from: [0.4, 1, 1], open: ['FR'] }),
  // under the floor
  rearCrossMember: spot('Rear cross member', 'Steel across the back of the car, under the boot floor.', 'estimated', 'Photos of the underside. Shape estimated.',
    ['rear-cross-member'], { area: 'under', near: 'at the very back', also: 'rear crossmember rear panel steel', from: [-1, -1, 0.2] }),
  towingEye: spot('Rear towing eye', 'A bent steel bar under the back of the car. Your car\'s handbook says how it may be used.', 'derived', 'Lowest point: Honda\'s frame chart. Shape of the bar estimated.',
    ['towing-eye'], { area: 'under', near: 'at the very back, in the middle', also: 'tow eye tow hook towing hook tow loop towing eye recovery eye tie down', reach: 'From behind the car, low down.', from: [-1, -0.45, 0.4] }),
  // where the car is lifted: positions and sources in data/jacking.ts
  jackingPoints: spot('Jacking points', 'Yellow arrows mark them. Four strengthened pieces of the sill\'s lower steel edge: one behind each front wheel, one ahead of each rear wheel. Each hangs slightly lower than the edge beside it and has two small notches. The slot in the car\'s own jack fits over it. Axle stands go at the same four points. Do not lift on the rest of the edge, the floor or plastic trim. Side skirts have a cut-out at each point.', 'derived', 'Honda\'s workshop manual and US handbook. Position: photos of a bare 2008 sill and of the same body from below, to about 2 cm. Depth of the edge and notches estimated.',
    ['jacking-point', 'jacking-mark'], { area: 'under', near: 'behind the front wheels and ahead of the rear wheels', also: 'jack point jacking point jack up axle stand axle stands jack stand lift point lifting point support point sill jack pinch weld car jack', reach: 'For the car\'s own jack and for axle stands. Find the notches on your own car before you lift.', from: [0.15, -1, 0.35] }),
  trolleyPoints: spot('Trolley jack points', 'Yellow rings mark them. Front: the middle of the front subframe, at the flat plate with a round hole. Rear: the towing eye. Use them only to lift, then lower the car on to axle stands at the four jacking points on the sills. Do not lift on the oil pan, gearbox, fuel tank or floor.', 'derived', 'Honda\'s workshop manual, and photos of the same body from below. Exact spot on the front subframe estimated.',
    ['trolley-mark'], { area: 'under', near: 'under the front subframe and at the rear towing eye', also: 'trolley jack floor jack jack point lift point lifting point jack up hydraulic jack', reach: 'For a trolley jack, from the front or the back of the car. Not for axle stands.', from: [0.15, -1, 0.35] }),
  railLinks: spot('Rail brackets', 'Flat steel plates that tie the sill to the side rail.', 'estimated', 'Honda\'s drawing. Size estimated.',
    ['rail-links'], { area: 'under', near: 'ahead of the rear wheels', also: 'rear support bracket link plate brace', from: [0.3, -1, 0.5] }),
  floorBeam: spot('Removable floor beam', 'Bolted across the mouth of the tunnel.', 'derived', UNDER,
    ['floor-beam'], { area: 'under', near: 'behind the fuel tank', also: 'centre cross beam center cross beam tunnel brace', from: [0.3, -1, 0.3] }),
  fillerGuard: spot('Cover over the fuel filler pipe', 'A long tray that shields the pipe between the filler and the tank.', 'derived', UNDER,
    ['filler-guard'], { area: 'under', near: 'in the tunnel, behind the fuel tank', also: 'filler pipe guard tunnel cover shield', from: [-0.3, -1, 0.3] }),
  fillerConduit: spot('Fuel filler pipe channel', 'A slotted plastic channel that carries the filler pipe under the rear axle beam to the passenger\'s side.', 'derived', UNDER,
    ['filler-conduit'], { area: 'under', near: 'ahead of the spare wheel well', also: 'filler neck cover pipe conduit duct', from: [-0.3, -1, -0.3] }),
  // round the doors
  doorHinges: spot('Door hinges', 'Two to each door, bolted to the pillar.', 'derived', DOOR,
    ['door-hinges', 'door-hinge-bolts'], { area: 'doors', near: 'at the front edge of each door', also: 'door hinge hinge bolts door drops door sags', from: [0.2, 0.3, 1], open: ['FR', 'RR'], core: [[0.4, 0.3, 0.5, 1.1, 1.1, 0.9]] }, 'body'),
  checkStrap: spot('Door check straps', 'Hold a door open and stop it from swinging too far.', 'derived', 'Honda\'s parts drawing. Size and position estimated.',
    ['check-strap'], { area: 'doors', near: 'between the hinges', also: 'door check strap door stop door stay door limiter check link check arm', from: [-1, 0, 1], open: ['FR', 'RR'], core: [[0.4, 0.3, 0.4, 1.1, 1.1, 1.1]] }, 'body'),
  doorBoot: spot('Door wiring boots', 'Pleated rubber tubes that carry the wires from the body into each door.', 'derived', DOOR,
    ['door-boot'], { area: 'doors', near: 'between the hinges', also: 'door wiring boot door gaiter door loom rubber door grommet wires', from: [-1, 0, 1], open: ['FR', 'RR'], core: [[0.4, 0.3, 0.4, 1.1, 1.2, 1.1]] }, 'body'),
  striker: spot('Door strikers', 'The steel loops on the pillars that the door locks close round.', 'derived', DOOR,
    ['striker'], { area: 'doors', near: 'on the pillar behind each door', also: 'striker plate door catch latch loop door pin door will not shut', from: [0.5, 0.3, 1], open: ['FR', 'RR'], core: [[-0.6, 0.3, 0.4, 0, 1.2, 0.9]] }, 'body'),
  doorLabels: spot('Labels in the door openings', 'One gives the tyre pressures: read them on your own car, on the driver\'s side. The others warn about the airbags and about children.', 'derived', 'Photos of a 2008 car, in which the small print cannot be read.',
    ['jamb-label'], { area: 'doors', near: 'on the pillars, seen with a door open', also: 'tyre pressure sticker tire pressure label tyre placard door jamb sticker airbag label', from: [0.5, 0.3, 1], open: ['FR', 'RR'] }, 'body'),
  jambPlugs: spot('Rubber buffers and plugs in the door openings', 'The buffer stops the rear door from rattling. The plug closes a hole in the steel.', 'derived', DOOR,
    ['jamb-buffer', 'jamb-plug'], { area: 'doors', near: 'on the pillar behind each rear door', also: 'door buffer bump stop blanking plug door rattle', from: [-1, 0.3, 1], open: ['RR'] }, 'body'),
  pillarCover: spot('Black cover on the centre pillar', 'Covers the edge of the pillar between the door seals.', 'derived', DOOR,
    ['pillar-cover'], { area: 'doors', near: 'between the front and rear doors', also: 'b pillar cover door post cover', from: [0, 0.2, 1], open: ['FR', 'RR'] }, 'body'),
}

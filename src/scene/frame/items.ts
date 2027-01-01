import type { PartInfo } from '../../data/parts'

/** Name cards for the bare steel body. Pure data. */
const PICTURE = 'Honda\'s picture of the bare body'
/** hn2.gif is from Honda's 2001 press material for the Fit; the floor and trim of other markets may differ. */
const MEASURED = 'measured on Honda\'s picture of the bare body.'
const CHART = 'Height in the car estimated.'
const part = (name: string, text: string, level: 'sourced' | 'derived' | 'estimated', note: string): PartInfo => ({ name, text, evidence: { level, note } })
export const FRAME_ITEMS = {
  frRail: part('Front side rails', 'Closed steel boxes that carry the engine and take the first load in a frontal crash. They run back from the bumper, drop under the toe board and go on beneath the floor. Honda\'s picture marks them as high-tensile steel, except the front third, which is ordinary steel made to crush.', 'derived', `Honda's frame repair chart and photos. Estimated: top edge under the front floor, the small hole underneath, height in the car.`),
  frBeam: part('Front bumper beam', 'High-tensile steel beam behind the bumper cover. It spreads a knock across both side rails. Each end is a flat plate held to its rail by two bolts.', 'derived', 'Shape and bolts: photos of a Japanese car with the bumper off. Height, about 125 mm: lab figure for the US car. Back and lower edge: Estimated.'),
  frSupport: part('Radiator frame', 'Two deep pressed sides, a lower crossmember with a shelf that reaches forward, and a centre stay that spreads into a V at its top. They hang from the panel over the radiator and surround the radiator.', 'derived', 'Pieces: Honda\'s parts drawing. Sides and front edge of the crossmember: photos of cars with the bumper off. Floor under the radiator, folds and holes: Estimated.'),
  frPanel: part('Panel over the radiator', 'One wide pressing across the front. It carries the bonnet lock, the bump stops and the clips of the bumper\'s top edge, and runs round both corners and back beside the headlamps, where a lamp bolt sits on each side.', 'derived', 'Photos. Folds, and the slope of the front ledge, estimated.'),
  frLampPanel: part('Headlamp support panels', 'Steel behind and below each headlamp, joined to the strap above it and to the upper rail. The large opening gives room for the bulbs and wiring.', 'estimated', 'Photos. Depth, lower edge and outline of the opening estimated.'),
  frUpperRail: part('Upper rails under the wings', 'A wide sloping panel each side, from the windscreen pillar past the strut tower to the headlamp. The front wing is bolted along its inner edge.', 'estimated', 'Photo and Honda parts drawing. Slope, section and small holes estimated.'),
  frSill: part('Sill, outer reinforcement', 'Outer half of the box under the doors. With the inner half it is the main link between the front and rear of the body. The notches in its lower flange mark the jacking points.', 'derived', `The face, the ledge above it and the row of holes are ${MEASURED} Depth of the ledge, positions of the holes and jacking notches estimated. High-tensile steel.`),
  frPlugs: part('Sill drain plugs', 'Seven round plugs a side close the holes in the sill\'s flat underside. The holes let paint and wax in when the body is made.', 'derived', 'Photos. Size estimated.'),
  frSillIn: part('Sill, inner panel', 'Inner half of the sill box. The floor and its cross members are welded to its flat wall.', 'estimated', 'Photos. Estimated, apart from the height of its flat underside.'),
  frAPost: part('Front door pillar, outer reinforcement', 'Carries both front door hinges and the check strap, and joins the sill, windscreen pillar and front structure.', 'estimated', `${PICTURE}. High-tensile steel. Edges from photos. Depth and hinge flats estimated.`),
  frAPostIn: part('Front door pillar, inner panel', 'Closes the front door pillar into a box, behind the kick panel trim.', 'estimated', 'Estimated.'),
  frAPillar: part('Windscreen pillar, outer reinforcement', 'Runs along the side of the windscreen, with an opening for the small front quarter window.', 'estimated', `${PICTURE}. High-tensile steel. Edges from photos. Depth estimated.`),
  frAPillarIn: part('Windscreen pillar, inner panel', 'Inner half of the windscreen pillar, behind the trim.', 'estimated', 'Section and position estimated.'),
  frRoofRail: part('Roof side rail, outer reinforcement', 'Joins the pillars along the edge of the roof. In Honda\'s picture it is high-tensile steel from the windscreen to just behind the centre pillar, and ordinary steel from there back.', 'estimated', 'Edges from photos. Depth estimated.'),
  frRoofRailIn: part('Roof side rail, inner panel', 'Inner half of the roof side rail, above the headlining.', 'estimated', 'Estimated.'),
  frBPillar: part('Centre pillar, outer reinforcement', 'Holds the front door\'s striker and the rear door\'s hinges, and protects the cabin in a side impact. It spreads out where it meets the sill.', 'derived', `${PICTURE}. High-tensile steel. Width and depth are ${MEASURED} The flats are estimated. Striker position from a photo.`),
  frBPillarIn: part('Centre pillar, inner panel', 'Closes the centre pillar into a box. The front seat belt reel sits in the space behind its trim.', 'estimated', 'Depth and access holes estimated.'),
  frQuarter: part('Rear pillar and quarter, outer reinforcement', 'Steel round the rear quarter window, behind the painted side panel, down to the wheel arch.', 'estimated', `${PICTURE}. Ordinary steel. Edges from photos. Depth estimated.`),
  frQuarterIn: part('Rear pillar and quarter, inner panel', 'Inside wall of the rear quarter, behind the boot side trim. A pillar behind the rear door and a curved band stiffen it, and it joins the wheel housing below.', 'estimated', `${PICTURE}. Depths, ribs and hole sizes estimated.`),
  frHeader: part('Windscreen header', 'Cross member along the top of the windscreen. It joins the two roof side rails.', 'estimated', `${PICTURE}. Ordinary steel with a row of holes. Section estimated.`),
  frBowB: part('Centre roof bow', 'Wide cross member between the centre pillars. It keeps the body\'s width in a side impact.', 'estimated', `${PICTURE}. Ordinary steel. Width and depth estimated.`),
  frBows: part('Rear roof bows', 'Two thin bows that stop the roof panel from drumming.', 'estimated', `${PICTURE}. Position estimated.`),
  frRearHeader: part('Rear roof header', 'Cross member above the tailgate. The tailgate hinges bolt through it.', 'estimated', `${PICTURE}. High-tensile steel. Section estimated.`),
  frGate: part('Tailgate frame', 'Inner frame round the tailgate opening, behind the flange that carries the rubber seal.', 'estimated', 'Edge of the opening from photos. The frame behind it is estimated.'),
  frRear: part('Rear panel', 'Closes the body below the tailgate, from its sill down to the boot floor.', 'estimated', 'Shape, bead and vents estimated.'),
  frWelds: part('Spot welds', 'The panels are joined by rows of spot welds along their flanges.', 'estimated', 'Number and spacing estimated.'),
} satisfies Record<string, PartInfo>

import type { PartInfo } from '../../data/parts'

/** Name cards for the parts in this folder. Pure data. */
const part = (name: string, text: string, level: 'sourced' | 'derived' | 'estimated', note: string): PartInfo => ({ name, text, evidence: { level, note } })
const LIST = 'Honda parts list.'
export const MISSING_ITEMS = {
  wiperMotor: part('Front wiper motor and linkage', 'A motor turns a crank, and two rods swing both wiper arms together. It is all carried on a tube under the black panel below the windscreen.', 'derived', `${LIST} Photo and Honda workshop manual (2002 to 2005). The driver's pivot and the sizes of tube, motor and rods are estimated.`),
  washerBottle: part('Washer bottle and pumps', 'Holds the screen wash for front and rear. It sits behind the front bumper, with a long neck up to the blue cap. One pump feeds the windscreen, the other the rear window.', 'derived', `${LIST} Three photos. Shape of the neck and route of the hoses and leads estimated.`),
  horn: part('Horn', 'A single low-note horn under the right-hand side rail, behind the bumper.', 'derived', `${LIST} Photo and Honda workshop manual (2002 to 2005). Position estimated.`),
  batteryTray: part('Battery clamp and box', 'A pressed plate and two hooked bolts hold the battery down in a plastic box.', 'derived', `${LIST} Photo. Thicknesses and the bolts' lower ends estimated.`),
  bonnetSeal: part('Rear bonnet seal', 'A soft hollow rubber along the panel below the windscreen. The shut bonnet presses on it, which keeps water and engine smells away from the cabin air inlet.', 'derived', `${LIST} Photo and Honda workshop manual (2002 to 2005).`),
  hingeCovers: part('Bonnet hinge covers', 'Two small plates close the ends of the black panel, over the bonnet hinges.', 'derived', `${LIST} Photo. The driver's cover is estimated. Clips not marked.`),
  rearSillTrim: part('Rear door sill trim', 'Dark moulding along the sill inside each rear door. It covers the edge of the carpet and tucks under the door seal.', 'estimated', 'Honda parts drawing and a photo. Sizes estimated. Three clips hold each piece; they are not marked.'),
  bonnetStayClip: part('Bonnet stay bush', 'The rubber bush in the left inner wing that the bonnet stay turns in. It is beside the strut tower.', 'derived', `${LIST} Photos. Shape and size estimated.`),
  toolKit: part('Wheel wrench and tool bag', 'The wrench for the wheel nuts, in a black cloth bag inside the spare wheel.', 'derived', 'Photo and Honda parts drawing. Sizes estimated.'),
  bootFloor: part('Boot floor', 'A carpeted lid over the spare wheel. Click it to lift it, and again to lay it down. It folds along a strip clipped down at the front. The cord underneath hangs in a loop.', 'derived', 'Honda workshop manual (2002 to 2005) and a photo. The rear edge and how far it opens are estimated.'),
  spareWheel: part('Spare wheel', 'A narrow space saver, T115/70 D14, for temporary use only. It lies in a well under the boot floor, held by one screw.', 'derived', 'Photo and Honda\'s repair chart. Depth of the dish, screw, tread and height of the ribs estimated.'),
  subframeWeight: part('Front subframe weight', 'A block of iron on rubber. It swings against the subframe and takes the hum out of it.', 'estimated', `${LIST} Honda parts drawing. Size estimated.`),
  seatFootCovers: part('Seat foot covers', 'Plastic covers over the bolts that hold the front seats to the floor. They come off first when a seat comes out.', 'derived', `${LIST} Honda workshop manual (2002 to 2005) and a photo. Sizes estimated.`),
  beltAdjuster: part('Belt height adjuster', 'Slides the upper end of the front belt up or down. Squeeze the button to move it.', 'estimated', `${LIST} Honda parts drawing. Sizes and exact height estimated.`),
} satisfies Record<string, PartInfo>

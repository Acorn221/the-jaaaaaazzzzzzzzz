import type { PartInfo } from '../../data/parts'

/** Name cards for the floor and the lower rear of the steel body. Pure data. */
const CHART = 'Honda\'s frame repair chart. Estimated: height in the car, section corners, thickness, flanges and welds.'
const part = (name: string, text: string, level: 'sourced' | 'derived' | 'estimated', note: string): PartInfo => ({ name, text, evidence: { level, note } })
export const LOWER_ITEMS = {
  frFloor: part('Floor pan', 'One pressing from the toe board to the rear panel, with the raised part over the fuel tank, the exhaust tunnel, ribs that stiffen the rear footwells, and the spare wheel well. Its edges turn up against the sills.', 'derived', `${CHART} Photos show the ribs, plugs and small holes. Height of the raised part and depth of the ribs estimated.`),
  frTankFront: part('Cross member ahead of the fuel tank', 'Joins the two side rails under the front floor and arches over the exhaust. With the rails and the member behind the tank it makes a frame round the fuel tank.', 'derived', `${CHART} Honda's picture of the floor shows it. Height of the arch and the relief for the exhaust pipe estimated.`),
  frTankRear: part('Cross member behind the fuel tank', 'Runs from sill to sill in line with the centre pillars, so that it takes the load of a side impact.', 'derived', `${CHART} Honda's picture of the floor shows it. Height of the arch over the exhaust estimated.`),
  frHeel: part('Cross members under the rear seat step', 'Close the corner where the rear footwell rises to the seat, one each side of the exhaust.', 'derived', CHART),
  frRailEnd: part('Ends of the front side rails', 'Carry the front rails from the raised floor into the member behind the fuel tank.', 'estimated', 'Shape of the joint estimated.'),
  frGauge: part('Plates behind the front wheels', 'Join each front rail to the floor and sill behind the wheel. Two large bolts go up through each plate; the front one is in a hole that a repair bench also uses to check the body.', 'derived', 'Photos and Honda\'s chart. Section, height and bolt size estimated.'),
  frWheelFront: part('Front wheel housings, at the footwell', 'Curved panels that close the corners of the footwell round the space the front tyres need when steered.', 'derived', 'Set by the space the tyre sweeps. Exact face, radii and clearance estimated.'),
  frSeatMount: part('Front seat mounts', 'Reinforcing plates on the floor that the front seats\' feet bolt to.', 'estimated', 'The plates are estimated. Position of the feet from Honda\'s chart.'),
  frRearRail: part('Rear side rails', 'Run from the sills, inboard round the rear wheels, to the rear panel. They carry the rear axle, the springs and the load in a rear impact.', 'derived', `${CHART} The cup round the spring and the height of the boot floor are estimated.`),
  frSeatBack: part('Cross member under the rear seat back', 'Joins the two rear rails above the axle.', 'derived', CHART),
  frWellMember: part('Cross member under the spare wheel well', 'Supports the well between the rear rails and rises over the silencer on the right.', 'derived', `${CHART} How far it rises over the silencer is estimated.`),
  frWellJoint: part('Spare wheel well, joint', 'Welded flange round the well where it meets the boot floor.', 'estimated', 'The rings are on Honda\'s chart. The flange and its welds are estimated.'),
  frHousing: part('Rear wheel housings', 'Inner half of the rear wheel arches. They tie the rear rails to the sides of the body.', 'estimated', 'Honda\'s chart. Crown, corner radius and beads estimated.'),
  frDamper: part('Rear damper boxes', 'Pressed boxes in the wheel housings that hold the tops of the rear dampers.', 'derived', 'The mounting hole is on Honda\'s chart. The box round it is estimated.'),
} satisfies Record<string, PartInfo>

/**
 * Runs that join the harnesses to each other, and leads that were still missing: from the fuse box in the car to the engine bay, front wiper motor, washer pumps, horn,
 * earth points G202 and G301, the door switches, and the harness behind the dash. Car axes, millimetres; right side positive. Fetched with the floor harness, so only for the wiring view.
 * DRAWING = Honda's wiring location drawings of the right-hand drive car: that the run leaves at the cabin's right front corner, passes outside the strut tower and ends by the bonnet box;
 * its lead to the scuttle; G202 on the upright panel ahead of G201, two eyelets; G301 below the left headlamp, five; a plug for a door switch in each pillar. Their plugs carry no names there.
 * EST = every exact place, size and the way behind the dash, searched for in the room this model has: nothing here passes a panel that is in sight except through the two grommets drawn.
 *       The way under the wing crosses two pressings of the bare frame (frUpperRail, frLampPanel): where their holes are is not known.
 */
import type * as THREE from 'three'
import type { V3 } from '../../geo/mech'
import { cyl } from '../../geo/mech'
import { band, conduit, note, pack, plug, ring, stand, taped, tint, wire } from './kit'
type G = THREE.BufferGeometry
const DARK = '#26282b', PALE = '#d9d8cf', RUBBER = '#151515'

/** From below the fuse box under the dash, up ahead of it and out through the bulkhead's corner. */
const OUT: V3[] = [[808, 648, 560], [808, 606, 560], [826, 588, 585], [872, 598, 625], [886, 660, 660], [910, 730, 690], [970, 760, 700], [1060, 765, 700], [1117, 765, 700]]
/** On under the wing, outside the strut tower, round the front edge of the inner wing to where the front run leaves the bonnet box (TR in bodyShapes.ts). */
const WING: V3[] = [[1117, 765, 700], [1200, 770, 700], [1300, 765, 700], [1380, 745, 690], [1415, 722, 670], [1430, 706, 643], [1434, 700, 618], [1431, 699, 596]]
/** Behind the dash along the top of its cross beam (interior/dash/Moulding.tsx: middle x 780, y 868, 22 thick), ahead of the ducts, down past the engine computer. */
const DASH: V3[] = [[822, 752, 585], [828, 790, 565], [826, 850, 530], [800, 905, 460], [795, 912, 360], [795, 912, 150], [795, 912, 0], [795, 912, -150], [795, 912, -360], [800, 910, -470], [840, 885, -530], [870, 820, -585], [890, 720, -615], [887, 650, -628]]
/** Leads the washer bottle and the horn already bring with them (missing/front.ts): only the way on is drawn here. */
const PUMPS = [1664, 1716], BOTTLE = 7.5

export function buildLinkWires() {
  const s: G[] = [], m: G[] = []
  const end = (at: V3, dir: V3, lock: V3, n: number, body: string, size: number) => { const M = stand(at, dir, lock); for (const g of plug(n, body)) s.push(g.scale(size, size, size).applyMatrix4(M)) }
  const grommet = (at: V3, dir: V3, r: number) => s.push(tint(cyl(r, 16, 'y', [0, 0, 0], r * 0.8, 24), RUBBER).applyMatrix4(stand(at, dir, [0, 1, 0.01])))
  // ---- cabin to engine bay
  s.push(conduit(OUT, 8.5, 8), conduit(WING, 8.5, 8), band(OUT, 0.01, 9.4, 14), band(WING, 0.5, 9.4, 14), band(WING, 0.97, 9.4, 12)); grommet([1117, 765, 700], [1, 0, 0], 19)
  // its last bends, and the horn's below, lie on the front run: with them a lit path has no gap at the box or the branch
  note('x-bulkhead-right', OUT); note('x-wing-right', [...WING, [1430, 700, 594], [1381, 752, 551], [1376, 776, 547]])
  // ---- front wiper motor: its plug and the first 10 cm are drawn with the motor (missing/wiper.ts)
  const wipe: V3[] = [[1162, 955.5, 542], [1168, 945, 553], [1185, 925, 545], [1190, 902, 536], [1175, 884, 585], [1168, 880, 632], [1168, 860, 670], [1180, 800, 695], [1190, 772, 700]]
  s.push(taped(wipe, 3.2)); grommet([1168, 880, 633.5], [0, 0, 1], 9); note('front wiper motor', [[1152, 938, 452], [1153, 941, 477], [1158, 950, 507], ...wipe], [1152, 938, 442])
  // ---- washer pumps and horn, from the ends of their own leads to the front run
  PUMPS.forEach((x, i) => {
    const on: V3[] = [[1609 - i * 6, 584, 505.5 + BOTTLE], [1610 - i * 3, 598, 516], [1613, 610, 517]]; s.push(taped(on, 2.7))
    note('x-washers', [[x, 438, 598 + BOTTLE], [x - 2, 452, 605.5 + BOTTLE], [x - 12 - i * 30, 478, 610 + BOTTLE], [1640, 515, 609 + BOTTLE], [1628, 553, 592 + BOTTLE], [1620, 585, 562 + BOTTLE], [1612 - i * 6, 592, 530 + BOTTLE], ...on], [x, 429, 598 + BOTTLE])
  })
  // ---- G202 on the front of the radiator frame, with the horn's lead on the same branch
  const G202: V3 = [1787, 500, 400], fork: V3[] = [[1668, 615, 458], [1700, 607, 464], [1725, 592, 467], [1750, 585, 466], [1797, 565, 452], [1803, 545, 430]]
  s.push(taped(fork, 3.4)); note('G202', [...fork, [1804, 524, 408], G202], G202)
  for (const [i, a] of [-0.35, 0.3].entries()) { const e = ring([G202[0] + 1.5 * i, G202[1], G202[2]], [1, 0, 0], [0, Math.cos(a), Math.sin(a)], 6, '#1b1c1f', i > 0); m.push(...e.m); s.push(...e.s, wire([e.end, [1801, 530, 408 + i * 5], [1803, 545, 430]], 'BLK', 1.6, 8)) }
  const horn: V3[] = [[1700, 380, 492.5], [1700, 450, 495], [1702, 520, 497], [1714, 560, 489], [1718, 586, 475], [1716, 596, 466]]
  s.push(taped(horn, 2.7)); note('x-horn', [[1684, 324, 461], [1697, 330, 462], [1703, 352, 468], ...horn, fork[1], fork[0]], [1682, 324.5, 461.5], ['BLU/RED'])
  // ---- G301 on the outer side of the left side rail, below the headlamp
  const G301: V3 = [1660, 500, -486], low: V3[] = [[1604, 612, -548], [1610, 588, -560], [1625, 552, -553], [1638, 532, -520]]
  s.push(conduit(low, 5, 7)); note('G301', [...low, [1650, 515, -496], G301], G301)
  for (const [i, a] of [0.5, 1, 1.5, 2, 2.5].entries()) {
    const out: V3 = [Math.cos(a), Math.sin(a), 0], e = ring([G301[0], G301[1], G301[2] - 1.45 * i], [0, 0, -1], out, 5, '#1b1c1f', i === 4)
    m.push(...e.m); s.push(...e.s, wire([e.end, [e.end[0] + out[0] * 6, e.end[1] + out[1] * 8, e.end[2] - 6], [1638, 532, -520]], 'BLK', 1.5, 8))
  }
  // ---- door switches: one plug in each front and rear pillar, single wire
  for (const k of [1, -1] as const) {
    const side = k > 0 ? 'right' : 'left', at = (p: V3[]): V3[] => p.map(([x, y, z]) => [x, y, k * z])
    const front = at([[-180, 304.5, 650], [-205, 318, 652], [-226, 333, 652], [-241, 336.5, 669], [-214, 350, 694], [-204, 400, 700], [-205, 460, 701], [-208, 530, 703], [-208, 566, 704]]), rear = at([[-900, 515, 702], [-912, 545, 675], [-940, 585, 668], [-952, 608, 662]])
    s.push(taped(front, 1.7), taped(rear, 1.7)); end([-208, 575, k * 704], [0, -1, 0], [1, 0, 0], 1, PALE, 0.55); end([-956, 616, k * 660], [0.45, -0.9, 0], [1, 0, 0], 1, PALE, 0.5)
    note('front door switch ' + side, front, [-208, 575, k * 704]); note('rear door switch ' + side, rear, [-956, 616, k * 660])
  }
  // ---- behind the dash. Its ends are known from parts on this car: fuse box on the right, passenger's door on the left; the radio is in the middle
  s.push(conduit(DASH, 7, 8), ...[0.005, 0.2, 0.4, 0.62, 0.8, 0.985].map(t => band(DASH, t, 7.8, 12)))
  end([885, 630, -630], [0, 1, 0], [1, 0, 0], 10, DARK, 0.75); note('x-dash', DASH, [885, 630, -630])
  const radio: V3[] = [[795, 912, 10], [740, 908, 0], [680, 905, 0], [630, 913, 0], [612, 915, 0]]
  s.push(taped(radio, 3.2)); end([592, 915, 0], [1, 0, 0], [0, 1, 0], 10, PALE, 0.75); note('x-dash', radio, [592, 915, 0])
  return { s: pack(s), m: pack(m) }
}

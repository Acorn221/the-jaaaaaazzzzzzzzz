/**
 * Wiring inside a front door (Honda 32751- and 32752-SAA), drawn for the right-hand door and mirrored for the left. Car axes with the door shut, millimetres.
 * DRAWING = Honda workshop manual, front door latch, regulator and speaker pages: the run between the two rear openings with its clips, the lock's lead and plug there, the window motor's plug above the motor, the speaker's 2-pin plug on a ribbed lead.
 * RELATED = Honda's drawing of the American mirror: one lead in ribbed tube with one plug.
 * REAR, right-hand door, mirrored for the left (Honda 32753-SAA). DRAWING: motor with its plug close below it, lock with a short lead and plug (the double locking version; not known for this car), 2-pin speaker plug.
 * RELATED: Honda's outline of the American car's loom: rubber sleeve, then four plugs, one low at the front, two in the middle, one high at the back. So speaker, motor, switch and lock.
 * EST = the way from the rubber sleeve to the first opening, every size, and the exact places. Pin counts and colours are left out: only the speaker's two pins are known.
 */
import * as THREE from 'three'
import { sideZ } from '../../geo/body'
import type { V3 } from '../../geo/mech'
import { cyl } from '../../geo/mech'
import { band, conduit, note, pack, plug, socket, stand, taped, tint, wire } from './kit'
type G = THREE.BufferGeometry
const DARK = '#26282b', PALE = '#d9d8cf'
/** x and y in the car, and how far in from the door's outer skin. Inner steel at 49, lowered glass at 30, plastic sheet at 51. */
const at = ([x, y, d]: V3): V3 => [x, y, sideZ(x / 1000, y / 1000) * 1000 - d]
/** From the rubber sleeve (body/doors/fittings.ts) up inside the door, out through the front opening and back along the inner steel. */
const MAIN: V3[] = [[780, 535, 30], [762, 536, 29.5], [742, 541, 35], [715, 555, 40], [690, 578, 42], [665, 608, 42], [640, 640, 42], [618, 668, 43], [600, 686, 47], [582, 702, 51.5], [562, 717, 54.5], [535, 729, 54.8], [505, 738, 55], [470, 745, 54.6], [430, 749, 53.8], [380, 748, 53.6], [330, 742, 53.8], [280, 733, 54], [240, 724, 54.6], [218, 716, 55.2]]

/** Adds one lead with its plug to `s`. */
const leads = (s: G[]) => (id: string, pts: V3[], p: V3, dir: V3, lock: V3, n: number, size: number, o: { ribbed?: boolean; body?: string; codes?: string[]; r?: number; quiet?: boolean } = {}) => {
  const a = at(p), M = stand(a, dir, lock), y = new THREE.Vector3(...dir).normalize(), tail = new THREE.Vector3(...a).addScaledVector(y, 15 * size), out = tail.clone().addScaledVector(y, 8), run: V3[] = [...pts.map(at), out.toArray() as V3, tail.toArray() as V3]
  for (const g of plug(n, o.body ?? DARK)) s.push(g.scale(size, size, size).applyMatrix4(M))
  if (o.codes) o.codes.forEach((c, i) => { const w = (i - (o.codes!.length - 1) / 2) * 2.2; s.push(wire(run.slice(-3).map(([a, b, d]) => [a + w, b, d]), c, 0.9, 8, 5)) })
  s.push((o.ribbed ? conduit : taped)(o.codes ? run.slice(0, -2) : run, o.r ?? 2)); if (!o.quiet) note(id, [...run, a], a, o.codes)
}

export function buildDoorWires() {
  const s: G[] = []
  const lead = leads(s)
  const main = MAIN.map(at); s.push(taped(main, 3.6)); note('door loom', main)
  for (const t of [0.48, 0.62, 0.78, 0.93]) s.push(band(main, t, 4.3, 7, PALE))
  s.push(band(main, 0.995, 3.9, 5)) // closes the end of the tape
  // the lock's lead meets the run between the two rear openings: one half on each
  lead('door lock', [[218, 716, 55.2]], [184, 711, 55.5], [1, 0.1, 0], [0, 1, 0], 4, 0.5, { quiet: true })
  lead('door lock', [[-149, 586, 37], [-138, 598, 40.2], [-120, 609, 42], [-85, 625, 43], [-45, 640, 43], [-14, 648, 43.5], [6, 652, 45], [24, 654, 49], [42, 660, 54.5], [58, 676, 56.5], [80, 696, 56], [110, 708, 55.5]], [180, 711, 55.5], [-1, -0.05, 0], [0, 1, 0], 4, 0.5, { ribbed: true, r: 2.8, body: PALE })
  // the window motor's own lead and plug
  lead('door window', [[300, 736, 53], [294, 752, 55]], [334, 776, 55.5], [-1, -0.2, 0], [0, 1, 0], 2, 0.5, { quiet: true })
  lead('door window', [[497, 734, 43], [512, 740, 45], [525, 742, 50.5], [523, 756, 55.5], [503, 774, 55], [450, 782, 53.8], [405, 780, 54.5]], [338, 776, 55.5], [1, 0.05, 0], [0, 1, 0], 2, 0.5, { body: PALE, r: 1.8 })
  lead('door speaker', [[600, 686, 47], [592, 662, 45], [585, 630, 42.5], [581, 600, 41]], [580, 533, 41], [0, 1, 0], [-1, 0, 0], 2, 0.5, { ribbed: true, r: 2.4, codes: ['NEUTRAL', 'NEUTRAL'], body: PALE })
  // the mirror's lead comes in at its foot and passes ahead of the glass
  lead('door mirror', [[640, 640, 42], [655, 676, 42.5]], [668, 748, 42], [0, -1, 0], [1, 0, 0], 3, 0.5, { quiet: true })
  lead('door mirror', [[655, 915, 15], [666, 896, 28], [670, 862, 36], [671, 825, 40], [670, 795, 41.5]], [668, 752, 42], [0.05, 1, 0], [1, 0, 0], 3, 0.5, { ribbed: true, r: 2.6 })
  // hangs behind the trim, under the switches
  lead('door switches', [[402, 749, 53], [398, 743, 58], [393, 730, 65]], [390, 716, 84], [0, 0, 1], [0, 1, 0], 4, 0.55)
  return { s: pack(s), m: pack(mirrorWires()) }
}
/** Inside the door mirror, which takes it along: from the lead at its foot, past the front of the glass, to the indicator repeater's holder. That the repeater sits in the mirror: photos of the 2007 SE. Its lead, plug and holder EST. */
function mirrorWires() {
  const s: G[] = [], S = 0.5, p: V3 = [604, 1036, 894], M = stand(p, [0, 0, -1], [0, -1, 0]), way: V3[] = [[655, 915, 742], [645, 936, 757], [633, 957, 774], [627, 972, 800], [630, 988, 835], [627, 1010, 866], [612, 1032, 878]]
  for (const g of [...plug(2, DARK), ...socket(2, DARK).flat(), tint(cyl(13, 14, 'y', [0, -21, 0], 13, 16), DARK)]) s.push(g.scale(S, S, S).applyMatrix4(M))
  s.push(taped(way, 1.8)); for (const k of [-1, 1]) s.push(wire([[612, 1032, 878], [607 + k, 1035, 881.5], [604 + k * 1.2, 1036, 886]], 'NEUTRAL', 0.8, 6, 5))
  note('door repeater', [...way, p], p, ['NEUTRAL', 'NEUTRAL']); return s
}

/** Rear door: in through the sleeve, out through the slim front opening, then back along the inner steel between the two rear openings. */
const REAR: V3[] = [[-262, 600, 30], [-277, 600, 32.5], [-292, 601, 40], [-312, 605, 42], [-340, 617, 42], [-368, 638, 42], [-392, 663, 43], [-408, 685, 47], [-424, 704, 52.5], [-448, 724, 55], [-484, 742, 55], [-530, 756, 54.6], [-600, 768, 54.6], [-680, 776, 54.8], [-760, 778, 55.2], [-815, 777, 55.6], [-846, 776, 55.4]]
export function buildRearDoorWires() {
  const s: G[] = [], lead = leads(s), main = REAR.map(at); s.push(taped(main, 3.4)); note('door loom', main)
  for (const t of [0.44, 0.62, 0.84]) s.push(band(main, t, 4.1, 7, PALE))
  s.push(band(main, 0.995, 3.7, 5))
  lead('door lock', [[-846, 776, 55.4]], [-876, 775, 56], [-1, 0, 0], [0, 1, 0], 4, 0.5, { quiet: true })
  lead('door lock', [[-1012, 872, 34], [-998, 868, 38], [-975, 861, 42.5], [-952, 856, 46], [-930, 848, 46.6], [-912, 838, 50], [-903, 822, 56], [-906, 805, 56], [-908, 788, 56]], [-880, 775, 56], [1, 0, 0], [0, 1, 0], 4, 0.5, { ribbed: true, r: 2.6, body: PALE })
  lead('door window', [[-562, 761, 54.6], [-566, 742, 55.5]], [-536, 727, 55.8], [-1, 0, 0], [0, 1, 0], 2, 0.5, { quiet: true })
  lead('door window', [[-528, 748, 41], [-520, 734, 38], [-506, 716, 37], [-488, 700, 38], [-468, 688, 42.5], [-452, 687, 49.5], [-448, 699, 55], [-470, 720, 55.8]], [-532, 727, 55.8], [1, 0, 0], [0, 1, 0], 2, 0.5, { body: PALE, r: 1.8 })
  lead('door speaker', [[-392, 663, 43], [-402, 640, 42], [-425, 612, 41.5], [-458, 592, 41]], [-486, 545, 41], [0, 1, 0], [1, 0, 0], 2, 0.5, { ribbed: true, r: 2.2, codes: ['NEUTRAL', 'NEUTRAL'], body: PALE })
  lead('door switches', [[-600, 768, 54.6], [-598, 752, 58], [-580, 728, 66]], [-560, 706, 84], [0, 0, 1], [0, 1, 0], 4, 0.55)
  return { s: pack(s) }
}

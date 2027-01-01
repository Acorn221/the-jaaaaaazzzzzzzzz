/**
 * Wiring inside a front door (Honda 32751- and 32752-SAA), drawn for the right-hand door and mirrored for the left. Car axes with the door shut, millimetres.
 * DRAWING = Honda workshop manual, front door latch, regulator and speaker pages: the run between the two rear openings with its clips, the lock's lead and plug there, the window motor's plug above the motor, the speaker's 2-pin plug on a ribbed lead.
 * RELATED = Honda's drawing of the American mirror: one lead in ribbed tube with one plug.
 * EST = the way from the rubber sleeve to the first opening, every size, and the exact places. Pin counts and colours are left out: only the speaker's two pins are known.
 */
import * as THREE from 'three'
import { sideZ } from '../../geo/body'
import type { V3 } from '../../geo/mech'
import { band, conduit, note, pack, plug, stand, taped, wire } from './kit'
type G = THREE.BufferGeometry
const DARK = '#26282b', PALE = '#d9d8cf'
/** x and y in the car, and how far in from the door's outer skin. Inner steel at 49, lowered glass at 30, plastic sheet at 51. */
const at = ([x, y, d]: V3): V3 => [x, y, sideZ(x / 1000, y / 1000) * 1000 - d]
/** From the rubber sleeve (body/doors/fittings.ts) up inside the door, out through the front opening and back along the inner steel. */
const MAIN: V3[] = [[780, 535, 30], [762, 536, 29.5], [742, 541, 35], [715, 555, 40], [690, 578, 42], [665, 608, 42], [640, 640, 42], [618, 668, 43], [600, 686, 47], [582, 702, 51.5], [562, 717, 54.5], [535, 729, 54.8], [505, 738, 55], [470, 745, 54.6], [430, 749, 53.8], [380, 748, 53.6], [330, 742, 53.8], [280, 733, 54], [240, 724, 54.6], [218, 716, 55.2]]

export function buildDoorWires() {
  const s: G[] = []
  const lead = (id: string, pts: V3[], p: V3, dir: V3, lock: V3, n: number, size: number, o: { ribbed?: boolean; body?: string; codes?: string[]; r?: number; quiet?: boolean } = {}) => {
    const a = at(p), M = stand(a, dir, lock), y = new THREE.Vector3(...dir).normalize(), tail = new THREE.Vector3(...a).addScaledVector(y, 15 * size), out = tail.clone().addScaledVector(y, 8), run: V3[] = [...pts.map(at), out.toArray() as V3, tail.toArray() as V3]
    for (const g of plug(n, o.body ?? DARK)) s.push(g.scale(size, size, size).applyMatrix4(M))
    if (o.codes) o.codes.forEach((c, i) => { const w = (i - (o.codes!.length - 1) / 2) * 2.2; s.push(wire(run.slice(-3).map(([a, b, d]) => [a + w, b, d]), c, 0.9, 8, 5)) })
    s.push((o.ribbed ? conduit : taped)(o.codes ? run.slice(0, -2) : run, o.r ?? 2)); if (!o.quiet) note(id, [...run, a], a, o.codes)
  }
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
  return { s: pack(s) }
}

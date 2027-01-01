/**
 * Front side rails, from the bumper beam back under the front floor, one closed box each side with weld flanges along the floor.
 * CHART (LEAD90 and LEAD91): underside 166 and top 289 above the base line ahead of the axle (printed). Everything else is scaled off the drawings at
 * 3.0 mm (plan) and 2.5 mm (side) per pixel, reading both sides of the car. Error in plan: 4 mm from 240 to 690 mm behind the axle line, 8 mm from 90 to 240,
 * 10 mm from 700 to 900, where the two sides differ. Underside: 4 mm. The box slants inboard under the toe board, as Honda's floor picture shows too.
 * Underside from 262 to 336 behind the axle line: read again off LEAD91, +4 at 292 and about -4 at 312. The level plate at -64 only starts at about 318 there. From 312 to 336 its lines are crowded, and the shape is a READING of them. PHOTO (NHTSA test 5664, photo 26): the inner flange starts just behind the lower arm's rear bush, about 334.
 * DERIVED: the flanges lie at the underside, because points g and j, beside the box, are printed at that height.
 * EST: corner radius, beads, where the outer flange starts, the height of the top edge under the raised floor, and from 236 to 376 mm behind the axle line, where the drawn edge (up to 50 mm higher) would come through the toe board, whose slope is from Honda's pedal drawings; and the front end, which the drawing puts 72 mm further forward, inside this car's bumper.
 */
import { cut, join, mirror, type Mesh } from '../../geo/body'
import { BASE, CHART, type ChartId } from './layout'
import { box, chartHoles, finish, hole, line } from './mesh'
import { BufferAttribute, type BufferGeometry } from 'three'

const back = (x: number) => (1.225 - x) * 1000, up = (mm: number) => BASE + mm / 1000
const LOW = line([[-75, 166], [0, 155], [50, 145], [110, 125], [140, 105], [160, 93], [180, 78], [200, 64], [240, 40], [262, 21], [292, 4], [312, -4], [318, -8], [326, -20], [336, -65], [728, -63], [870, -44], [930, -44], [1220, -52], [1300, -52]])
const TOP = line([[-30, 289], [26, 270], [236, 118], [322, 5], [396, -4], [812, -4], [885, 25], [1230, 25], [1240, 0], [1262, -28], [1300, -29]])
const IN = line([[0, 427], [30, 420], [60, 411], [120, 390], [150, 376], [180, 366], [210, 358], [240, 354], [690, 354], [720, 366], [750, 380], [840, 425], [900, 450], [930, 455.5], [1300, 455.5]])
const OUT = line([[0, 485], [30, 485], [60, 481], [120, 474], [150, 465], [180, 458], [200, 454], [270, 454], [330, 457], [690, 457], [720, 461], [780, 476], [840, 487], [930, 496], [1300, 496]])
/** Width of the weld flanges beside the box, towards the centre line and outwards. */
const FIN = line([[334, 0], [344, 28], [690, 28], [750, 24], [850, 0]]), FOUT = line([[300, 0], [330, 37], [735, 36], [850, 8], [880, 0]])
/** The last 90 mm of the underside stands 12 mm higher, JUDGED: the chart's height would show below the edge of the bumper's lower opening. */
const TIP = [1.755, 1.765] as const, tip = (x: number) => 0.012 * Math.min(1, Math.max(0, (x - TIP[0]) / (TIP[1] - TIP[0])))
export const RAIL = {
  /** Front end. CHART: 632 ahead of the axle on the drawing; SOLVED on photos with the bumper off: the beam's bolts agree to 13 mm. Set 7 mm short of the drawing, so that beam and bolts clear the bumper's skin. */
  front: 1.85, rear: -0.06,
  /** Underside, top, inner and outer face of the rail at x, car axes, right side. */
  low: (x: number) => up(LOW(back(x))) + tip(x), top: (x: number) => up(TOP(back(x))), inner: (x: number) => IN(back(x)) / 1000, outer: (x: number) => OUT(back(x)) / 1000,
}
/** Chart holes in the rails; the top ones are cut in the upper face only. Point j only cuts the outer flange's edge; the rest of its ring is in floor.ts. */
const HOLES: ChartId[] = ['a', 'g', 'j', 'k', 'l'], ABOVE: ChartId[] = ['c4']
/** Front gearbox mount bolts, left rail, from below. CHART: points c5 and c6 fore and aft. EST: 14 mm inboard of the rail's middle, where the mount clears the wheel well; 13 mm holes. */
const FRONT_MOUNT = [1.445, 1.365]
/** Hole in the underside of each rail near its front end. FITTING SHEET (Roadmaster 521558-1, 2007 to 2008 US Fit): an existing hole, 2 3/4 in behind the rail's end. Measured from this rail's end. EST: 13 mm, on the rail's middle line. */
export const TOW_HOLE = { behind: 0.07, d: 13, z: 0.4565 }
const BENDS = [-75, -30, 0, 26, 30, 60, 110, 120, 140, 150, 160, 180, 200, 210, 236, 240, 262, 292, 312, 318, 322, 326, 336, 376, 396, 570, 582, 690, 720, 728, 750, 780, 840, 870, 900, 930, 1196, 1230, 1262]
/** One rail, s = 1 for the right side. */
export function rail(s: 1 | -1): Mesh {
  const xs = new Set<number>(); for (let k = 0; k <= 40; k++) xs.add(RAIL.front + ((RAIL.rear - RAIL.front) * k) / 40)
  for (const x of TIP) xs.add(x)
  for (const mm of BENDS) xs.add(1.225 - mm / 1000) // the bends themselves
  for (const x of [CHART.a.x, CHART.c4.x, RAIL.front - TOW_HOLE.behind, ...FRONT_MOUNT]) for (const d of [-0.024, -0.012, 0, 0.012, 0.024]) xs.add(x + d) // finer round the holes
  const m = box('x', [...xs].map(x => ({ at: x, lo: RAIL.low(x), hi: Math.max(RAIL.top(x), RAIL.low(x) + 0.02), a: RAIL.inner(x), b: RAIL.outer(x) })), x => x > 0.88)
  // a plain folded strip, 1.6 mm thick
  const fin = (w: (mm: number) => number, from: number, to: number, out: boolean): Mesh => {
    const at = [...new Set([from, to, 235, 255, 300, 330, 338, 344, 350, 356, 362, 735, ...BENDS, ...Array.from({ length: 14 }, (_, k) => 240 + k * 46)])].filter(mm => mm >= from && mm <= to).sort((p, q) => p - q), f: Mesh = { p: [], n: [], i: [] }
    for (const mm of at) { const x = 1.225 - mm / 1000, lo = RAIL.low(x), wide = w(mm) / 1000, a = out ? RAIL.outer(x) - 0.006 : RAIL.inner(x) - wide, b = out ? RAIL.outer(x) + wide : RAIL.inner(x) + 0.006; for (const [z, y] of [[b, lo], [b, lo + 0.0016], [a, lo + 0.0016], [a, lo]]) { f.p.push(x, y, z); f.n.push(0, 1, 0) } }
    for (let k = 0; k < at.length - 1; k++) for (let j = 0; j < 4; j++) { const a = k * 4 + j, b = k * 4 + ((j + 1) % 4), c = a + 4, d = b + 4; f.i.push(a, b, c, b, d, c) }
    return f
  }
  const all = join(m, join(fin(FIN, 335, 849, false), fin(FOUT, 301, 879, true)))
  let q = chartHoles(s > 0 ? all : mirror(all), [...HOLES, ...ABOVE], s)
  { const x = RAIL.front - TOW_HOLE.behind; q = hole(q, [x, RAIL.low(x), TOW_HOLE.z * s], TOW_HOLE.d / 2) }
  if (s < 0) for (const x of FRONT_MOUNT) q = hole(q, [x, RAIL.low(x), -0.443], 6.5)
  return q
}
/** Both rails, ready to draw, from `front` back to `rear`. Closed box sections, open at both ends, with every chart hole. */
export function frontRails(rear: number = RAIL.rear, front: number = RAIL.front): BufferGeometry {
  let m = join(rail(1), rail(-1)); if (rear > RAIL.rear) m = cut(m, x => rear - x).inside; if (front < RAIL.front) m = cut(m, x => x - front).inside
  const g = finish(m), p = g.attributes.position, uv = new Float32Array(p.count * 2)
  for (let k = 0; k < p.count; k++) { uv[k * 2] = p.getX(k); uv[k * 2 + 1] = p.getY(k) + p.getZ(k) }
  g.setAttribute('uv', new BufferAttribute(uv, 2)); return g
}

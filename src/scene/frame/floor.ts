/**
 * Lower body: floor sheet with Honda's locating holes, the members on the front and rear sides of the tank opening, the member under the
 * rear seat's step, and the seat mounts. The tank opening's two sides are the front rails (rail.ts).
 * CHART (LEAD90 and LEAD91): holes i, m, n, o, p, t, w as printed; outlines scaled off both views (3 mm per pixel along and across, 2.5 mm in height).
 * CHART hole j (0.525, 0.505): the underside photos show it in the floor sheet, closed by a plug, 8 to 24 mm below the base line; the chart prints 63. The photos are followed.
 * PICTURE (Honda's floor from below) and PHOTO (underside of a 2007 US car): members on four sides of the opening, the front one arched over the catalyst, the rear one in line with the B pillars.
 * EST: corner radii, flanges, welds, sheet gaps, seat mounts, drain holes, and the height of the arches over the exhaust.
 */
import { cut, join, refine, type Mesh } from '../../geo/body'
import { EDGE, floorAt, floorGeo, floorTop, PRESS } from '../chassis/geo'
import { PUMP_HOLE } from '../chassis/pumpCover'
import { BAY } from '../bay/layout'
import { ease, fold, mix, punch, stops, type Strip } from './fold'
import { BASE, CHART, chartAt, SILL, type ChartId, type V3 } from './layout'
import { RAIL } from './rail'
import { chartHoles, crease, hole, weldRow, type Weld } from './mesh'

const FLANGE = 0.014, GAP = 0.0012, STEP = 0.045
const up = (mm: number) => BASE + mm / 1000
/** Where a member's flange lies: under the floor sheet, straight across its narrow ribs. */
export const under = (x: number, z: number) => Math.min(...[-0.02, -0.01, 0, 0.01, 0.02].map(d => floorTop(x, z + d))) - GAP
/** Section corners, front to rear (x), inside the flanges. CHART, plan. */
export const FLOOR = {
  front: { a: 0.7, b: 0.59, low: up(CHART.i.h), arch: up(27), end: RAIL.inner(0.64) - GAP, open: [-0.09, 0.09] },
  rear: { a: -0.106, b: -0.25, low: up(CHART.m.h), arch: up(50), end: SILL.inner - GAP, open: [-0.16, 0.16] },
  heel: { a: -0.616, b: -0.697, low: up(CHART.o.h), in: 0.132, out: { right: 0.488, left: 0.545 } },
}
const F = FLOOR
/** 1 over the exhaust, 0 beside it. `open` is the clear width; the front one spans the catalyst's shield, 117 mm wide (PHOTO). */
const SLOPE = 0.042, arched = (z: number, [a, b]: number[]) => ease(a - SLOPE, a, z) * (1 - ease(b, b + SLOPE, z))
const both = (end: number, [a, b]: number[], more: number[] = []) => stops(-end, end, STEP / 2, [...[0, 0.5, 1].flatMap(k => [a - SLOPE * k, b + SLOPE * k]), ...[0.062, 0.081, 0.1, ...more].flatMap(v => [v, -v])])
/** Several holes, both sides. */
const holes = (m: Mesh, ids: ChartId[]) => ([1, -1] as const).reduce((q, s) => punch(q, ids, s), m)

/** Member ahead of the tank, from rail to rail, arched over the catalyst. */
export function tankFront(): Mesh {
  const { a, b, low, arch, end, open } = F.front
  const m = fold('z', both(end, open).map((z): Strip => {
    const lo = mix(low, arch, arched(z, open)); return { at: z, pts: [[a + FLANGE, under(a + FLANGE, z)], [a + 0.004, under(a + 0.004, z)], [a - 0.004, lo], [b + 0.004, lo], [b, under(b, z)], [b - FLANGE, under(b - FLANGE, z)]] }
  }))
  return holes(m, ['i'])
}
/** Member behind the tank, sill to sill, in line with the B pillars. Its right end rises over the exhaust (PHOTO). */
export function tankRear(): Mesh {
  const { a, b, low, arch, end, open } = F.rear
  const m = fold('z', both(end, open, [0.35, 0.387, 0.49, 0.51, 0.53, 0.55, 0.58, 0.62]).map((z): Strip => {
    const e = z > 0 ? ease(0.492, 0.548, z) : ease(0.585, end, -z), lip = (x: number) => { const roof = Math.min(under(x, z), under(-0.2, z) + (x > -0.2 ? 0.05 : 0)); return Math.min(mix(mix(low, arch, arched(z, open)), roof - 0.008, e), roof - 0.004) } // ends rise to the sill's wall
    return { at: z, pts: [[a + FLANGE + 0.004, under(a + FLANGE + 0.004, z)], [a + 0.004, under(a + 0.004, z)], [a - 0.007, lip(a - 0.007)], [b + 0.007, lip(b + 0.007)], [b - 0.004, under(b, z)], [b - FLANGE - 0.004, under(b - FLANGE, z)]] }
  }))
  return holes(m, ['m'])
}
/** Shallow hat under the rear footwell, one piece each side of the tunnel. PHOTO: it ends short of the exhaust on the right. */
export function heelMember(s: 1 | -1): Mesh {
  const { a, b, low, out } = F.heel, n = F.heel.in
  const m = fold('z', stops(n, s > 0 ? out.right : out.left, STEP / 1.5, [0.18, 0.21, 0.455, 0.48]).map((z): Strip => ({
    at: z * s, pts: [[a + FLANGE + 0.003, under(a + FLANGE, z * s)], [a + 0.003, under(a, z * s)], [a - 0.003, low], [b + 0.003, low], [b - 0.003, under(b, z * s)], [b - FLANGE - 0.003, under(b - FLANGE, z * s)]],
  })), 0.005)
  return punch(m, ['o', 'p'], s)
}
/** Short end of the front rail, from under the raised floor to the member behind the tank. */
export function railEnd(s: 1 | -1): Mesh {
  return fold('x', stops(-0.045, F.rear.a - 0.005, 0.02).map(x => ({ at: x, pts: [[0.4555 - FLANGE, under(x, 0.44)], [0.4555, under(x, 0.45)], [0.457, up(-53)], [0.4935, up(-53)], [0.495, under(x, 0.5)], [0.495 + FLANGE, under(x, 0.51)]].map(([z, y]) => [z * s, Math.min(y, floorAt(-0.05) + 0.03)] as [number, number]) })), 0.005)
}
/** Plate welded under the floor below each front seat's outer foot. PHOTO: x 0.32 to 0.44 at z -0.56 on the left. EST: that it belongs to the seat, its exact outline, and the right one. */
export const SEAT_PADS = [{ x: [0.443, 0.324], z: [0.53, 0.59] }]
export function seatMounts(s: 1 | -1): Mesh {
  return SEAT_PADS.map(({ x: [a, b], z: [n, o] }) => fold('x', stops(a, b, 0.012).map((x): Strip => { const w = Math.min(1, 0.45 + (a - x) / 0.05), c = (n + o) / 2, h = ((o - n) / 2) * w, y = (z: number) => under(x, z * s) - GAP; return { at: x, pts: [[c - h, y(c - h) + 0.0008], [c - h + 0.004, y(c) - 0.002], [c + h - 0.004, y(c) - 0.002], [c + h, y(c + h) + 0.0008]].map(([z, q]) => [z * s, q] as [number, number]) } }), 0.002)).reduce(join)
}

/** Work on the part of a big sheet round one point only. */
function nearby(m: Mesh, [x, , z]: V3, f: (p: Mesh) => Mesh): Mesh {
  const near: number[] = [], far: number[] = [], close = (v: number) => Math.hypot(m.p[v * 3] - x, m.p[v * 3 + 2] - z) < 0.05
  for (let k = 0; k < m.i.length; k += 3) (close(m.i[k]) || close(m.i[k + 1]) || close(m.i[k + 2]) ? near : far).push(m.i[k], m.i[k + 1], m.i[k + 2])
  const part = f(cut({ p: m.p, n: m.n, i: near }, () => -1).inside), o = m.p.length / 3
  for (const v of part.p) m.p.push(v); for (const v of part.n) m.n.push(v); for (const v of part.i) far.push(v + o)
  return { p: m.p, n: m.n, i: far }
}
/** Work on one region of a big sheet; the triangles that touch it are taken out and put back. */
function outline(m: Mesh, inside: (x: number, z: number) => boolean, f: (p: Mesh) => Mesh): Mesh {
  const near: number[] = [], far: number[] = [], hit = (v: number) => inside(m.p[v * 3], m.p[v * 3 + 2])
  for (let k = 0; k < m.i.length; k += 3) (hit(m.i[k]) || hit(m.i[k + 1]) || hit(m.i[k + 2]) ? near : far).push(m.i[k], m.i[k + 1], m.i[k + 2])
  const part = f(cut({ p: m.p, n: m.n, i: near }, () => -1).inside), o = m.p.length / 3
  for (const v of part.p) m.p.push(v); for (const v of part.n) m.n.push(v); for (const v of part.i) far.push(v + o)
  return { p: m.p, n: m.n, i: far }
}
let sheet: Mesh | undefined
/** The floor pan with every hole Honda prints for it (n, t, w) and plugs' drain holes (EST). The same pressing as chassis/geo. */
export function floorSheet(): Mesh {
  if (sheet) return sheet
  // coarse where the sheet is flat, divided only where that leaves the pressing's shape
  const g = floorGeo(0, true, undefined, 2), m: Mesh = { p: [...g.attributes.position.array], n: [...g.attributes.normal.array], i: [...g.index!.array] }
  const top = (x: number, z: number) => x < 1.09 && x > -1.71 && Math.abs(z) < (x > -0.86 ? 0.645 : 0.52)
  const settle = (q: Mesh) => { for (let k = 0; k < q.p.length; k += 3) if (top(q.p[k], q.p[k + 2]) && Math.abs(q.p[k + 1] - floorTop(q.p[k], q.p[k + 2])) < 0.05) q.p[k + 1] = floorTop(q.p[k], q.p[k + 2]) }
  // edges laid exactly on the outline of every rib, dish and disc, so that few triangles give clean lines
  const R = PRESS.ribs, rib = (x: number, z: number) => Math.min(...R.at.map(([c, a, b]) => Math.hypot(Math.max(0, x - a, b + R.w - x), z - c)))
  const end = (x: number, z: number) => R.at.some(([c, , b]) => Math.abs(z - c) < R.w + 0.006 && x < b + R.w + 0.002 && x > b - 0.008)
  let q = outline(m, (x, z) => x < -0.21 && x > -0.68 && Math.abs(z) < 0.6, p => {
    p = refine(p, (x, _, z) => end(x, z), 2)
    for (const [c] of R.at) p = crease(p, (_, __, z) => z, [c - R.w, c - R.w + R.edge, c + R.w - R.edge, c + R.w])
    return crease(p, (x, _, z) => (end(x, z) ? rib(x, z) : 1), [R.w - R.edge, R.w])
  })
  for (const [cx, cz, ...rs] of [...PRESS.dishes.map(([x, z, r]) => [x, z, r, r + 0.01, r + 0.02]), ...PRESS.discs.map(([x, z, r]) => [x, z, r * 0.62, r * 0.72, r - 0.008, r])]) {
    const d = (x: number, z: number) => Math.hypot(x - cx, z - cz), far = rs[rs.length - 1] + 0.006
    q = outline(q, (x, z) => d(x, z) < far, p => crease(refine(p, (x, _, z) => Math.abs(d(x, z) - (rs[0] + far) / 2) < (far - rs[0]) / 2 + 0.006, 1), (x, _, z) => d(x, z), rs))
  }
  settle(q)
  // then every edge whose middle lies off the pressing by more than this is divided
  for (const off of [0.0006, 0.0006, 0.0008]) { q = refine(q, (x, y, z) => { if (!top(x, z)) return false; const d = Math.abs(y - floorTop(x, z)); return d > off && d < 0.05 }, 1); settle(q) }
  for (const id of ['n', 't', 'w'] as ChartId[]) for (const s of [1, -1] as const) q = nearby(q, chartAt(id, s), p => chartHoles(p, [id], s))
  for (const s of [1, -1]) { const { x, z, d } = CHART.j; q = nearby(q, [x, 0, z * s], p => hole(p, [x, floorTop(x, z * s), z * s], d / 2)) }
  for (const [x, z, r] of DRAINS) q = nearby(q, [x, 0, z], p => hole(p, [x, floorTop(x, z), z], r))
  for (const [x, z, r] of CABLES) q = nearby(q, [x, 0, z], p => bore(p, [x, floorTop(x, z), z], normal(x, z), r))
  { const [x, z, r] = PUMP_HOLE; q = outline(q, (a, b) => Math.hypot(a - x, b - z) < 0.1, p => bore(p, [x, floorTop(x, z), z], normal(x, z), r)) }
  // ends at the back wall of the bulkhead's pocket over the exhaust manifold: inside the pocket nothing holds it (bay/panels.ts)
  { const { bulkhead: X, recess: r } = BAY, x0 = X - r.d + 0.003; q = cut(q, (x, _, z) => Math.max(x0 - x, r.z0 - z, z - r.z1)).outside }
  return (sheet = cut(q, () => -1).inside) // drops the points left over
}
/** Open holes, x, z, radius in mm. PHOTO: one near the middle of the spare wheel well, small ones at the back of the rear footwells, two left and one right. */
const DRAINS: V3[] = [[-1.255, -0.1, 11], [-0.7, -0.385, 3.5], [-0.7, -0.243, 3.5], [-0.703, 0.295, 3.5]]

/** Holes that carry a cable or lead through the tunnel, each with a rubber grommet: both handbrake cables, and the rear oxygen sensor's lead (wiring/loomShapes O2_HOLE). EST: every place and size. */
export const CABLES: V3[] = [[-0.19, 0.05, 9], [-0.19, -0.05, 9], [0.557, 0.068, 10]]
export const normal = (x: number, z: number): V3 => { const e = 0.002; return [(floorTop(x - e, z) - floorTop(x + e, z)) / (2 * e), 1, (floorTop(x, z - e) - floorTop(x, z + e)) / (2 * e)] }

/** Round hole square to a sloping sheet; `n` is the sheet's normal, r in mm. */
function bore(m: Mesh, at: V3, n: V3, mm: number): Mesh {
  const r = mm / 1000, l = Math.hypot(...n), [a, b, c] = n.map(v => v / l)
  const d = (x: number, y: number, z: number) => { const p = x - at[0], q = y - at[1], s = z - at[2], h = p * a + q * b + s * c; return [Math.sqrt(Math.max(0, p * p + q * q + s * s - h * h)), Math.abs(h)] }, f = (x: number, y: number, z: number) => { const [e, h] = d(x, y, z); return Math.max(e - r, h - 0.012) }
  for (const [w, k] of [[0.011, 1], [0.005, 2]]) m = refine(m, (x, y, z) => { const [e, h] = d(x, y, z); return Math.abs(e - r) < w && h < 0.014 }, k)
  return cut(m, f).outside
}

/** Spot welds of everything above, right and left. */
export function floorWelds(): Weld[] {
  const out: Weld[] = [], d: V3 = [0, -1, 0], put = (x0: number, z0: number, x1: number, z1: number, dy = -GAP * 2, n = d) => { for (const s of [1, -1]) out.push(...weldRow([x0, 0, z0 * s], [x1, 0, z1 * s], n).map(w => ({ at: [w.at[0], dy > 0 ? floorTop(w.at[0], w.at[2]) + dy : under(w.at[0], w.at[2]) - GAP, w.at[2]] as V3, n }))) }
  const h = FLANGE / 2
  put(F.front.a + h + 0.004, 0.13, F.front.a + h + 0.004, 0.33); put(F.front.b - h, 0.13, F.front.b - h, 0.33)
  put(F.rear.a + h + 0.004, 0.17, F.rear.a + h + 0.004, 0.44); put(F.rear.b - h - 0.004, 0.17, F.rear.b - h - 0.004, 0.64)
  put(F.heel.a + h + 0.003, 0.16, F.heel.a + h + 0.003, 0.47); put(F.heel.b - h - 0.003, 0.16, F.heel.b - h - 0.003, 0.47)
  for (const s of [1, -1]) for (const [a, b] of [[0.815, 0.4], [-0.14, -0.28]]) out.push(...weldRow([a, EDGE - 0.007, 0.6526 * s], [b, EDGE - 0.007, 0.6526 * s], [0, 0, -s]))
  for (const { x: [a, b], z: [n, o] } of SEAT_PADS) put(a - 0.04, (n + o) / 2, b + 0.01, (n + o) / 2, -GAP * 3)
  return out
}

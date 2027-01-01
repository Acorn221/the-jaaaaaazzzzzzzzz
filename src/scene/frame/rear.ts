/**
 * Rear body below the windows: side rails, the cross members under the seat back and under the spare wheel, wheel housings with the damper boxes, the well's joint.
 * CHART (LEAD90 and LEAD91): holes q, s, u, v, v1 as printed; rail and member outlines scaled off both views (3 mm per pixel in plan, 2.5 mm in height).
 * The housing's inner half has the chart's height (top about 490 above the base line); its outer edge follows this car's traced wheel arch.
 * EST: corner radii, flanges, welds, beads, the damper box's walls, and how the rail's top follows the floor where the chart's line lies above it.
 */
import { ARCHES, cut, join, panelZ, refine, type Mesh } from '../../geo/body'
import { floorTop, PRESS } from '../chassis/geo'
import { ease, fold, mix, punch, stops, type P2, type Strip } from './fold'
import { under } from './floor'
import { BASE, CHART, SILL, type V3 } from './layout'
import { chartHoles, line, weldRow, type Weld } from './mesh'

const FLANGE = 0.014, GAP = 0.0012, PI = Math.PI
const up = (mm: number) => BASE + mm / 1000
/** Rear side rail. Underside above the base line in mm, inner and outer face in metres, by x (written nose to tail). */
const by = (p: [number, number][]) => { const f = line(p.map(([x, v]): [number, number] => [-x, v])); return (x: number) => f(-x) }
const LOW = by([[-0.518, 29], [-0.6, 36], [-0.68, 54], [-0.74, 62], [-0.815, 70], [-0.85, 110], [-0.911, 123], [-1.02, 123], [-1.045, 98], [-1.335, 94], [-1.483, 68], [-1.72, 62]])
const IN = by([[-0.518, 0.578], [-0.6, 0.572], [-0.745, 0.56], [-0.8, 0.546], [-0.87, 0.515], [-0.95, 0.486], [-1.02, 0.468], [-1.05, 0.446], [-1.15, 0.446], [-1.18, 0.47], [-1.72, 0.47]])
const OUT = by([[-0.518, 0.6525], [-0.745, 0.6525], [-0.8, 0.617], [-0.845, 0.6], [-0.95, 0.566], [-1.03, 0.545], [-1.72, 0.541]])
export const RAIL_REAR = { front: -0.745, // it starts at the footwell's rear corner: PHOTO shows no rail beside the flat floor
   rear: -1.72, low: (x: number) => up(LOW(x)), inner: IN, outer: OUT }
const R = RAIL_REAR
/** Height of the sheet that closes the rail: the floor, or the wheel housing's foot outboard of it. */
const lid = (x: number, z: number) => under(x, Math.min(Math.abs(z), x > -0.86 ? SILL.inner - 0.002 : 0.529))
export function rearRail(s: 1 | -1): Mesh {
  const xs = stops(R.front, R.rear, 0.03, [-0.76, -0.8, -0.815, -0.84, -0.85, -0.859, -0.861, -0.87, -0.911, -0.95, -0.985, -1.02, -1.03, -1.045, -1.05, -1.092, -1.112, -1.15, -1.18, -1.335, -1.483])
  const m = fold('x', xs.map((x): Strip => {
    const a = IN(x), b = OUT(x), lo = R.low(x), t = (z: number) => Math.max(lid(x, z), lo + 0.012), out = Math.min(b + FLANGE, x > -0.84 ? SILL.inner - GAP : 9)
    return { at: x, pts: ([[a - FLANGE, t(a - FLANGE)], [a, t(a)], [a + 0.002, lo], [b - 0.002, lo], [b, t(b)], [out, t(out)]] as P2[]).map(([z, y]) => [z * s, y]) }
  }))
  const c = Math.hypot, near = refine(m, (x, y, z) => Math.abs(c(x - CUP.x, Math.abs(z) - CUP.z) - CUP.r) < 0.016 && y < CUP.roof, 2)
  return join(cut(near, (x, y, z) => Math.max(c(x - CUP.x, Math.abs(z) - CUP.z) - CUP.r, y - CUP.roof + 0.002)).outside, springCup(s))
}
/**
 * Cup in the rail for the rear spring. CHART: hole s, on the spring's centre line in the face 98 mm above the base line.
 * EST: everything else. The spring's listed length needs a seat about 85 mm higher than that face, so the face is drawn as a boss in the middle of an open cup.
 */
export const CUP = { x: CHART.s.x, z: CHART.s.z, r: 0.0675, roof: 0.424, boss: 0.018, low: up(CHART.s.h) }
function springCup(s: 1 | -1): Mesh {
  const { r, roof, boss, low } = CUP, hole = CHART.s.d / 2000, n = 72
  const line: P2[] = [[r + 0.012, low], [r + 0.004, low], [r + 0.001, low + 0.0015], [r, low + 0.005], [r - 0.001, roof - 0.008], [r - 0.003, roof - 0.003], [r - 0.008, roof], [boss + 0.01, roof], [boss + 0.007, roof - 0.003], [boss + 0.006, roof - 0.008], [boss + 0.0005, low + 0.005], [boss - 0.001, low + 0.0012], [boss - 0.004, low], [hole, low]]
  return strip(line.map(([q, y]) => Array.from({ length: n + 1 }, (_, k): V3 => { const t = (k / n) * 2 * PI; return [CUP.x + Math.cos(t) * q, y, s * (CUP.z + Math.sin(t) * q)] })), s > 0)
}
/** Hat across the car under the seat back; its ends lie on the rails' inner flanges. */
export function seatBackMember(): Mesh {
  const a = -0.835, b = -0.967, lo = up(CHART.q.h), end = 0.5
  const m = fold('z', stops(-end, end, 0.05, [-0.35, -0.315]).map((z): Strip => ({ at: z, pts: [[a + FLANGE, under(a + FLANGE, z)], [a, under(a, z)], [a - 0.008, lo], [b + 0.008, lo], [b, under(b, z)], [b - FLANGE, under(b - FLANGE, z)]] })))
  return punch(m, ['q'], -1)
}
/** Member under the spare wheel well: flat at the printed height under the well, rising over the silencer on the right and to the rail on the left. */
export const WELL_MEMBER = { a: -1.335, b: -1.465, low: up(CHART.v.h), right: [0.232, 0.268], left: [-0.335, -0.385] }
export function wellMember(): Mesh {
  const W = WELL_MEMBER
  const lo = (z: number) => (z > 0 ? mix(W.low, 0.418, ease(W.right[0], W.right[1], z)) : mix(W.low, up(100), ease(W.left[0], W.left[1], z)))
  const m = fold('z', stops(-0.456, 0.456, 0.03, [-0.385, -0.36, -0.335, -0.325, -0.295, 0.195, 0.225, 0.232, 0.25, 0.268]).map((z): Strip => {
    const y = Math.min(lo(z), under(W.a, z) - 0.004, under(W.b, z) - 0.004), t = (x: number) => under(x, z)
    return { at: z, pts: [[W.a + FLANGE, t(W.a + FLANGE)], [W.a, t(W.a)], [W.a - 0.012, y], [W.b + 0.012, y], [W.b, t(W.b)], [W.b - FLANGE, t(W.b - FLANGE)]] }
  }), 0.012)
  return ([1, -1] as const).reduce((q, s) => punch(q, ['v', 'v1'], s), m)
}
const [AX, AY, AR] = ARCHES[1]
/**
 * PHOTO (boot of a US Fit with its trim out, two views; boot side trims of three UK cars, solved to 5 to 20 mm): the housing's wall stands close beside the tyre, and only a narrow
 * tower round the damper reaches further in. The wall lies between the trim's inner face (z 0.604) and the tyre (0.6225), so its place is good to about 7 mm.
 * Rear wheel housing: inner wall, crown radius at the wall and at the outer edge, outer edge below the skin.
 * `front`: how much lower the crown's front quarter lies. The chart's line leaves the circle there (read to about 5 mm), and the seat back needs the room.
 */
export const HOUSING = { wall: 0.608, corner: 0.022, foot: 0.42, crown: { y: 0.385, r: 0.345 }, front: 0.02, edge: { y: AY, r: AR + 0.012 }, depth: 0.075, from: [0.636, 0.69], clear: 0.64 }
const H = HOUSING
/** Surface of the housing at angle t round the axle (0 = to the rear, a half turn = to the front) and distance z from the centre line, moved out by d. */
const crownAt = (z: number) => { const k = ease(H.from[0], H.from[1], z), c = Math.max(0, H.wall + H.corner - z); return [k, mix(H.crown.y, H.edge.y, k), mix(H.crown.r, H.edge.r, k) - H.corner + Math.sqrt(Math.max(0, H.corner ** 2 - c ** 2))] }
export const shell = (t: number, z: number, d = 0): V3 => {
  const [k, y0, r0] = crownAt(z), r = r0 + d, y = y0 - H.front * (1 - k) * ease(0.5, 0.88, -Math.cos(t)); return [AX - Math.cos(t) * r, y + Math.sin(t) * r, z]
}
const strip = (rows: V3[][], flip: boolean): Mesh => {
  const n = rows[0].length, i: number[] = []
  for (let a = 0; a < rows.length - 1; a++) for (let b = 0; b < n - 1; b++) { const q = a * n + b, s = q + n; if (flip) i.push(q, q + 1, s, q + 1, s + 1, s); else i.push(q, s, q + 1, q + 1, s, s + 1) }
  return { p: rows.flat(2), n: rows.flat().flatMap(() => [0, 1, 0]), i }
}
const T0 = -0.19, T1 = PI + 0.2, N = 56
const edgeZ = (t: number) => { const [x, y] = shell(t, 0.7); return panelZ(x, Math.max(y, 0.3)) }
/** Inner half: wall beside the boot, crown, and the edge turned out to meet the quarter panel's inner sheet. */
export function housing(s: 1 | -1): Mesh {
  const rows = Array.from({ length: N + 1 }, (_, i) => {
    const t = mix(T0, T1, i / N), out = edgeZ(t) - H.depth, bead = 0.004 * Math.max(0, Math.cos(((t - PI / 2) / 0.42) * PI)) ** 6 * ease(PI / 2 - 1.5, PI / 2 - 1.3, t) * (1 - ease(PI / 2 + 1.3, PI / 2 + 1.5, t))
    const p = [0, 0.15, 0.35, 0.6, 1].map(k => shell(t, H.wall + H.corner * k, 0)); for (const z of [0.638, 0.65, 0.662, 0.675, 0.688]) p.push(shell(t, z, z < 0.67 && z > 0.645 ? bead : 0))
    p.push(shell(t, Math.max(out, 0.695)), shell(t, Math.max(out, 0.695) + 0.001, FLANGE)); return p
  })
  const crown = cut(cut(strip(rows, true), (x, y) => (x < AX - 0.2 ? 0.285 - y : -1)).inside, // behind the wheel it ends above the bumper's lower edge
     (x, y, z) => (y < H.foot && z < (x < AX ? H.wall + 0.001 : H.clear) ? 1 : -1) * Math.max(Math.abs(y - H.foot), 1e-4)).inside
  // the wall: columns from the crown's inner edge down to the floor, with a shallow panel pressed towards the boot, which clears the damper
  const a0 = Math.asin((H.foot - H.crown.y) / (H.crown.r - H.corner)), a1 = Math.asin((H.foot - H.crown.y + H.front) / (H.crown.r - H.corner)), cols = 40
  const T = TOWER, sheet = strip(Array.from({ length: cols + 1 }, (_, i) => { const t = mix(a0, PI - a1, i / cols), [x, y] = shell(t, H.wall); return Array.from({ length: 13 }, (_, k): V3 => {
    const v = k / 12, q = mix(y, H.foot, v), e = Math.min(y - q, q - H.foot, 0.3 - Math.abs(x - AX)); return [x, q, H.wall - 0.002 * ease(0.025, 0.045, e)] }) }), true)
  const wall = cut(sheet, (x, y) => Math.max(Math.abs(x - (T.x[0] + T.x[1]) / 2) - (T.x[0] - T.x[1]) / 2, y - T.y)).outside // open to the damper's tower
  // foot turned in to the rail's flange, ahead of and behind the tower
  const low = (x: number) => floorTop(x, 0.529) + 0.0005, ledge = (from: number, to: number) => strip(stops(from, to, 0.05).map(x => [[x, H.foot, H.wall], [x, low(x), H.wall - 0.005], [x, low(x), OUT(x) + FLANGE]] as V3[]), true)
  const foot = join(ledge(-0.862, T.x[0]), ledge(T.x[1], AX - 0.3))
  const m = join(join(crown, wall), foot)
  // the wall gives way to the trim where that stands further out: behind the wheel
  for (let k = 0; k < m.p.length; k += 3) { const [x, y, z] = [m.p[k], m.p[k + 1], m.p[k + 2]]; if (z > 0.6) m.p[k + 2] += (0.014 * ease(-1.49, -1.53, x)) * (1 - ease(0.634, 0.66, z)); if (z > 0.6 && z < 0.664) m.p[k + 2] = mix(m.p[k + 2], 0.664, ease(-0.957, -0.93, x) * ease(0.44, 0.475, y)) } // ahead of the tyre there is room to stand further out
  if (s > 0) return m
  return { p: m.p.map((v, k) => (k % 3 === 2 ? -v : v)), n: m.n, i: m.i.flatMap((_, k) => (k % 3 ? [] : [m.i[k], m.i[k + 2], m.i[k + 1]])) }
}
/** Outer half, out to the wheel arch: 20 mm short of the skin, but only 6 mm behind the bumper, whose edge is folded in by 16 mm: any shorter there, and daylight shows between the two. */
export function housingOuter(s: 1 | -1): Mesh {
  const m = strip(Array.from({ length: N + 1 }, (_, i) => { const t = mix(T0, T1, i / N), e = edgeZ(t); return [e - H.depth - 0.001, e - mix(0.006, 0.02, ease(1.25, 1.4, t))].map((z): V3 => { const [x, y] = shell(t, 0.7, -0.004); return [x, y, z * s] }) }), s > 0)
  return cut(m, (_, y) => 0.3 - y).inside
}
/**
 * Damper's tower: a rounded box that stands on the rail and reaches in from the housing's wall, closed at the top, open to the wheel.
 * CHART: hole u in its roof, place, height and size. PHOTO: its inner face lies just behind the boot trim (z 0.518 to 0.522), its front edge at the trim's (x -1.128), its roof is flat with
 * the damper's stud through it. EST: how far back it goes, the wall's thickness (3 mm of room to the trim), the radii.
 * The box that the chart draws round u is longer (x -1.06 to -1.27); ahead of x -1.13 that line must belong to the housing further out, because the trim is in its way.
 */
export const TOWER = { x: [-1.141, -1.284], z: 0.531, y: up(CHART.u.h), r: 0.02, top: 0.012 }
export function damperBox(s: 1 | -1): Mesh {
  const { x: [a, b], z, y, r, top } = TOWER, out = H.wall, arc = 7
  // plan of the walls, `d` inside the full size, from the wall ahead of the damper round to the wall behind it
  const plan = (d: number): P2[] => {
    const p: P2[] = [[a - d, out], [a - d, mix(out, z + r, 0.5)]], q = r - Math.min(d, r * 0.6)
    for (let i = 0; i <= arc; i++) { const t = (i / arc) * (PI / 2); p.push([a - d - q + Math.cos(t) * q, z + d + q - Math.sin(t) * q]) }
    for (let i = 1; i < 8; i++) p.push([mix(a - r, b + r, i / 8), z + d])
    for (let i = 0; i <= arc; i++) { const t = (i / arc) * (PI / 2); p.push([b + d + q - Math.sin(t) * q, z + d + q - Math.cos(t) * q]) }
    p.push([b + d, mix(out, z + r, 0.5)], [b + d, out]); return p
  }
  const foot = plan(0).map(([x, w]): V3 => [x, floorTop(x, 0.529) + 0.0005, w]), rows: V3[][] = [foot.map(([x, h, w], i): V3 => { const n = plan(-FLANGE)[i]; return [mix(x, n[0], 1), h, n[1]] }), foot]
  for (const k of [0.2, 0.4, 0.6, 0.8, 1]) rows.push(foot.map(([x, h, w]): V3 => [x, mix(h, y - top, k), w]))
  for (const t of [0.25, 0.5, 0.75, 1]) { const d = top * (1 - Math.cos((t * PI) / 2)), h = y - top + top * Math.sin((t * PI) / 2); rows.push(plan(d).map(([x, w]): V3 => [x, h, w])) }
  const rim = rows[rows.length - 1], m = strip(rows, true)
  // roof, drawn out to the housing's wall
  const side = rim.slice(0, arc + 3), wide = (w: number) => { let i = 1; while (i < side.length - 1 && side[i][2] > w) i++; const [p, q] = [side[i - 1], side[i]]; return mix(p[0], q[0], Math.min(1, Math.max(0, (p[2] - w) / (p[2] - q[2] || 1)))) }
  const end = rim[arc + 2][2], roof = strip(Array.from({ length: 10 }, (_, j) => { const w = mix(end, out, (j / 9) ** 1.4), e = wide(w); return Array.from({ length: 13 }, (_, k): V3 => [mix(e, a + b - e, k / 12), y, w]) }), true)
  const all = join(m, chartHoles(roof, ['u'], 1))
  return s > 0 ? all : { p: all.p.map((v, k) => (k % 3 === 2 ? -v : v)), n: all.n, i: all.i.flatMap((_, k) => (k % 3 ? [] : [all.i[k], all.i[k + 2], all.i[k + 1]])) }
}
/** Lap where the spare wheel well is welded into the boot floor: a ring under the floor just outside the well's edge. */
export function wellJoint(): Mesh {
  const W = PRESS.well, r = [W.r + 0.004, W.r + 0.004 + FLANGE], path = wellLine()
  return strip(path.map(([x, z, nx, nz]) => r.map(d => { const px = x + nx * d, pz = z + nz * d; return [px, under(px, pz), pz] as V3 })), true)
}
/** Middle line of the well with outward directions: straight, half round at the front, straight. */
const wellLine = (): [number, number, number, number][] => { const W = PRESS.well, back = [W.rear + 0.06, -1.52, -1.43]; return [...back.map((x): [number, number, number, number] => [x, W.z, 0, 1]), ...Array.from({ length: 41 }, (_, i): [number, number, number, number] => { const t = PI / 2 - (i / 40) * PI; return [W.x, W.z, Math.cos(t), Math.sin(t)] }), ...[...back].reverse().map((x): [number, number, number, number] => [x, W.z, 0, -1])] }

/** Spot welds of everything above, right and left. */
export function rearWelds(): Weld[] {
  const out: Weld[] = [], d: V3 = [0, -1, 0], h = FLANGE / 2
  for (const s of [1, -1]) {
    for (let x = -0.54; x > -1.7; x -= 0.045) { const z = IN(x) - h; out.push({ at: [x, lid(x, z) - GAP, z * s], n: d }); if (x < -0.87) { const q = OUT(x) + h; out.push({ at: [x, lid(x, q) - GAP, q * s], n: d }) } }
    for (const x of [-0.835 + h, -0.967 - h]) out.push(...weldRow([x, under(x, 0.2) - GAP, 0.03 * s], [x, under(x, 0.2) - GAP, 0.46 * s], d))
    for (let i = 2; i < 24; i++) { const t = mix(0.1, PI - 0.1, i / 25), e = Math.max(edgeZ(t) - H.depth, 0.675), [x, y] = shell(t, e, h); out.push({ at: [x, y, (e - 0.001) * s], n: [0, 0, -s] }) }
  }
  const W = PRESS.well; let last: V3 | undefined
  for (const [x, z, nx, nz] of wellLine()) { const q: V3 = [x + nx * (W.r + 0.011), 0, z + nz * (W.r + 0.011)]; if (!last || Math.hypot(q[0] - last[0], q[2] - last[2]) > 0.042) { out.push({ at: [q[0], under(q[0], q[2]) - GAP, q[2]], n: d }); last = q } }
  return out
}

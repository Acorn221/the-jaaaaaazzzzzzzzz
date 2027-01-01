/**
 * Side of the bare body: hinge pillar, windscreen pillar, roof side rail, centre pillar, sill and quarter inner, each as an outer
 * reinforcement and an inner panel that meet in one spot-welded flange round the door openings.
 * Where the members run comes from the skin and door outlines; section depths are EST, fitted between the door seal and the trim.
 */
import { ARCHES, buildSkin, cut, FIELDS, join, normalAt, polySD, refine, SIDE, sideZ, type Mesh } from '../../geo/body'
import { crease, line, press, weldRow, type Field } from './mesh'
import { PADS, SILL, type V3 } from './layout'

const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t
/**
 * How far the metal reaches in behind each door's edge. The centre pillar's width by height is DERIVED from Honda's body-in-white picture (12 mm per pixel):
 * about 120 mm at the roof rail, 145 at the belt line and 180 low down, flanges included, then a spread foot.
 */
const smooth = (p: [number, number][], w: number) => { const f = line(p); return line(Array.from({ length: 61 }, (_, i): [number, number] => { const y = 0.3 + i * 0.02; let a = 0, k = 0; for (let d = -2; d <= 2; d += 0.25) { const g = Math.exp(-d * d); a += g * f(y + d * w); k += g } return [y, a / k] })) }
/** Front and rear edge of the centre pillar: smooth curves, although the door edges in front of it bend at the belt line. */
const PF = smooth([[0.5, -0.122], [0.75, -0.132], [0.985, -0.178], [1.2, -0.236], [1.45, -0.28]], 0.08), PR = smooth([[0.5, -0.303], [0.75, -0.296], [0.985, -0.33], [1.2, -0.366], [1.45, -0.398]], 0.08)
const DOOR = line([[0.303, -0.246], [0.5, -0.23], [0.75, -0.225], [0.9, -0.235], [0.985, -0.262], [1.2, -0.318], [1.458, -0.34]])
const BF = (y: number) => PF(y) - DOOR(y), BR = (y: number) => DOOR(y) - PR(y)
const lapF = (x: number, y: number) => mix(mix(0.028, 0.01, ss(0.52, 0.58, x) * ss(0.95, 0.99, y)), BF(y), ss(0.12, -0.06, x) * ss(0.33, 0.42, y))
const lapR = (x: number, y: number) => mix(0.028, BR(y), ss(-0.52, -0.4, x) * ss(0.33, 0.42, y))
/**
 * Behind and below the rear door the flange follows the door card, 10 mm outside it, so that the seal on it meets the door's steel beside the card.
 * PHOTO (rear door open on a UK car of this shape): the painted face is widest from the striker down over the wheel housing, about 125 to 150 mm at the striker, and the seal
 * crosses it in one straight diagonal. The card's outline (body/doors/geo.ts, itself from photos, about 10 mm) gives the same line within 25 mm and is the one used.
 */
const CARD_REAR: [number, number][] = [[-1.062, 1.3], [-1.062, 1.15], [-1.055, 1.04], [-1.035, 0.92], [-0.975, 0.737], [-0.91, 0.61], [-0.84, 0.505], [-0.79, 0.446], [-0.725, 0.394], [-0.65, 0.354], [-0.57, 0.342], [-0.42, 0.342], [-0.42, 1.3]]
const byCard = (x: number, y: number) => ss(-0.62, -0.76, x) * ss(1.17, 1.08, y)
/** Distance into the metal from the edge of the nearest opening. */
const doorF: Field = (x, y) => polySD(SIDE.frontDoor, x, y) + lapF(x, y), doorR: Field = (x, y) => { const d = polySD(SIDE.rearDoor, x, y) + lapR(x, y), w = byCard(x, y); return w ? mix(d, polySD(CARD_REAR, x, y) - 0.01, w) : d }, pane: Field = (x, y) => polySD(SIDE.quarter, x, y) - 0.0085, sail: Field = (x, y) => polySD(SIDE.sail, x, y) + 0.01
const lamp: Field = (x, y) => polySD(SIDE.lamp, x, y) - 0.004
const opening: Field = (x, y, z) => Math.min(doorF(x, y, z), doorR(x, y, z), pane(x, y, z), sail(x, y, z), lamp(x, y, z))
/** Middle lines of the narrow posts, where the two pressed walls meet. */
const ridges: Field[] = [[doorF, doorR], [doorR, pane], [doorF, sail], [pane, lamp]].map(([a, b]) => (x, y, z) => { const p = a(x, y, z), q = b(x, y, z); return p > 0.055 || q > 0.055 ? 1 : p - q })
/**
 * The centre pillar spreads into the sill, as in Honda's body-in-white picture. On the front door's side the edge runs 12 mm inside the line of that door's own seal
 * (body/doors/steel.ts), so that the shut door's painted steel never shows from the seats; behind it there is a round fillet, whose radius is EST.
 */
const FOOT = { r: 0.15, y: 0.331, rear: -0.303 }
const SEAL_F: [number, number][] = [[-0.187, 0.613], [-0.17, 0.567], [-0.15, 0.533], [-0.117, 0.497], [-0.079, 0.453], [-0.036, 0.408], [0, 0.372], [0.026, 0.353], [0.05, 0.341], [0.08, 0.331], [0.11, 0.3245], [0.15, 0.3205], [0.2, 0.319], [0.3, 0.319], [0.3, 0.75], [-0.187, 0.75]]
export const edge: Field = (x, y, z) => {
  const e = opening(x, y, z), w = ss(0.6, 0.53, y) * ss(0.2, 0.1, x) * ss(-0.24, -0.2, x)
  if (w) { const q = polySD(SEAL_F, x, y) + 0.012, r = 0.03, h = Math.max(0, r - Math.abs(e - q)) / r; return mix(e, Math.max(e, q) + (h * h * r) / 4, w) } // the two run into each other with a round corner
  const v = y - FOOT.y, u = FOOT.rear - x // behind the pillar when positive
  if (v >= FOOT.r || x > -0.2) return e
  // beside the pillar the nearest side of the door is its bottom edge, to which the pillar's wide lap does not belong
  const own = u > 0 && x > -0.5 ? Math.min(e, Math.max(-u, -v)) : e
  return u >= FOOT.r ? own : Math.max(own, Math.hypot(FOOT.r - u, FOOT.r - v) - FOOT.r)
}
/** Below zero where there is side structure at all. */
const region: Field = (x, y, z) => Math.max(
  -edge(x, y, z), 0.45 - z, x - 0.905, 0.21 - y,
  0.012 - FIELDS.windscreen(x, y, z), Math.min(0.02 - FIELDS.tailgate(x, y, z), -1.38 - x), -1.735 - x, Math.min(0.42 - y, -1.52 - x), 0.012 - FIELDS.bonnet(x, y, z),
  ...ARCHES.map(([cx, cy, r]) => r + 0.012 - Math.hypot(x - cx, y - cy)))
const upper = (x: number, y: number) => ss(0.28, 0.42, x) * ss(0.9, 1.08, y) // windscreen pillar
const post = (x: number, y: number) => ss(-0.1, -0.14, x) * ss(-0.36, -0.31, x) * ss(0.36, 0.45, y) * ss(1.38, 1.28, y) // centre pillar
/** The rail's inner edge rises under the roof, where the bows and headers are welded on. */
const ledge = (y: number, z: number) => ss(0.515, 0.492, z) * ss(1.3, 1.36, y)
export const FLANGE = 0.016, WALL = 0.011
/** Depth of the welded flange under the skin. DERIVED from the picture: the outer reinforcement stands 40 to 55 mm out from it at the sill and centre pillar, about 30 at the roof. */
export const seat = (x: number, y: number) => plain(x, y) - lift(x, y)
/** A line through points, rounded off over some 60 mm. */
const soft = (pts: [number, number][]) => { const f = line(pts), at = Array.from({ length: 81 }, (_, i) => { let a = 0, w = 0; for (let j = -6; j <= 6; j++) { const g = Math.exp(-((j / 2.6) ** 2)); a += f(0.6 + i * 0.01 + j * 0.01) * g; w += g } return [0.6 + i * 0.01, a / w] as [number, number] }); return line(at) }
const LIFT_F = soft([[0.7, 0], [0.8, 0.0085], [0.86, 0.017], [0.9, 0.0215], [0.94, 0.016], [1.0, 0.0085], [1.08, 0.0066], [1.14, 0.0045], [1.26, 0]]), LIFT_R = soft([[0.7, 0], [0.8, 0.0095], [0.86, 0.018], [0.9, 0.0228], [0.94, 0.0185], [1.0, 0.0105], [1.08, 0.0074], [1.16, 0.0046], [1.28, 0]])
const LIFT_C = soft([[0.82, 0], [0.9, 0.0012], [0.94, 0.0032], [0.97, 0.0064], [1.0, 0.0094], [1.04, 0.0144], [1.08, 0.02], [1.12, 0.0265], [1.17, 0.032], [1.5, 0.032]])
/** Beside the centre pillar's trim, and beside the boot's behind the rear door, the flange stands further out, by as much as `room` asks for, but it gets there in one long sweep, so that neither the paint nor the seal on it has a step. */
const lift = (x: number, y: number) => { const w = ss(-0.1, -0.13, x) * ss(-0.44, -0.4, x); return w ? w * mix(LIFT_F(y), LIFT_R(y), ss(-0.2, -0.27, x)) : ss(-0.94, -0.98, x) * ss(-1.2, -1.14, x) * LIFT_C(y) }
const plain = (x: number, y: number) => mix(mix(mix(0.0605, 0.05, upper(x, y)), 0.097, ss(-0.88, -0.74, x) * ss(1.45, 1.15, y) * (1 - upper(x, y))), mix(0.07, 0.0595, ss(0.76, 0.88, y)), hinge(x, y))
/** Front door pillar: its flange stays nearer the skin, because the end of the dash (from photos) reaches out to 63 to 77 mm there. */
const hinge = (x: number, y: number) => ss(0.6, 0.72, x) * ss(0.35, 0.45, y)
/** Channel along the windscreen, where the glass is glued on, ahead of the pillar's box. EST. */
const screen: Field = (x, y, z) => (x > 0.25 && y > 0.85 ? FIELDS.windscreen(x, y, z) : 1)
/** Distance to a line of points, less a radius. */
const along = (pts: readonly (readonly [number, number])[], r: number): Field => (x, y) => { let d = 9; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], bx = pts[i][0] - ax, by = pts[i][1] - ay, t = Math.min(1, Math.max(0, ((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by))); d = Math.min(d, Math.hypot(x - ax - t * bx, y - ay - t * by)) } return d - r }
/** Quarter inner, places read from the picture to about 25 mm: pillar behind the rear door, band over the wheel housing, round boss at its top. Depths EST. */
const PILLAR = along([[-1.02, 1.4], [-1.05, 1.25], [-1.085, 1.1], [-1.09, 0.95], [-1.06, 0.8]], 0.034), BAND = along([[-0.99, 0.69], [-1.06, 0.78], [-1.15, 0.86], [-1.24, 0.94], [-1.36, 1.01]], 0.042), BOSS: Field = (x, y) => (Math.hypot((x + 1.39) / 0.088, (y - 1.01) / 0.076) - 1) * 0.08
/** Quarter inner's pressings, towards the cabin. */
const swell = (x: number, y: number) => (x > -0.95 ? 0 : Math.max(0.02 * ss(0, -0.014, PILLAR(x, y, 0)), 0.03 * ss(0, -0.022, BAND(x, y, 0)) * ss(0.76, 0.85, y), 0.045 * ss(0, -0.055, BOSS(x, y, 0))) * ss(0, 0.03, Math.hypot(x - ARCHES[1][0], y - ARCHES[1][1]) - ARCHES[1][2] - 0.02))
/** Pressed depth under the skin: the welded flange, then a wall up to the outer face. */
export function outerDepth(x: number, y: number, z: number) {
  const e = edge(x, y, z), flat = seat(x, y), face = mix(mix(0.034, 0.012, upper(x, y)), 0.056 + 0.013 * ss(-0.236, -0.25, x) * ss(0.35, 0.39, y) * ss(0.77, 0.71, y), post(x, y))
  const covered = Math.min(polySD(SIDE.frontDoor, x, y), polySD(SIDE.rearDoor, x, y)), clear = 0.056
  const f = Math.max(face, mix(clear, face, ss(-0.002, 0.01, covered))), up = upper(x, y), g = up > 0 ? mix(f, mix(0.046, f, ss(0.026, 0.034, screen(x, y, z))), up * ss(0.99, 1.06, y)) : f
  return mix(mix(flat, g, ss(FLANGE, FLANGE + WALL, e)), 0.0178, ledge(y, z))
}
export function innerDepth(x: number, y: number, z: number) {
  const e = edge(x, y, z), flat = seat(x, y) + 0.0012
  const deep = Math.max(mix(mix(0.075, 0.052, upper(x, y)), 0.118, post(x, y)), flat + mix(0.006, 0.0008, upper(x, y))) + swell(x, y), kick = ss(0.6, 0.7, x) * ss(1.0, 0.94, y), sill = ss(0.36, 0.31, y)
  return mix(mix(flat, mix(mix(deep, 0.095, kick), 0.128, sill), ss(FLANGE, FLANGE + WALL, e)), 0.019, ledge(y, z))
}
/** The skin has a crease at the belt line, which the centre pillar behind it does not follow: the pillar is pressed from this smooth curve instead, at most 44 mm outside the skin's own height there. */
const CURVE = (() => { const at = Array.from({ length: 141 }, (_, i) => 0.3 + i * 0.008), z = at.map(y => sideZ(-0.23, y)); return line(at.map((y, i): [number, number] => { let a = 0, w = 0; z.forEach((v, j) => { const k = Math.exp(-(((at[j] - y) / 0.16) ** 2)); a += v * k; w += k }); return [y, Math.min(z[i] + 0.044, a / w)] })) })()
/** Behind the rear door the skin has the same crease; pressed square to it the steel would fold over itself, so there the direction is averaged over 120 mm. */
const eased = (m: Mesh): Mesh => {
  const n = m.n.slice()
  for (let k = 0; k < n.length; k += 3) {
    const x = m.p[k], y = m.p[k + 1], w = ss(-0.93, -0.955, x) * ss(-1.17, -1.12, x) * ss(0.78, 0.83, y) * ss(1.03, 0.97, y); if (!w) continue
    const a = [0, 0, 0]; for (let j = -4; j <= 4; j++) { const Y = y + j * 0.015, g = Math.exp(-((j / 2.6) ** 2)); normalAt(x, Y, sideZ(x, Y)).forEach((v, c) => { a[c] += v * g }) }
    const l = Math.hypot(...a), q = a.map((v, c) => mix(n[k + c], v / l, w)), h = Math.hypot(...q); q.forEach((v, c) => { n[k + c] = v / h })
  }
  return { p: m.p, n, i: m.i }
}
/** `press`, except that the centre pillar follows its own curve. */
const form = (m: Mesh, depth: Field): Mesh => {
  const o = press(eased(m), depth), p = o.p
  for (let k = 0; k < p.length; k += 3) {
    const x = m.p[k], y = m.p[k + 1], w = ss(0.02, -0.1, x) * ss(-0.5, -0.36, x) * ss(0.45, 0.62, y) * ss(1.42, 1.25, y); if (!w) continue
    const d = depth(x, y, m.p[k + 2]), slope = (CURVE(y + 0.03) - CURVE(y - 0.03)) / 0.06, l = Math.hypot(1, slope), across = sideZ(x, 0.7) - sideZ(-0.23, 0.7)
    p[k] = mix(p[k], x, w); p[k + 1] = mix(p[k + 1], y + (slope / l) * d, w); p[k + 2] = mix(p[k + 2], CURVE(y) + across - d / l, w)
  }
  return o
}
const pads = Object.values(PADS)
/** Distance outside a flat, whose corners have a 6 mm radius. */
const pad = ({ at, size }: { at: readonly number[]; size: readonly number[] }, x: number, y: number) => { const a = Math.abs(x - at[0]) - size[0] / 2 + 0.006, b = Math.abs(y - at[1]) - size[1] / 2 + 0.006; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 0.006 }
const padEdge: Field = (x, y) => Math.min(...pads.map(p => pad(p, x, y)))
/** Flats for hinges, check straps and strikers: outer skin pulled to the agreed plane. */
const flatten = (m: Mesh): Mesh => {
  const p = m.p.slice()
  for (let k = 0; k < p.length; k += 3) for (const q of pads) {
    const d = pad(q, m.p[k], m.p[k + 1])
    // the welded flange runs past the flats undisturbed, so that the seal on it lies in one smooth line
    if (d < 0.016) p[k + 2] = mix(p[k + 2], mix(q.at[2], p[k + 2], ss(0.001, 0.016, d)), ss(FLANGE - 0.002, FLANGE + 0.005, edge(m.p[k], m.p[k + 1], m.p[k + 2])))
  }
  return { p, n: m.n, i: m.i }
}
/**
 * Most depth under the skin that the visible trim leaves free, right side. Those mouldings were matched to photos, so the steel gives way.
 * Centre pillar: measured in the car. Boot side, quarter window and tailgate opening: agreed with the owner of that trim (60, 36 and 55 mm; more room low down, where the trim stands 77 to 105 mm in).
 */
export const room = (x: number, y: number) => {
  let r = y > 0.36 && y < 1.36 ? 1 - ss(-0.16, -0.175, x) * ss(-0.42, -0.36, x) * (1 - mix(0.099, 0.117, ss(-0.212, -0.235, x))) : 1
  // rounded upper corners of the centre pillar's trim, and the front door pillar beside the end of the dash
  r = Math.min(r, mix(1, 0.099, ss(-0.27, -0.285, x) * ss(-0.42, -0.36, x) * ss(0.8, 0.86, y) * ss(1.26, 1.2, y)))
  if (x > 0.6) r = Math.min(r, mix(1, 0.0595, ss(0.79, 0.86, y)))
  const aft = ss(-0.955, -0.985, x); if (!aft || y > 1.4) return r
  let q = Math.min(BOOT(y), mix(1, FRONT_EDGE(y), ss(-1.13, -1.09, x))); if (x < -1.58) q = Math.min(q, mix(BOOT(y), 0.054, ss(-1.58, -1.62, x)))
  q = Math.min(q, mix(0.0355, q, ss(0.02, 0.034, polySD(SIDE.quarter, x, y)))); r = Math.min(r, mix(0.12, q, aft)); return r
}
/** The same beside the rear door, where the trim turns in to the door seal. */
const FRONT_EDGE = line([[0.88, 0.069], [0.94, 0.066], [1.04, 0.053], [1.08, 0.046], [1.14, 0.038]])
const BOOT = line([[0.8, 0.098], [0.88, 0.077], [0.94, 0.0595], [1.04, 0.0595], [1.1, 0.0445]])
/** `spare`: how much shallower still, for the outer of the two sheets. */
const fit = (m: Mesh, spare = 0): Mesh => { for (let k = 0; k < m.p.length; k += 3) { const x = m.p[k], y = m.p[k + 1], r = room(x, y) - spare; if (r < 0.2) m.p[k + 2] = Math.max(m.p[k + 2], sideZ(x, y) - r) } return m }
export type Member = 'sill' | 'aPost' | 'aPillar' | 'roofRail' | 'bPillar' | 'quarter'
/** Which member a point belongs to, as joints that run across the sections. */
const JOINTS: [Member, Field][] = [
  ['sill', (x, y) => Math.max(y - 0.362, -0.9 - x)],
  ['aPost', (x, y) => Math.max(y - 0.955, 0.56 - x)],
  ['bPillar', (x, y) => Math.max(y - 1.385, Math.min(x + 0.02, Math.max(x - 0.25, y - 0.6)), -0.42 - x)] /* its foot runs forward along the sill */,
  ['quarter', (x, y) => Math.min(x + 0.98, Math.max(y - 0.8, x + 0.6))],
  ['aPillar', x => 0.3 - x],
]
export function split(m: Mesh): Record<Member, Mesh> {
  const o = {} as Record<Member, Mesh>
  for (const [k, f] of JOINTS) { const c = cut(m, f); o[k] = c.inside; m = c.outside }
  o.roofRail = m; return o
}
type At = { at: V3; n: V3 }
/** Lines of constant distance from the metal's edge, each walked from end to end, as points on the skin with its outward direction. A closed line repeats its first point. */
export function contours(m: Mesh, level: number, field: Field = edge): At[][] {
  const g = cut(m, (x, y, z) => field(x, y, z) - level).inside, next = new Map<number, number[]>(), rep = new Map<string, number>()
  const id = (v: number) => { const k = [0, 1, 2].map(c => Math.round(g.p[v * 3 + c] * 1e5)).join(); if (!rep.has(k)) rep.set(k, v); return rep.get(k)! }
  const on = (v: number) => Math.abs(field(g.p[v * 3], g.p[v * 3 + 1], g.p[v * 3 + 2]) - level) < 6e-5, link = (u: number, v: number) => { const q = next.get(u) ?? []; if (!q.includes(v)) q.push(v); next.set(u, q) }
  for (let k = 0; k < g.i.length; k += 3) for (let e = 0; e < 3; e++) { const a = g.i[k + e], b = g.i[k + ((e + 1) % 3)]; if (on(a) && on(b)) { const A = id(a), B = id(b); if (A !== B) { link(A, B); link(B, A) } } }
  const seen = new Set<number>(), out: At[][] = [], P = (v: number): At => ({ at: [g.p[v * 3], g.p[v * 3 + 1], g.p[v * 3 + 2]], n: [g.n[v * 3], g.n[v * 3 + 1], g.n[v * 3 + 2]] })
  for (const [s] of [...next].sort((a, b) => a[1].length - b[1].length)) {
    if (seen.has(s)) continue
    const row: number[] = []; let v: number | undefined = s
    while (v !== undefined) { seen.add(v); row.push(v); v = next.get(v)!.find(q => !seen.has(q)) }
    if (row.length > 2 && next.get(row[row.length - 1])!.includes(s)) row.push(s)
    out.push(row.map(P))
  }
  return out
}
/** The same points, `step` metres apart. */
const spaced = (row: At[], step: number): At[] => {
  const out: At[] = []; let run = step / 2
  row.forEach((q, i) => { if (i) run += Math.hypot(...q.at.map((v, c) => v - row[i - 1].at[c])); if (run >= step) { out.push(q); run = 0 } }); return out
}
/** Spot welds along a fold line of the pressed flange. */
export const weldLine = (m: Mesh, level: number, step: number): At[] => contours(m, level).flatMap(row => spaced(row, step))
/** Finished points on the pressing's outer face, right side, for given points of the body side: for parts that sit on the steel, such as the seal on the welded flange. */
export function onSteel(pts: readonly (readonly [number, number])[]): At[] {
  const at: Mesh = { p: [], n: [], i: [] }
  for (const [x, y] of pts) { const z = sideZ(x, y); at.p.push(x, y, z); at.n.push(...normalAt(x, y, z)) }
  const o = flatten(fit(form(at, outerDepth), 0.0012)).p
  return pts.map((_, k) => ({ at: [o[k * 3], o[k * 3 + 1], o[k * 3 + 1] < 0.345 ? Math.min(o[k * 3 + 2], SILL.outer) : o[k * 3 + 2]], n: [at.n[k * 3], at.n[k * 3 + 1], at.n[k * 3 + 2]] }))
}
/** The same for points on the welded flange, with the flange's own outward direction: the skin's differs at the belt line, where only the skin has a crease. */
export function onFlange(pts: readonly (readonly [number, number])[]): At[] {
  // the direction is measured on the plain flange surface carried on past its bends, without the flats and the limits set by the trim
  const h = 0.012, flat: Mesh = { p: [], n: [], i: [] }, seats = onSteel(pts)
  for (const [x, y] of pts) for (const [X, Y] of [[x + h, y], [x - h, y], [x, y + h], [x, y - h]]) { const z = sideZ(X, Y); flat.p.push(X, Y, z); flat.n.push(...normalAt(X, Y, z)) }
  const q = form(flat, seat).p, P = (k: number) => [q[k * 3], q[k * 3 + 1], q[k * 3 + 2]]
  return seats.map((c, k) => {
    const a = P(k * 4), b = P(k * 4 + 1), d = P(k * 4 + 2), e = P(k * 4 + 3), u = a.map((v, i) => v - b[i]), v = d.map((w, i) => w - e[i])
    const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1
    return { at: c.at, n: [n[0] / l, n[1] / l, n[2] / l] }
  })
}
export const flangeAt = (x: number, y: number): At => onFlange([[x, y]])[0]
/**
 * Wall of the door openings: from behind the outer skin's folded edge (16 mm deep, scene/Body.tsx) in to the pressing's face, with a rounded inner corner.
 * PHOTO (doors open on a car of this shape): the paint runs on without a gap from the outside, round the edge, to the seal. EST: the wall's slope and its 6 mm corner.
 */
const JAMB = { back: 0.0012, from: 0.0125, corner: 0.006 }
function jambWall(m: Mesh, sit: (at: Mesh) => Mesh): Mesh {
  let all: Mesh = { p: [], n: [], i: [] }
  for (const row of contours(m, 0, covered)) {
    // the two door outlines meet on the centre pillar, where the skin has no edge
    const keep = row.map(({ at: [x, y] }) => Math.max(polySD(SIDE.frontDoor, x, y), polySD(SIDE.rearDoor, x, y)) > 0.012)
    let run: At[] = []
    const flush = () => {
      if (run.length > 3) {
        const u = run.map(({ at: [x, y] }) => { const h = 0.002, gx = covered(x + h, y, 0) - covered(x - h, y, 0), gy = covered(x, y + h, 0) - covered(x, y - h, 0), l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l] }) // towards the metal
        const shift = (d: number): Mesh => ({ p: run.flatMap(({ at: [x, y] }, i) => { const X = x + u[i][0] * d, Y = y + u[i][1] * d; return [X, Y, sideZ(X, Y)] }), n: run.flatMap(q => q.n), i: [] })
        const top = shift(JAMB.back), foot = sit(shift(JAMB.back)).p, toe = sit(shift(-JAMB.corner)).p, o: Mesh = { p: [], n: [], i: [] }, w = 5
        run.forEach((q, i) => {
          const A = [0, 1, 2].map(c => top.p[i * 3 + c] - q.n[c] * JAMB.from), F = [0, 1, 2].map(c => foot[i * 3 + c]), T = [0, 1, 2].map(c => toe[i * 3 + c]), l = Math.hypot(...F.map((v, c) => v - A[c])) || 1, r = Math.min(0.9, JAMB.corner / l)
          const B = F.map((v, c) => mix(v, A[c], r)), quad = (t: number) => B.map((v, c) => (1 - t) ** 2 * v + 2 * t * (1 - t) * F[c] + t * t * T[c])
          for (const v of [A, B, quad(0.33), quad(0.67), T]) { o.p.push(...v); o.n.push(...q.n) }
          if (i) for (let j = 1; j < w; j++) { const k = i * w + j; o.i.push(k, k - 1, k - w - 1, k, k - w - 1, k - w) }
        })
        all = join(all, o)
      }
      run = []
    }
    row.forEach((q, i) => { if (keep[i]) run.push(q); else flush() }); flush()
  }
  // along the roof rail and the windscreen pillar it waits for the steel behind it (InCar.tsx)
  return cut(all, (x, y) => Math.max(y - 1.385, Math.min(x + 0.1, y - 0.955), ...ARCHES.map(([cx, cy, r]) => r + 0.004 - Math.hypot(x - cx, y - cy)))).inside
}
/** Openings pressed through one layer: centre x, y and radii. EST, after the holes visible in Honda's body-in-white picture. */
const oval = (x: number, y: number, rx: number, ry: number): Field => (a, b) => (Math.hypot((a - x) / rx, (b - y) / ry) - 1) * Math.min(rx, ry)
/** Opening in the centre pillar for the belt reel and the impact sensor above it, sized to clear both. EST. */
const REEL: Field = (x, y) => { const a = Math.abs(x + 0.249) - 0.025, b = Math.abs(y - 0.439) - 0.08; return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - 0.012 }
const INNER_HOLES: Field[] = [REEL, oval(0.86, 0.58, 0.016, 0.028), oval(-0.205, 0.6, 0.014, 0.02), oval(-0.2, 0.86, 0.022, 0.034), oval(-0.28, 1.12, 0.01, 0.016), oval(-1.129, 0.933, 0.011, 0.017), oval(-1.168, 1.03, 0.013, 0.018), oval(-1.09, 1.2, 0.007, 0.012), oval(-1.39, 1.01, 0.02, 0.016), oval(-1.45, 0.78, 0.04, 0.045)]
const OUTER_HOLES: Field[] = [oval(-0.222, 0.6, 0.012, 0.016), oval(-0.21, 0.4, 0.014, 0.018), oval(-0.262, 1.0, 0.008, 0.013), oval(-0.305, 1.2, 0.007, 0.011), ...Array.from({ length: 15 }, (_, i) => 0.7 - i * 0.1).filter(x => x < 0.72 && Math.abs(x + 0.21) > 0.26).map(x => oval(x, 0.3095, 0.005, 0.0022)), ...[0.46, 0.1, -0.52].map(x => oval(x, 0.262, 0.008, 0.008))]
const covered: Field = (x, y) => Math.min(polySD(SIDE.frontDoor, x, y), polySD(SIDE.rearDoor, x, y))
/** Upright ribs pressed into the quarter inner. Honda's picture shows such ribs; their places are EST. */
const RIBS = [[-1.3, 0.72, 0.86], [-1.37, 0.7, 0.86], [-1.53, 0.62, 0.84]]
const rib: Field = (x, y) => Math.min(...RIBS.map(([rx, a, b]) => Math.hypot(x - rx, Math.max(a - y, 0, y - b)) - 0.011))
/** `round`: how many of the first holes show with a door open and get a finer edge. */
const pierce = (m: Mesh, holes: Field[], round = 0) => { for (const [i, h] of holes.entries()) m = cut(crease(refine(m, (x, y, z) => Math.abs(h(x, y, z)) < (i < round ? 0.014 : 0.007), i < round ? 2 : 1), h, [0.0025]), h).outside; return m }
/** Lower half of the sill: `skin` gives the edge it hangs from, `rows` the section below it, both as [z, y]. */
function strip(from: (x: number) => [number, number], section: [number, number][], out: number): Mesh {
  const m: Mesh = { p: [], n: [], i: [] }, N = 84
  for (let k = 0; k <= N; k++) {
    const x = SILL.front + ((SILL.rear - SILL.front) * k) / N, notch = Math.min(...SILL.jack.map(j => Math.abs(x - j))) < 0.032 ? 0.005 : 0
    ;[from(x), ...section].forEach(([z, y], j) => { m.p.push(x, j > section.length - 1 ? y + notch : y, z); m.n.push(0, 0, out) })
  }
  const w = section.length + 1
  for (let k = 0; k < N; k++) for (let j = 0; j < w - 1; j++) { const a = k * w + j, b = a + w; out > 0 ? m.i.push(a, a + 1, b, b, a + 1, b + 1) : m.i.push(a, b, a + 1, b, b + 1, a + 1) }
  return m
}
const under = (y: number, depth: Field, most = 9) => (x: number): [number, number] => { const z = sideZ(x, y), n = normalAt(x, y, z), d = depth(x, y, z); return [Math.min(most, z - n[2] * d), y - n[1] * d] }
export function buildSide() {
  let m = cut(buildSkin(0.029), (x, y, z) => Math.max(region(x, y, z) - 0.03, 0.4 - z)).inside
  m = cut(refine(m, (x, y) => x > 0.2 && y > 0.86, 1), region).inside
  for (const f of ridges) m = crease(m, f, [0])
  let folds = crease(m, edge, [FLANGE, FLANGE + WALL * 0.5, FLANGE + WALL])
  folds = crease(folds, screen, [0.026, 0.034])
  folds = crease(folds, (_, y, z) => (y < 1.28 ? 1 : z), [0.492, 0.5, 0.515])
  // rounder bends only where an open door shows them
  const seen: Field = (x, y, z) => (covered(x, y, z) < 0 && y > 0.4 && y < 1.0 ? edge(x, y, z) : 1), bends = crease(folds, seen, [FLANGE + WALL * 0.25, FLANGE + WALL * 0.75])
  const outer = flatten(fit(form(pierce(crease(refine(crease(bends, covered, [-0.002, 0.004, 0.01]), (x, y, z) => padEdge(x, y, z) < 0.019, 1), padEdge, [0.001, 0.005, 0.011, 0.016]), OUTER_HOLES, 4), outerDepth), 0.0012)), shaped = crease(crease(refine(folds, (x, y) => x < -0.98 && Math.min(Math.abs(PILLAR(x, y, 0) + 0.007), Math.abs(BAND(x, y, 0) + 0.011), Math.abs(BOSS(x, y, 0) + 0.025) - 0.025) < 0.004, 1), PILLAR, [-0.014, 0]), BAND, [-0.022, 0]), ribbed = crease(refine(crease(shaped, BOSS, [-0.055, -0.028, 0]), (x, y, z) => Math.abs(rib(x, y, z)) < 0.008, 1), rib, [-0.006, 0]), inner = fit(form(pierce(ribbed, INNER_HOLES), (x, y, z) => innerDepth(x, y, z) - 0.006 * ss(0, -0.006, rib(x, y, z))))
  const o = split(outer), n = split(inner), T = SILL
  // the painted sill trim reaches in to z 0.7345 outside it
  for (const m of [o.sill, o.aPost]) for (let k = 0; k < m.p.length; k += 3) if (m.p[k + 1] < 0.345) m.p[k + 2] = Math.min(m.p[k + 2], SILL.outer)
  // below the door seal the two halves of the sill are plain folded sheets that meet in the pinch flange
  o.sill = join(cut(o.sill, (x, y) => 0.24 - y).inside, strip(under(0.245, outerDepth, T.outer), [[0.7285, 0.225], [T.pinch + 0.0016, T.seam], [T.pinch + 0.0016, T.low + 0.006], [T.pinch + 0.0016, T.low]], 1))
  n.sill = join(cut(n.sill, (x, y) => 0.348 - y).inside, strip(under(0.349, innerDepth), [[T.inner + 0.012, T.top + 0.006], [T.inner + 0.003, T.top], [T.inner, T.top - 0.012], [T.inner, T.floor + 0.008], [T.inner + 0.004, T.floor], [T.pinch - 0.008, T.seam + 0.003], [T.pinch, T.seam - 0.003], [T.pinch, T.low + 0.006], [T.pinch, T.low]], -1))
  const pinch = weldRow([T.front - 0.03, T.low + 0.008, T.pinch + 0.0016], [T.rear + 0.03, T.low + 0.008, T.pinch + 0.0016], [0, 0, 1])
  const welds = [...pinch, ...weldLine(m, FLANGE / 2, 0.045).map(({ at, n }) => { const q = fit(form({ p: at, n, i: [] }, (x, y, z) => outerDepth(x, y, z) - 0.0003), 0.0015); return { at: q.p as V3, n } })]
  // round plugs in the sill's flat underside, 36 mm across
  let plugs: Mesh = { p: [], n: [], i: [] }
  for (const x of SILL.plugs) { const z = (T.inner + T.pinch) / 2 - 0.003, q: Mesh = { p: [x, T.floor - 0.004, z], n: [0, -1, 0], i: [] }, N = 20; for (const [r, d] of [[0.012, 0.004], [0.0165, 0.0026], [0.018, 0.0004]]) for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI; q.p.push(x + Math.cos(a) * r, T.floor - d, z + Math.sin(a) * r); q.n.push(0, -1, 0) }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; q.i.push(0, 1 + i, 1 + j); for (let k = 0; k < 2; k++) { const a = 1 + k * N + i, b = 1 + k * N + j; q.i.push(a, a + N, b, b, a + N, b + N) } } plugs = join(plugs, q) }
  const wall = jambWall(m, q => { const o = flatten(fit(form(q, outerDepth), 0.0012)); for (let k = 0; k < o.p.length; k += 3) { if (o.p[k + 1] < 0.345) o.p[k + 2] = Math.min(o.p[k + 2], SILL.outer); o.p[k + 2] += 0.0004 } return o })
  // the part of the sill that hangs below the painted skirt, for the normal car: drawn like the plain sill's strip (skirtEdge in paint.ts)
  const low = cut(o.sill, (_, y) => y - SILL.skirt)
  // the centre pillar without the ends of the rail's lower edge either side of its top
  // and carried on up to the roof between the two openings
  const width: Field = (x, y) => Math.max(x + 0.2645 + (y - 1.385) * 0.15, -0.3885 - (y - 1.385) * 0.11 - x)
  const post = join(cut(o.bPillar, (x, y) => Math.min(y - 1.33, width(x, y, 0))).inside, cut(o.roofRail, (x, y) => Math.max(width(x, y, 0), y - 1.428)).inside)
  // the part of the quarter that shows round the open rear door; the rest waits for the boot side trims
  const near = cut(o.quarter, (x, y) => Math.max(polySD(SIDE.rearDoor, x, y) - 0.075, y - 1.4))
  return { outer: o, jamb: near.inside, behind: near.outside, inner: n, welds, plugs, post, wall, sillLow: low.inside, sillHigh: low.outside }
}

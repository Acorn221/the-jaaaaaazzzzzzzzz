/**
 * The cylinder head's casting as one solid, so that a cut shows what is inside it. Millimetres, leaned engine axes; built off the page's thread.
 * PAPER: the section comes from Fig. 4 of Honda's L13A paper: the oil chamber's walls and floor, the water jacket between the valves, the one above the exhaust port, the two low ones
 * beside the chamber with their openings into the block, and the ports. PHOTO (valve cover off, research/docs-ecu.md, "m4"): rear plug tubes and bolt bosses stand in the oil chamber.
 * INFERRED: how the jackets run along the engine. They are carried through at the same section and kept clear of ports, plugs, guides and bolts, as a real core has to be.
 * No source shows the oil return holes, so there are none.
 */
import * as THREE from 'three'
import type { V2 } from '../../geo/mech'
import { VG } from '../../sim/kinematics'
import { ENGINE } from '../../data/spec'
import { ROOF, VALVE_Z, roofAt } from './chamber'
import { CX, CZ, DK, HEAD, OX, PLUG } from './dims'

type P3 = [number, number, number]
const { min, max, hypot, abs, sin, cos } = Math
/** Distance to a closed outline, negative inside. */
function sd(p: V2[], x: number, y: number) {
  let d = 1e9, inside = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const ax = p[j][0], ay = p[j][1], ex = p[i][0] - ax, ey = p[i][1] - ay, wx = x - ax, wy = y - ay, t = max(0, min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)))
    d = min(d, hypot(wx - ex * t, wy - ey * t)); if (ay > y !== p[i][1] > y && x < (ex * (y - ay)) / ey + ax) inside = !inside
  }
  return inside ? -d : d
}
// Section, x from the bore axis and y from the deck [PAPER]
const BASE: V2[] = [[-74.3, 0.6], [77.7, 0.6], [77.7, 20], [96.7, 24], [96.7, 74], [74, 76], [73.7, HEAD], [-70.3, HEAD], [-70.3, 76], [-93.3, 74], [-93.3, 24], [-74.3, 20]]
const OIL: V2[] = [[-64.5, 130], [-64.5, 66], [-60, 63], [-49, 63], [-46, 68], [-22, 68], [-17, 59], [20, 58], [25, 68], [48, 68], [51, 57], [62, 56], [67, 62], [68.5, 130]]
const JACKETS: V2[][] = [
  [[-14, 53], [17, 53], [18.5, 48], [12, 29], [4, 20.5], [-2, 20.5], [-8, 29], [-15.5, 48]], // between the valves
  [[-55, 57], [-39, 57], [-35, 46], [-57, 50]], // above the exhaust port
  [[-77, 16], [-60, 15], [-33, 9.5], [-33, 7], [-77, 7]], // low, exhaust side
  [[38, 12], [52, 18.5], [76, 16], [76, 7], [42, 7]], // low, intake side
]
/** Openings into the block: x, half width [PAPER] */
const FEET: V2[] = [[-46, 5], [49, 5]]
export const HEADBOLT_X = 58
const BOLT_Z = [-158, -80, 0, 80, 158]
const SP = sin(PLUG.tilt), CP = cos(PLUG.tilt), HV = ENGINE.valveHalfAngle
/** Middle line of a port, from the valve to the flange, as in castingShapes.ts */
const portLine = (s: 1 | -1) => { const sx = CX - OX + s * (VG.tip[0] * 1000 - VG.valveLength * 1000 * sin(HV)); return new THREE.CatmullRomCurve3(([[sx, 9, -s * VALVE_Z], [sx + s * 5, 20, -s * VALVE_Z], [CX - OX + s * 48, s > 0 ? 38 : 33, -s * 6], [CX - OX + s * 98, s > 0 ? 42.5 : 37, -s * 6]] as P3[]).map(p => new THREE.Vector3(...p)), false, 'centripetal').getSpacedPoints(26).map(p => p.toArray() as P3) }
const PORTS = ([1, -1] as const).map(s => ({ s, p: portLine(s), r: s > 0 ? 14 : 12.5 }))
/** Distance from one cylinder's features; z from its bore axis */
function local(x: number, y: number, z: number) {
  let port = 1e9, plug = 1e9, guide = 1e9, seat = 1e9
  for (const { s, p, r } of PORTS) for (const q of p) port = min(port, hypot(x - q[0], y - q[1], z - q[2]) - r)
  for (const s of [1, -1]) {
    const X = x * s - PLUG.x, Y = y - PLUG.y, t = Y * CP + X * SP, d = hypot(X * CP - Y * SP, z - s * PLUG.z)
    plug = min(plug, max(d - (t > 27 ? 11.6 : 7.2), -t - 6))
    const vx = (x - (CX - OX)) * s - VG.tip[0] * 1000, vy = VG.tip[1] * 1000 - y, a = vy * cos(HV) - vx * sin(HV), e = hypot(vx * cos(HV) + vy * sin(HV), z + s * VALVE_Z) // along the valve from its tip, and off its axis
    guide = min(guide, max(e - 5, a - 88)); seat = min(seat, max(e - 15.5, 48.4 - a))
  }
  return { port, plug, guide, seat }
}
type Near = ReturnType<typeof local>
/** Metal where negative. `near` gives one cylinder's features; all four are alike, so the mesher can look them up. */
function field(x: number, y: number, z: number, base: number, oil: number, jacket: number, near: (dz: number) => Near) {
  let c = CZ[0]; for (const q of CZ) if (abs(z - q) < abs(z - c)) c = q
  // the neighbours' features may reach over the half way line
  const L = near(z - c), n = z > c ? c + 80 : c - 80, N = abs(n) <= 120.5 ? near(z - n) : null
  const port = min(L.port, N?.port ?? 1e9), plug = min(L.plug, N?.plug ?? 1e9), guide = min(L.guide, N?.guide ?? 1e9), seat = min(L.seat, N?.seat ?? 1e9)
  let bolt = 1e9; for (const b of BOLT_Z) bolt = min(bolt, hypot(abs(x - (CX - OX)) - HEADBOLT_X, z - b))
  const r = hypot(x, z - c), ends = abs(z) - 170
  let f = max(base, ends, y < 24 || y > 76 ? -999 : -158 - z)
  // oil chamber, less the spring seats, plug tubes and bolt columns that stand in it
  const stand = min(seat, plug - 2.4, max(bolt - 11, y - 100)), space = max(oil, abs(z) - 163.5)
  f = max(f, -max(space, -stand))
  // water
  const roof = r < 46 ? roofAt(x, z - c) + 8 - y : -99
  let j = max(jacket, abs(z) - 153, 4 - port, 4 - plug, 4.5 - guide, 9.5 - bolt, roof)
  for (const [q, w] of FEET) for (const k of [-22, 22]) j = min(j, max(hypot(x - q, z - c - k) - w, y - 11, 9.5 - bolt))
  f = max(f, -j)
  // chain end: a lower face inside the case's rail, with the camshaft's bearing standing out of it [EST depth]
  if (z > 150) f = max(f, -max(abs(x - 1) - 60, y - 110, 166.5 - z, 31 - hypot(x - (CX - OX), y - VG.cam[1] * 1000)))
  // ports, plug holes, guide bores, bolt holes, the camshaft's end bearings and the combustion chamber
  const cam = z > 150 || z < -150 ? 24 - hypot(x - (CX - OX), y - VG.cam[1] * 1000) : -99
  return max(f, cam, -port, -plug, -guide, 5.4 - bolt, r < ROOF.bore + 5 ? min(ROOF.bore + 4 - r, roofAt(x, z - c) + 3 - y) : -99)
}
/** Surface nets over the field: one vertex per crossed cell, with the field's own slope as its normal. */
export function headCore(): THREE.BufferGeometry {
  const H = 80 / 28, x0 = OX - 97.4, y0 = -4.5, z0 = -174, nx = 71, ny = 47, nz = 123, sx = nx, sy = nx * ny, v = new Float32Array(nx * ny * nz)
  const seen: Near[] = [] // by slice from the bore centre; the grid repeats every 80 mm
  const B = new Float32Array(sy), O = new Float32Array(sy), J = new Float32Array(sy)
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * H - OX, y = y0 + j * H, q = j * sx + i; B[q] = sd(BASE, x, y); O[q] = sd(OIL, x, y); J[q] = min(...JACKETS.map(p => sd(p, x, y))) }
  for (let k = 0; k < nz; k++) for (let q = 0; q < sy; q++) v[k * sy + q] = B[q] > H * 2 ? B[q] : field(x0 + (q % sx) * H - OX, y0 + ((q / sx) | 0) * H, z0 + k * H, B[q], O[q], J[q], dz => { const e = Math.round(dz / H + 60) * sy + q; return (seen[e] ??= local(x0 + (q % sx) * H - OX, y0 + ((q / sx) | 0) * H, dz)) })
  const id = new Int32Array(v.length).fill(-1), P: number[] = [], N: number[] = [], I: number[] = [], C = [0, 1, sx, sx + 1, sy, sy + 1, sy + sx, sy + sx + 1], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const a = k * sy + j * sx + i, w = C.map(c => v[a + c]); let m = 0; for (let c = 0; c < 8; c++) if (w[c] < 0) m |= 1 << c
    if (m === 0 || m === 255) continue
    let X = 0, Y = 0, Z = 0, n = 0
    for (const [p, q] of E) if (w[p] < 0 !== w[q] < 0) { const t = w[p] / (w[p] - w[q]); X += (p & 1) + ((q & 1) - (p & 1)) * t; Y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t; Z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++ }
    id[a] = P.length / 3; P.push(x0 + (i + X / n) * H, DK + y0 + (j + Y / n) * H, z0 + (k + Z / n) * H)
    const g: P3 = [w[1] + w[3] + w[5] + w[7] - w[0] - w[2] - w[4] - w[6], w[2] + w[3] + w[6] + w[7] - w[0] - w[1] - w[4] - w[5], w[4] + w[5] + w[6] + w[7] - w[0] - w[1] - w[2] - w[3]], l = hypot(...g) || 1; N.push(g[0] / l, g[1] / l, g[2] / l)
  }
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => { if (min(a, b, c, d) < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d) }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = k * sy + j * sx + i, s = v[a] < 0
    if (s !== v[a + 1] < 0) quad(id[a - sx - sy], id[a - sy], id[a], id[a - sx], !s)
    if (s !== v[a + sx] < 0) quad(id[a - 1 - sy], id[a - 1], id[a], id[a - sy], !s)
    if (s !== v[a + sy] < 0) quad(id[a - 1 - sx], id[a - sx], id[a], id[a - 1], !s) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g
}

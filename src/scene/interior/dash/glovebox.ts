/**
 * Glovebox: a lid hinged at its foot, and a separate inner box clipped into the dash behind it. Car axes, metres.
 * DRAWING: Honda workshop manual, European Jazz 2002 to 2005 edition, "Inner Glove Box" (six clips; a rib on the back goes into a holder on the
 * beam behind the dash), "Glove Box Lid" (two bolts at the foot; a curved stay with a rubber stop at each end) and "Dust and Pollen Filter";
 * mirrored for right-hand drive as it states. This car's parts list has the same pieces: lid 77510-SAA-003, inner box 77515-SAA-003,
 * stay 77511-SAA-003, stops 77506 and 77507-SAA-003, striker 77541-SAA-000. PHOTO: the lid's outline and curve (form.ts).
 * EST: everything behind the lid: depths, wall lines, the stays' radius and how far the lid opens, read off the drawings by eye.
 */
import * as THREE from 'three'
import { cyl, merge, rbox, tube } from '../../chassis/geo'
import type { P2 } from './anchors'
import { grid, latchHole } from './build'
import { LATCH } from './latch'
import { deep, HINGE, LOW, OUT } from './gloveAt'
import { clamp, face, FACE_ROWS, lerp, rowAt, shade, ss, type V3 } from './form'
import { leftEdge } from './surround'

type G = THREE.BufferGeometry
/** Inner end of the lid: along the grey panel's edge, then on down, clear of the heater knob beside it. EST below the grey panel */
const inner = (y: number) => lerp(-0.1135, leftEdge(Math.max(y, 0.7805)) - 0.0015, ss(0.7705, 0.7815, y))
const TOP_ROW = 0.24, BAR = 0.862, FLOOR_ROW = 9.75
/** A piece that follows the face between two rows and two ends, `d` behind it. */
const skin = (v0: number, v1: number, n: number, za: (y: number) => number, zb: (y: number) => number, cols: number, d: number, turn = 0) => {
  const rows: V3[][] = [], row = (v: number, e: number) => { const y = face(v, -0.15)[1], a = za(y), b = zb(y), r: V3[] = []; if (turn) r.push(deep(v, a, d + Math.max(e, turn))); for (let j = 0; j <= cols; j++) r.push(deep(v, lerp(a, b, j / cols), d + e)); if (turn) r.push(deep(v, b, d + Math.max(e, turn))); rows.push(r) }
  if (turn) row(v0, turn); for (let i = 0; i <= n; i++) row(lerp(v0, v1, i / n), 0); if (turn) row(v1, turn); return grid(rows, true)
}
const R = 0.108
/** A point on a circle round the hinge at a distance across; the angle is 0 straight up and grows towards the windscreen. */
const round = (z: number, r: number, a: number): V3 => { const t = (z - HINGE.at.z) / HINGE.axis.z; return [HINGE.at.x + HINGE.axis.x * t + r * Math.sin(a), HINGE.at.y + HINGE.axis.y * t + r * Math.cos(a), z] }

function lid() {
  const outer = shade(skin(TOP_ROW, FACE_ROWS, 46, () => OUT, inner, 34, 0, 0.0125)), a = () => OUT + 0.0008, b = (y: number) => inner(y) - 0.0008
  const stays: G[] = [], stops: G[] = []
  // the hinge line slopes a little, so they drift 7 mm towards the door as the lid comes down
  for (const z of [-0.5525, -0.1605]) {
    // it grows out of the lid's inner face
    let a = -0.3; while (a > -1 && round(z, R, a)[0] - face(rowAt(round(z, R, a)[1], z), z)[0] > 0.016) a -= 0.01
    const rows: V3[][] = []; for (let i = 0; i <= 26; i++) { const t = lerp(a, 1.02, i / 26); rows.push(([[-0.0035, -0.003], [0.0035, -0.003], [0.0035, 0.003], [-0.0035, 0.003], [-0.0035, -0.003]] as P2[]).map(([w, h]) => round(z + w, R + h, t))) }
    stays.push(grid(rows)); const e = round(z, R - 0.001, 1.04); stops.push(rbox(0.011, 0.017, 0.009, 0.0025, 2).rotateZ(-1.04).translate(...e))
  }
  // catch behind the handle
  const c = deep(rowAt(0.944, LATCH.z), LATCH.z, 0.0125); stays.push(rbox(0.02, 0.012, 0.03, 0.002, 2).translate(c[0] + 0.004, c[1] - 0.004, c[2]))
  return { outer, inner: skin(TOP_ROW, 10.55, 34, a, b, 12, 0.0125), stays: merge(stays), stops: merge(stops), latch: { ...latchHole(), ...bridge() } }
}
/** The handle: a bridge level with the lid across the middle of the recess, and the lever beside it in the left opening. PHOTO */
function bridge() {
  const patch = (z0: number, z1: number, half: number, out: number, n: number) => { const rows: V3[][] = [], on = (y: number, z: number, d: number): V3 => deep(rowAt(y, z), z, -d); for (let i = -1; i <= 9; i++) { const y = LATCH.y + half * lerp(1, -1, clamp(i / 8)), e = i < 0 || i > 8 ? out - 0.006 : out; rows.push([on(y, z0, out - 0.012), ...Array.from({ length: n + 1 }, (_, k) => on(y, lerp(z0, z1, k / n), e)), on(y, z1, out - 0.012)]) } return grid(rows, true) }
  const z = LATCH.z; return { bridge: shade(patch(z - 0.0152, z + 0.0242, 0.0116, 0.0022, 6)), lever: patch(z - 0.0262, z - 0.0164, 0.0088, 0.0016, 3) }
}
/** Little light gets in here, so surfaces darken with their depth behind the lid. EST */
const dim = (g: G) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const y = clamp(p.getY(i), 0.735, 0.955), z = clamp(p.getZ(i), -0.56, 0); c.fill(lerp(1, 0.3, ss(0.015, 0.15, p.getX(i) - face(rowAt(y, z), z)[0])), i * 3, i * 3 + 3) } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g }
/** What stays in the dash: a shallow shelf behind the top of the lid, the bar under it, the sides, and the piece under the grey panel's corner. */
function frame() {
  const zs = Array.from({ length: 15 }, (_, i) => i / 14), end = (y: number) => inner(y) - 0.0025, across = (f: (z: number) => V3, y: number) => zs.map(t => f(lerp(OUT - 0.001, end(y), t))), bar = (z: number) => rowAt(BAR, z)
  const shelf = grid([
    across(z => deep(0.03, z, 0.0055), 0.96),     across(z => deep(0.1, z, 0.0175), 0.95), across(z => { const p = deep(0.1, z, 0.0175); return [p[0] + 0.03, p[1] - 0.004, z] }, 0.95), across(z => [0.745, 0.93, z], 0.93), across(z => [0.752, 0.915, z], 0.92), across(z => [0.752, 0.876, z], 0.88), across(z => [0.744, 0.867, z], 0.87),
    across(z => { const p = deep(bar(z), z, 0.02); return [p[0], 0.8625, z] }, BAR), across(z => { const p = deep(bar(z), z, 0.0165); return [p[0], 0.86, z] }, BAR), across(z => deep(rowAt(0.848, z), z, 0.0165), 0.848), across(z => { const p = deep(rowAt(0.848, z), z, 0.0165); return [p[0] + 0.022, 0.8455, z] }, 0.848)])
  // a wall at each end: as deep as the shelf above the bar, a narrow edge below it
  const wall = (z: (y: number) => number, near: number) => grid(Array.from({ length: 27 }, (_, i) => { const v = lerp(TOP_ROW, 10.4, i / 26), y0 = face(v, -0.15)[1], q = z(y0), p = deep(v, q, near), x1 = lerp(p[0] + 0.075, 0.752, ss(0.846, 0.852, p[1])); return [[p[0], p[1], q], [lerp(p[0], x1, 0.5), p[1], q], [x1, p[1], q]] as V3[] }))
  // the dark piece between the lid's foot and the heater knob stays put
  const foot = shade(skin(rowAt(0.7745, -0.09), FACE_ROWS, 16, () => -0.112, () => LOW, 4, 0, 0.012))
  // loop that the catch hooks over, and the holder on the beam for the box's rib
  const s = LATCH.z, loop = merge([tube([[0.742, 0.932, s - 0.012], [0.71, 0.93, s - 0.012], [0.707, 0.93, s], [0.71, 0.93, s + 0.012], [0.742, 0.932, s + 0.012]], 0.0022, 24, 8), rbox(0.003, 0.014, 0.05, 0.001, 1).translate(0.7455, 0.932, s)])
  const holder = merge([-0.0075, 0.0075].map(d => rbox(0.016, 0.014, 0.003, 0.001, 1).translate(0.777, 0.8405, s + d)).concat(rbox(0.016, 0.003, 0.018, 0.001, 1).translate(0.777, 0.8465, s)))
  // seen from above when the inner box is out: the dark top side of the roof over the shelf below
  const under = grid([[0.0015, 0.0014], [0.012, 0.0022], [0.06, 0.0042], [0.18, 0.0075]].map(([a, b]) => [-0.5625, -0.51, -0.468, -0.45, -0.4, -0.35, -0.3, -0.25, -0.2, -0.17, -0.155, -0.116].map(z => { const [x, y] = face(FACE_ROWS, Math.min(-0.2, z)); return [Math.min(x + a, z < -0.46 ? 0.763 : lerp(0.86, 0.78, ss(-0.2, -0.155, z))), y + b, z] as V3 })))
  return { under, body: dim(merge([shelf, wall(() => OUT - 0.001, 0.0135), wall(end, 0.0145)])), foot, metal: merge([loop, holder]) }
}
/** The inner box: an open tub with a lip, a little narrower at the back. */
export const BOX = { z0: -0.538, z1: -0.178, top: 0.8385, back: 0.768 }
function box() {
  const { z0, z1, top, back } = BOX, floor = (z: number) => deep(FLOOR_ROW, z, 0.021)[1] + 0.001, n = 10, m = 16
  const ring = (g: number, x: (y: number, z: number) => number, k: number): V3[] => { // round the opening: along the top, down one end, along the floor, up the other
    const a = lerp(z0, -0.505, k) - g, b = lerp(z1, -0.19, k) + g, hi = top + g - 0.004 * k, lo = (z: number) => floor(z) - g + 0.004 * k, p: P2[] = [], c = 0.02
    const side = (z: number, s: number, rev: boolean) => { const q = Array.from({ length: n + 1 }, (_, i) => { const u = i / n, e = Math.min(u, 1 - u) * (hi - lo(z)); return [z + s * c * (1 - Math.sqrt(clamp(1 - (1 - Math.min(1, e / c)) ** 2))), lerp(hi, lo(z), u)] as P2 }); return rev ? q.reverse() : q }
    for (let i = 0; i < m; i++) p.push([lerp(a + c, b - c, i / m), hi]); p.push(...side(b, -1, false)); for (let i = 1; i < m; i++) { const z = lerp(b - c, a + c, i / m); p.push([z, lo(z)]) } p.push(...side(a, 1, true)); p.push(p[0])
    return p.map(([z, y]) => [x(y, z), y, z] as V3)
  }
  const front = (y: number, z: number) => deep(rowAt(clamp(y, 0.735, 0.95), z), z, 0.0175)[0]
  const r0 = ring(0.0035, (y, z) => front(y, z) + 0.004, 0), r1 = ring(0.0035, front, 0), r2 = ring(-0.001, front, 0), r3 = ring(-0.003, (y, z) => front(y, z) + 0.004, 0), deepR = (k: number) => ring(-0.003, (y, z) => lerp(front(y, z), back, k), k), last = deepR(1), cx = (z0 + z1) / 2
  const g = grid([r0, r1, r2, r3, deepR(0.35), deepR(0.7), deepR(0.96), ...[1, 0.75].map(k => last.map(([x, y, z]) => [x, lerp(0.79, y, k), lerp(cx, z, k)] as V3)), last.map(() => [back, 0.79, cx] as V3)], true)
  const clips: G[] = []
  for (const z of [-0.5, -0.355, -0.21]) for (const y of [top + 0.001, 0]) { const q = y || floor(z) - 0.001, x = front(q, z); clips.push(rbox(0.014, 0.0035, 0.007, 0.001, 1).translate(x + 0.011, q, z), rbox(0.005, 0.0055, 0.009, 0.0012, 1).translate(x + 0.012, q, z)) }
  return { tub: dim(g), clips: merge(clips), rib: rbox(0.026, 0.009, 0.004, 0.001, 1).translate(back - 0.004, top - 0.001, LATCH.z) }
}
export const buildGlovebox = () => ({ lid: lid(), frame: frame(), box: box() })

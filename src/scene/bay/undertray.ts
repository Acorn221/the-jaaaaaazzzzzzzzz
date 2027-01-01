/**
 * Undertray: Honda's "Shield, front splash" (74111-SAA-J00 in the parts list for a 1.4 SE from 2008) and the floor plates of the front arch liners beside it.
 * PHOTO  = NHTSA test 5664, photo 26: a 2007 US Fit from below, with a solved camera (scratch docs-body, shot-chassis/cam/under.py). Plan positions are good to
 *          about 10 mm for that car. Its shield is another part number (74111-SLN-A00) and its engine a 1.5 with an automatic gearbox, so the edge of the opening may differ on a UK car.
 * MANUAL = Honda workshop manual, European Jazz: Front Inner Fender Replacement (26234602KBAD01) and Front Bumper Removal (13415011KDAD01). They draw the same shield on a
 *          European car: under the radiator, joined to the bumper and the arch liners, with an upright side hooked in at each front corner.
 * PARTS  = Honda's drawing of the 2008 US part: one moulding, ribbed, open behind, with an upright at each side.
 * EST    = heights (no source gives them), depth of the pressings, shape of the uprights.
 */
import * as THREE from 'three'
import { polySD, refine, round, cut, flange, toGeometry, type Mesh } from '../../geo/body'
import { cyl, merge, rbox } from '../chassis/geo'
import type { V3 } from './layout'
import { sheet } from './sheet'

type P2 = [number, number]
const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)
const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const lines = (p: P2[], v: number) => { let i = 0; while (i < p.length - 2 && v > p[i + 1][0]) i++; const t = Math.min(1, Math.max(0, (v - p[i][0]) / (p[i + 1][0] - p[i][0]))); return p[i][1] + (p[i + 1][1] - p[i][1]) * t }

/** Underside of the bumper's black lip, which ends at x 1.72 (geo/body.ts, LIP.back). The shield lies on top of it. */
export const lipY = (z: number) => lines([[0, 0.201], [0.2, 0.2], [0.3, 0.198], [0.4, 0.197], [0.5, 0.197], [0.6, 0.201], [0.76, 0.214]], Math.abs(z))
const FLAT = 0.1935
/** Height of the shield at a point (EST): flat under the car, up on to the bumper's lip in front, and rising at the ends of the arms towards the subframe. */
export const trayY = (x: number, z: number) => FLAT + (lipY(z) + 0.0035 - FLAT) * ss(1.692, 1.722, x) + 0.02 * ss(1.42, 1.265, x)

/** PHOTO: outline, [x, z], from the left end of the front edge round by the front, the right arm, the opening and the left arm. */
export const OUTLINE: P2[] = [
  [1.739, -0.468], [1.754, -0.447], [1.789, -0.4], [1.803, -0.27], [1.808, 0], [1.8, 0.283], [1.781, 0.411], [1.754, 0.447], [1.739, 0.468], // front edge
  [1.6, 0.465], [1.588, 0.438], [1.47, 0.44], [1.28, 0.444], [1.297, 0.405], [1.295, 0.365], [1.272, 0.318], [1.245, 0.29], [1.262, 0.27], // right arm
  [1.31, 0.296], [1.333, 0.334], [1.362, 0.369], /* 8 to 12 mm further out than on that car, clear of this engine's oil pan */ [1.518, 0.371], [1.548, 0.355], [1.566, 0.33], [1.578, 0.185], [1.655, 0.171], [1.662, 0.1], [1.665, 0.02], // opening
  [1.637, -0.005], [1.637, -0.11], [1.625, -0.157], [1.59, -0.274], [1.564, -0.332], [1.535, -0.352], [1.486, -0.362], [1.372, -0.36], [1.345, -0.32], [1.322, -0.279], // opening, left
  [1.265, -0.268], [1.246, -0.288], [1.272, -0.318], [1.299, -0.366], [1.297, -0.405], [1.28, -0.444], [1.47, -0.436], [1.588, -0.43], [1.6, -0.465], // left arm
]
/** PHOTO: hole under the radiator's left side: x from, to, z from, to. On that car the radiator's drain plug shows through it. */
export const DRAIN = [1.655, 1.722, -0.304, -0.204] as const
/** PHOTO: shallow panels pressed upwards into the floor: x from, to, z from, to. Their depth is EST. */
const PANELS = [[1.597, 1.712, -0.447, -0.396], [1.603, 1.737, -0.369, -0.321], [1.651, 1.786, -0.167, -0.12], [1.651, 1.763, -0.066, -0.021], [1.685, 1.763, 0.031, 0.081], [1.683, 1.77, 0.131, 0.178], [1.602, 1.745, 0.232, 0.28], [1.597, 1.712, 0.334, 0.379], [1.592, 1.7, 0.404, 0.446]]
/** PHOTO: small holes that let water out, [x, z, radius], and two slits beside the arch liners. */
const HOLES = [[1.537, -0.385, 0.004], [1.609, -0.297, 0.004], [1.659, -0.095, 0.004], [1.731, -0.113, 0.002], [1.532, 0.394, 0.004], [1.595, 0.307, 0.004], [1.686, 0.106, 0.004], [1.713, 0.437, 0.0035]]
const SLITS = [[1.608, -0.454, 0.006, 0.002], [1.606, 0.456, 0.006, 0.002]]
const box = (x: number, z: number, [a, b, c, d]: readonly number[]) => Math.max(a - x, x - b, c - z, z - d)
const outline = round(OUTLINE, 0.018, 4), drain = round([[DRAIN[0], DRAIN[2]], [DRAIN[1], DRAIN[2]], [DRAIN[1], DRAIN[3]], [DRAIN[0], DRAIN[3]]], 0.006, 3)
const press = (x: number, z: number) => { let h = 0; for (const p of PANELS) h = Math.max(h, 1 - ss(-0.006, 0, box(x, z, p))); return h * 0.0045 }
export const surfaceY = (x: number, z: number) => trayY(x, z) + press(x, z)
/** PHOTO: from below, the arms end at the front edge of the subframe, which covers them. Edge measured on the model, plus 1.5 mm. */
const subframe = (z: number) => 0.0015 + lines([[0, 1.273], [0.28, 1.271], [0.32, 1.269], [0.36, 1.268], [0.4, 1.263], [0.45, 1.26]], Math.abs(z))
const field = (x: number, _: number, z: number) => {
  let d = Math.max(polySD(outline, x, z), -polySD(drain, x, z), subframe(z) - x)
  for (const [a, b, r] of HOLES) d = Math.max(d, r - Math.hypot(x - a, z - b))
  for (const [a, b, h, w] of SLITS) d = Math.max(d, -Math.max(Math.abs(x - a) - h, Math.abs(z - b) - w))
  return d
}
/** Sheet over a rectangle of the plan with its normals facing down, `y` high. */
function plan(x0: number, x1: number, z0: number, z1: number, step: number, y: (x: number, z: number) => number): Mesh {
  const nx = Math.ceil((x1 - x0) / step), nz = Math.ceil((z1 - z0) / step), m: Mesh = { p: [], n: [], i: [] }, e = 0.001
  for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) {
    const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, a = (y(x + e, z) - y(x - e, z)) / (2 * e), b = (y(x, z + e) - y(x, z - e)) / (2 * e), l = Math.hypot(a, 1, b)
    m.p.push(x, y(x, z), z); m.n.push(a / l, -1 / l, b / l)
    if (i && j) { const k = i * (nz + 1) + j, q = k - nz - 1; m.i.push(q - 1, q, k, q - 1, k, k - 1) }
  }
  return m
}
const small = (list: number[][], pad: number) => (x: number, _: number, z: number) => list.some(h => Math.hypot(x - h[0], z - h[1]) < pad)

/** The shield: floor with a turned-up edge, and the uprights that stand between the engine bay and the arches. */
export function shield() {
  const grid = refine(plan(1.24, 1.812, -0.472, 0.472, 0.0095, surfaceY), small([...HOLES, ...SLITS], 0.014), 2)
  // upright (MANUAL and PARTS for its presence, shape EST): out from the arm's edge, then up inside the arch liner's wall to just below the side rail
  const top = (x: number) => Math.min(0.398, 0.312 + Math.sqrt(Math.max(0, 0.352 ** 2 - (x - 1.226) ** 2)) - 0.004), arm = (x: number) => lines([[1.28, 0.442], [1.47, 0.437], [1.588, 0.433]], x)
  const side = (s: number) => sheet(range(1.345, 1.575, 24).map((x): V3[] => { const a = arm(x), y = trayY(x, a), h = Math.max(y + 0.05, top(x)); return [[x, y, s * a], [x, y + 0.004, s * (a + 0.003)], [x, y + 0.022, s * 0.4585], [x, y + 0.045, s * 0.465], [x, (y + 0.045 + h) / 2, s * 0.4655], [x, h, s * 0.4655]] }), s < 0)
  const floor = toGeometry(flange(cut(grid, field).inside, 0.0035))
  return merge([floor, side(1), side(-1)])
}

/** PHOTO: floor plate at the front of each arch liner, [x, z]; MANUAL draws the same plate with a hole at each front corner and a row of slots. */
const PLATE: P2[] = [[1.594, 0.7], [1.588, 0.494], [1.592, 0.45], [1.735, 0.45], [1.75, 0.47], [1.75, 0.52], [1.75, 0.606], [1.708, 0.664], [1.64, 0.712]]
const SLOTS = [[1.62, 0.59], [1.618, 0.516], [1.686, 0.587], [1.686, 0.513]], OVAL: P2 = [1.63, 0.655]
export const plateY = (x: number, z: number) => Math.max(0.1985, lipY(z) + 0.0025) + 0.0015 * ss(1.7, 1.72, x)
/** Inner edge of the bumper's painted corner, which lies between y 0.250 and 0.259; measured on the model, plus 3 mm. The plate turns up behind it, so that no light or paint shows past the liner. */
const bumperEdge = (x: number) => lines([[1.57, 0.772], [1.59, 0.7575], [1.61, 0.748], [1.63, 0.743], [1.65, 0.74], [1.67, 0.7345], [1.69, 0.7185], [1.71, 0.701], [1.73, 0.6875]], x)
/** Rows of the turned-up edge, from the plate up: height as a share, x at the rear end, and how far out it has gone. The wall and the rim share them, so they meet without a gap. */
const RISE = [[0, 1.5965, 0], [0.22, 1.588, 0.45], [0.6, 1.5785, 0.8], [1, 1.5735, 1]] as const, RIM_Y = 0.2615
const plateEdge = (x: number) => lines([[1.57, 0.698], [1.594, 0.7], [1.64, 0.711], [1.708, 0.663], [1.72, 0.65]], x) - 0.002
export function linerFloor() {
  const outer = round(PLATE, 0.01, 3)
  const f = (x: number, _: number, z: number) => { let d = polySD(outer, x, z); for (const [a, b] of SLOTS) d = Math.max(d, -Math.max(Math.abs(x - a) - 0.0035, Math.abs(z - b) - 0.0095)); return Math.max(d, 0.0085 - Math.hypot(Math.max(0, Math.abs(x - OVAL[0]) - 0.011), z - OVAL[1])) }
  const m = flange(cut(refine(plan(1.585, 1.756, 0.445, 0.72, 0.009, plateY), small([...SLOTS, OVAL], 0.024), 1), f).inside, 0.003)
  const both = (g: () => THREE.BufferGeometry) => { const a = g().toNonIndexed(), b = a.clone().scale(1, 1, -1); const p = b.attributes.position, n = b.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const q of [p, n]) { const t = [q.getX(i), q.getY(i), q.getZ(i)]; q.setXYZ(i, q.getX(i + 1), q.getY(i + 1), q.getZ(i + 1)); q.setXYZ(i + 1, t[0], t[1], t[2]) } return [a, b] }
  const edge = (x: number, [h, , out]: (typeof RISE)[number]): V3 => { const a = plateEdge(x), y = plateY(x, a); return [x, y + (RIM_Y - y) * h, a + (bumperEdge(x) - a) * out] }
  // the wall that joins the plate to the lower front edge of the liner (radius 0.361 about the arch, y 0.245)
  const wall = () => sheet(range(0, 1, 26).map((k): V3[] => [...RISE].reverse().map((r): V3 => { const [x, y, e] = edge(r[1], r), z = 0.44 + k * (e - 0.44); return [x, r[0] ? y : plateY(x, z), z] })))
  // the outer edge, turned up to the bumper. PHOTO: the liner runs on to the bumper there without a gap; its height is EST
  const rim = () => sheet(range(0, 1, 26).map((k): V3[] => RISE.map(r => edge(r[1] + k * (1.727 - r[1]), r))))
  // PHOTO: folded tabs close the small slot where the plate, the liner and the shield's arm meet, so the slot looks dark; their shape is EST
  const tab = () => sheet([1.574, 1.604, 1.635].map((x): V3[] => [[x, 0.236, 0.395], [x, 0.236, 0.42], [x, 0.236, 0.446]]))
  return merge([...both(() => toGeometry(m)), ...both(wall), ...both(rim), ...both(tab)])
}

/**
 * Fixings underneath, the right-hand one of each pair: [x, z].
 * COUNT: MANUAL gives 2 screws and 2 clips; with the front air spoiler, 6 clips. A UK owner also counts 6 clips and 2 screws. Honda's 2007 US grille sheet gives 2 screws and 4 clips.
 * PLACE: PHOTO, the screw and two clips each side, in the same order as on the US sheet. The place of the last two of the UK car's six clips was not found.
 */
export const UNDER = { screw: [1.752, 0.476] as P2, tab: [1.783, 0.243] as P2, corner: [1.612, 0.69] as P2 }
export type HeadKind = 'clip' | 'screw'
/** Push clip seen from outside, facing -y: flange, then the pin with its slot. */
export const clipHead = () => merge([cyl(0.0092, 0.0018, 28, 0.0098).translate(0, -0.0009, 0), cyl(0.0052, 0.0012, 20, 0.0056).translate(0, -0.0022, 0), rbox(0.0062, 0.0006, 0.0011, 0.0002, 1).translate(0, -0.0029, 0)])
/** Cross-head screw with its fixed washer, facing -y. */
export const screwHead = () => merge([cyl(0.008, 0.0012, 28).translate(0, -0.0006, 0), cyl(0.0048, 0.0026, 24, 0.0054).translate(0, -0.0024, 0), rbox(0.0058, 0.0006, 0.0011, 0.0002, 1).translate(0, -0.0038, 0), rbox(0.0011, 0.0006, 0.0058, 0.0002, 1).translate(0, -0.0038, 0)])
/** Pan head of a self-tapping screw on its washer, facing -y, with a real cross cut into it: for screws looked at from close by. */
export const crossHead = () => {
  const w = 0.00075, l = 0.0029, hole = new THREE.Path([[w, l], [w, w], [l, w], [l, -w], [w, -w], [w, -l], [-w, -l], [-w, -w], [-l, -w], [-l, w], [-w, w], [-w, l]].map(([x, y]) => new THREE.Vector2(x, y)))
  const s = new THREE.Shape(); s.absarc(0, 0, 0.0046, 0, Math.PI * 2); s.holes.push(hole)
  const pan = new THREE.ExtrudeGeometry(s, { depth: 0.0016, bevelEnabled: true, bevelThickness: 0.0007, bevelSize: 0.0006, bevelSegments: 2, curveSegments: 10 })
  return merge([cyl(0.008, 0.0012, 28).translate(0, -0.0006, 0), pan.rotateX(Math.PI / 2).translate(0, -0.0012, 0)])
}
/** Where each head sits, car axes. The tab clips and screws go up through the bumper's lip, so they sit under it. */
export const HEADS: { id: string; kind: HeadKind; at: V3 }[] = [-1, 1].flatMap(s => {
  const n = s < 0 ? 'L' : 'R', on = ([x, z]: P2, y: number): V3 => [x, y, s * z]
  return [
    { id: `tray-screw-${n}`, kind: 'screw' as const, at: on(UNDER.screw, lipY(UNDER.screw[1]) - 0.0004) },
    { id: `tray-tab-${n}`, kind: 'clip' as const, at: on(UNDER.tab, lipY(UNDER.tab[1]) - 0.0004) },
    { id: `tray-corner-${n}`, kind: 'clip' as const, at: on(UNDER.corner, plateY(...UNDER.corner) - 0.0004) },
  ]
})
/** All heads of one kind as one mesh. */
export const heads = (kind: HeadKind) => { const g = kind === 'clip' ? clipHead() : screwHead(); return merge(HEADS.filter(h => h.kind === kind).map(h => g.clone().translate(...h.at))) }
/** A screw or clip head at each place, turned so that it faces `out`. */
export const headsAt = (list: { at: V3; out: V3 }[], kind: HeadKind | 'cross' = 'screw') => { const g = kind === 'clip' ? clipHead() : kind === 'cross' ? crossHead() : screwHead(), q = new THREE.Quaternion(), d = new THREE.Vector3(0, -1, 0); return merge(list.map(f => g.clone().applyQuaternion(q.setFromUnitVectors(d, new THREE.Vector3(...f.out))).translate(...f.at))) }
/** MANUAL: the small tabs under the rear bumper that its two lower clips go through. Size EST. */
export const rearTabs = (list: { at: V3 }[]) => merge(list.map(({ at: [x, y, z] }) => rbox(0.036, 0.003, 0.034, 0.001).translate(x, y + 0.0016, z)))

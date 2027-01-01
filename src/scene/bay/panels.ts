import * as THREE from 'three'
import { ARCHES, cut, FIELDS, join, topY, type Mesh } from '../../geo/body'
import { shelfY } from '../body/bonnetArm'
import { COWL } from '../body/marks'
import { merge, rbox, cyl } from '../chassis/geo'
import { RAIL } from '../frame/rail'
import { BAY, type V3 } from './layout'
import { sheet, soften } from './sheet'

const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n)

/** Half width of the bonnet opening at x. The field also ends at the cowl, so it is read from 1.3 forwards. */
export function edgeZ(x: number) {
  let lo = 0.3, hi = 0.8
  for (let i = 0; i < 14; i++) { const z = (lo + hi) / 2; let y = 0; try { y = topY(x, z) } catch { hi = z; continue } FIELDS.bonnet(Math.max(x, 1.3), Math.max(y, 0.7), z) < 0 ? (lo = z) : (hi = z) }
  return lo
}
/** Height of the wheel arch shelf at x: 8 mm outside the wheel well, whose radius is 0.365 about the arch centre. */
const WELL = 0.373
const shelf = (x: number) => { const [cx, cy, r] = ARCHES[0], d = Math.max(r + 0.018, WELL), k = d * d - (x - cx) ** 2; return Math.max(BAY.rail.y1 + 0.006, k > 0 ? cy + Math.sqrt(k) : 0) }

const ss = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
/** Inner wing: bonnet landing, wall, arch shelf, then down to the side rail. Ahead of LAMP it stays low and the lamp rail (front.ts) runs above it. */
const LAMP = 1.395, LOW = 0.598
/** The landing lies this far under the skin: the bonnet's frame takes 24 mm, then there is room for the wing bolts. */
const LAND = 0.033
/** Section at x, top to bottom. Round the engine and gearbox mounts (x 1.27-1.50) the shelf stops 0.55 from the centre with a turned-up lip, because the
 *  mounts stand on the bare rails there and the wheel well closes the space below. Elsewhere it goes on down to the side rail's top face, inboard of the well (0.45). */
function wingSection(x: number, low: boolean): V3[] {
  const up = ss(1.222, 1.246, x) * ss(1.552, 1.528, x), out = ss(1.244, 1.268, x) * ss(1.53, 1.505, x)
  const e = edgeZ(Math.min(x, 1.76)), hi = topY(x, e) - LAND - 0.013 * ss(1.366, 1.38, x) /* under the end of the panel's strap (nose.ts) */, ys = Math.min(shelf(x), hi - 0.05), bare = Math.min(BAY.rail.z - BAY.rail.w / 2 + 0.004, e - 0.07), zi = bare + (Math.max(0.553, bare) - bare) * out, zw = Math.max(zi + 0.012, Math.min(e - 0.055, 0.615))
  const foot = RAIL.top(Math.min(x, 1.7)) + 0.001, drop = Math.min(0.02, (ys - foot) / 2) // stands on the side rail
  const top = Math.max(LOW, ys + 0.006), cap = (y: number) => (low ? Math.min(y, top) : y), mix = (a: number, b: number) => a + (b - a) * up
  return soften([[x, cap(hi), e - 0.002], [x, cap(hi), e - 0.025], [x, cap(hi - 0.03), e - 0.028], [x, cap(hi - 0.038), e - 0.031], [x, cap(hi - 0.056), e - 0.031], [x, cap(ys + 0.004), zw], [x, cap(ys), zi + 0.012], [x, mix(Math.min(ys - drop, cap(ys)), ys), zi + 0.004 * up], [x, mix(foot + drop * 0.4, ys + 0.004), zi], [x, mix(foot, ys + 0.008), zi]])
}
/** Radius of the strut tower's dome at a height below its top (see `tower`), so that the opening in the wing never shows beside it. */
const DOME: [number, number][] = [[-0.135, 0.122], [-0.09, 0.115], [-0.052, 0.111], [-0.04, 0.102], [-0.018, 0.096], [-0.007, 0.091], [-0.002, 0.083]]
const domeR = (h: number) => { if (h <= DOME[0][0]) return DOME[0][1]; for (let i = 1; i < DOME.length; i++) if (h <= DOME[i][0]) { const [a, r] = DOME[i - 1], [b, q] = DOME[i]; return r + ((q - r) * (h - a)) / (b - a) } return 0 }
export function innerWing(s: number) {
  const { tower: [tx, , tz] } = BAY
  const rows = [...range(1.12, LAMP, 58), ...range(LAMP + 0.002, 1.705, 44)] /* from there the side of the radiator frame closes the bay (nose.ts) */.map(x => wingSection(x, x > LAMP))
  // long strips are split to about 8 mm, so that the opening follows the tower instead of leaving ragged gaps beside it
  const cuts = rows[0].slice(1).map((_, i) => Math.max(1, Math.ceil(Math.max(...rows.map(r => Math.hypot(r[i + 1][1] - r[i][1], r[i + 1][2] - r[i][2]))) / 0.0085)))
  const fine = rows.map(r => [r[0], ...cuts.flatMap((n, i) => Array.from({ length: n }, (_, k): V3 => { const t = (k + 1) / n; return [r[i][0], r[i][1] + (r[i + 1][1] - r[i][1]) * t, r[i][2] + (r[i + 1][2] - r[i][2]) * t] }))])
  const g = sheet(fine.map(r => r.map(([a, b, c]): V3 => [a, b, c * s])), s < 0)
  // the strut stands in an opening, under its tower
  const p = g.attributes.position, ix = g.index!.array, keep: number[] = [], inside = (i: number) => p.getY(i) > 0.66 && Math.hypot(p.getX(i) - tx, Math.abs(p.getZ(i)) - tz) < domeR(p.getY(i) - BAY.tower[1]) - 0.003
  for (let i = 0; i < ix.length; i += 3) if (!inside(ix[i]) || !inside(ix[i + 1]) || !inside(ix[i + 2])) keep.push(ix[i], ix[i + 1], ix[i + 2])
  g.setIndex(keep); return g
}

/** PHOTO (P1 and GD3 alike): a domed pressing with one step, and a rolled edge round the opening for the rubber mount. Profile EST. */
export const tower = () => {
  const [x, y, z] = BAY.tower, V = (p: number[][]) => p.map(q => new THREE.Vector2(q[0], q[1]))
  const pts = V([[0.122, -0.135], [0.115, -0.09], [0.111, -0.052], [0.108, -0.044], [0.102, -0.04], [0.099, -0.035], [0.096, -0.018], [0.091, -0.007], [0.083, -0.002], [0.072, 0], [0.066, 0.0005], [0.0635, 0.003], [0.061, 0.0045], [0.0585, 0.003], [0.058, -0.004]])
  // below the dome only the inboard half goes on down to the wheel arch, so the tyre keeps its room
  const skirt = V([[0.1225, -0.156], [0.122, -0.135]])
  return merge([-1, 1].flatMap(s => [new THREE.LatheGeometry(pts, 56).translate(x, y, s * z), new THREE.LatheGeometry(skirt, 28, s > 0 ? Math.PI / 2 : -Math.PI / 2, Math.PI).translate(x, y, s * z)]))
}
/**
 * Pocket pressed into the wheel well's inner wall (z 0.455, chassis/Chassis.tsx, which has the opening) round the right engine mount, whose bolt sits at its frame chart
 * position. Closed towards the tyre. Shape EST: the mount measured as built, x 1.314-1.456, y 0.529-0.612, out to z 0.522, with about 10 mm of air.
 */
/** Starts on top of the side rail (CHART: 289 above the base line). The well's opening starts 13 mm higher (Chassis.tsx, MOUNT_GAP). */
const low = BAY.rail.y1
const POCKET_R = 0.3605, faceZ = (x: number, y: number) => 0.4565 + 0.0765 * ss(1.289, 1.305, x) * ss(1.484, 1.467, x) * ss(low + 0.001, low + 0.018, y)
const roofY = (x: number) => 0.312 + Math.sqrt(POCKET_R ** 2 - (x - 1.226) ** 2)
/** The face, and a flange turned out along the arch under the liner: it laps the liner's cut edge (z 0.533, x 1.300-1.472, Chassis.tsx) by 8 mm. */
export const mountPocket = () => { const xs = range(1.288, 1.486, 44); return merge([
  sheet(xs.map(x => { const top = roofY(x); return range(0, 1, 18).map((t): V3 => { const y = low + (top - low) * t; return [x, y, faceZ(x, y)] }) })),
  sheet(xs.map(x => { const y = roofY(x), a = faceZ(x, y); return range(0, 1, 3).map((t): V3 => [x, y, a + (0.541 - a) * t]) })),
]) }
/** Rolled edge where the tall part of the wing ends behind the lamp. */
export const wingEdge = () => merge([-1, 1].map(s => { const q = wingSection(LAMP, false).filter(p => p[1] > LOW); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(([x, y, z]) => new THREE.Vector3(x, y - 0.001, z * s)), false, 'centripetal'), 60, 0.0024, 8) }))
/** Wing bolts on the bonnet landing, and spot welds along the seam below it. PHOTO P1 for their presence; spacing EST. */
export const wingBolts = () => merge([-1, 1].flatMap(s => [1.13, 1.255, 1.375].map(x => { const e = edgeZ(x), y = topY(x, e) - LAND; return merge([cyl(0.0085, 0.0014, 24).translate(0, 0.0007, 0), cyl(0.005, 0.0042, 6).translate(0, 0.0035, 0)]).translate(x, y, s * (e - 0.014)) })))
export const wingWelds = () => merge([-1, 1].flatMap(s => range(1.1, 1.385, 9).map(x => { const e = edgeZ(x), y = topY(x, e) - LAND - 0.05; return new THREE.SphereGeometry(0.0042, 12, 6).scale(1, 1, 0.3).translate(x, y, s * (e - 0.031)) })))

/** Front edge of the cowl ledge that body/Front.tsx draws: just behind the bonnet's rear edge, on the skin. */
function ledgeEdge(z: number): V3 {
  let x: number = COWL.step - 0.4 * z * z
  while (x < 1.4 && FIELDS.bonnet(x, topY(x, z), z) > 0.0035) x += 0.002
  return [x, topY(x, z), z]
}
const ledgeLine = () => range(-0.64, 0.64, 48).map(ledgeEdge)
/** PHOTO (right-hand-drive car, panel off): the trough drops behind its front lip, and the wiper motor lies in it. Depth EST: down to the air conditioning pipe below. */
const wellFloor = (z: number) => 0.9185 + 0.05 * ss(0.47, 0.53, Math.abs(z)), wiperWell = (f: number, y: number, z: number): V3[] => { const x = Math.min(f - 0.03, 1.212), t = Math.min(y - 0.041, wellFloor(z)); return [[x, y - 0.041, z], [x - 0.006, t, z]] }
/** Closing shelf under the cowl, from the ledge's turned-down edge (25 mm below the skin) back to the bulkhead. */
export const cowl = () => sheet(ledgeLine().filter(p => Math.abs(p[2]) < 0.553) /* PHOTO: open at both ends, over the shelf */.map(([x, y, z]) => { const back = BAY.bulkhead + 0.012, f = Math.max(x + 0.001 - 0.01 * ss(0.57, 0.625, Math.abs(z)), back + 0.02) // drawn back at the ends, under the bonnet's rear corners
 
  return soften([[f, y - 0.023, z], [f - 0.001, y - 0.03, z], [f - 0.001, y - 0.043, z], [f - 0.018, y - 0.041, z], ...wiperWell(f, y, z), [back, Math.min(y - 0.04, topY(back, z) - 0.04, wellFloor(z)), z], [back - 0.002, Math.min(y - 0.04, topY(back, z) - 0.04), z]]) }))
/** PHOTO (panel off, both corners): the trough ends short of the wings; a shelf behind the strut tower carries the bonnet's hinge and, on the driver's side, the wiper frame's foot. Outline EST. */
export const hingeShelf = (s: number) => sheet(range(1.122, 1.22, 12).map(x => { const y = shelfY(x), e = 0.564 + 0.014 * Math.max(0, (x - 1.17) / 0.05); return [[y - 0.013, e - 0.004], [y - 0.004, e], [y, e + 0.004], [y, 0.59], [y, 0.61], [y, 0.63], [y, 0.6405]].map(([b, c]): V3 => [x, b, s * c]) }), s > 0)

/**
 * The foot of the windscreen is closed on the cabin side. PARTS LIST: an upper dashboard panel (61100-SAA-E10ZZ) carries the glass above the bulkhead; PHOTO (scuttle panel off):
 * its painted edge runs along under the glass. Its shape on the cabin side is in no photo, so only a strip of it is drawn, just ahead of the dash pad's edge. EST.
 */
export const screenFoot = () => sheet(range(-0.66, 0.66, 88).map(z => { const x = 1.172 - 0.052 * ss(0.44, 0.52, Math.abs(z)) /* behind the wiper boss */, sk = topY(x, z), k = ss(0.51, 0.55, Math.abs(z)) /* above the wiper's rod until there */, top = sk - 0.009 - 0.008 * ss(0.012, 0, FIELDS.cowl(x, sk, z)) /* under the scuttle panel */, y = Math.min(0.991, top - 0.012) - 0.012 * k; return [[x - 0.006, y, z], [x - 0.004, (y + top) / 2, z], [x, top, z]] as V3[] }))
export const cowlSeal = () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ledgeLine().map(([x, y, z]) => new THREE.Vector3(x + 0.004 - 0.01 * ss(0.57, 0.625, Math.abs(z)), y - 0.034, z))), 96, 0.0065, 10)

/** Holes for the air conditioning pipes' oval grommet and the two heater pipes: centre z, y, width, height. Places EST, good to about 25 mm. From Honda's drawings and a
 *  dimensioned heater matrix, both mirrored from the left-hand-drive car, as the manual says (cabin air system, scene/missing). */
const PIPE_HOLES: [number, number, number, number][] = [[-0.165, 0.7385, 0.047, 0.087], [0.093, 0.717, 0.032, 0.032], [-0.027, 0.621, 0.032, 0.032]]
const oval = ([z, y, w, h]: [number, number, number, number]) => { const o = new THREE.Path(), r = w / 2, k = h / 2 - r; o.absarc(-z, y + k, r, 0, Math.PI, false); o.absarc(-z, y - k, r, Math.PI, 2 * Math.PI, false); o.closePath(); return o }
/**
 * The parts of the bulkhead that only the wheel can see, so that they are drawn with the wings' wheel side (wingSkin): its lower rim over the arches, and its face inside each strut
 * tower, whose dome hides it from the bay, and outboard of the inner wing. The tower meets the flat face along upright lines, so straight cuts do.
 */
function rim(g: THREE.BufferGeometry, want: boolean) {
  const h = g.index ? g.toNonIndexed() : g, n = h.attributes.position.count, wheel: Mesh[] = []; let bay: Mesh = { p: [...h.attributes.position.array], n: [...h.attributes.normal.array], i: Array.from({ length: n }, (_, i) => i) }
  for (const s of [1, -1]) {
    const side = cut(bay, (_, __, z) => 0.455 - z * s), low = cut(side.inside, (_, y) => y - 0.72), mid = cut(low.outside, (_, y) => y - 0.785) // up to 0.72 the whole corner, then a narrower piece under the dome
    const a = cut(mid.inside, (_, __, z) => 0.466 - z * s), b = cut(a.inside, (_, __, z) => z * s - 0.626)
    wheel.push(low.inside, b.inside); bay = [mid.outside, a.outside, b.outside].reduce(join, side.outside)
  }
  const t = new THREE.Triangle(), pos: number[] = [], nor: number[] = []
  for (const q of want ? wheel : [bay]) for (let i = 0; i < q.i.length; i += 3) {
    const [a, b, d] = [0, 1, 2].map(e => q.i[i + e] * 3); t.a.fromArray(q.p, a); t.b.fromArray(q.p, b); t.c.fromArray(q.p, d)
    if (t.getArea() > 1e-10) for (const e of [a, b, d]) { pos.push(...q.p.slice(e, e + 3)); nor.push(...q.n.slice(e, e + 3)) }
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
}
export const bulkhead = () => rim(wholeBulkhead(), false)
/** Bulkhead with a pocket for the exhaust manifold. */
export function wholeBulkhead() {
  const { bulkhead: X, recess: r } = BAY, V = (z: number, y: number) => new THREE.Vector2(-z, y)
  const s = new THREE.Shape([[-0.455, 0.478], [r.z0, 0.478], [r.z0, r.y1], [r.z1, r.y1], [r.z1, 0.478], [0.455, 0.478], [0.455, 0.668], [0.74, 0.68], [0.66, 0.92], [0.4, 0.975], [-0.4, 0.975], [-0.66, 0.92], [-0.74, 0.68], [-0.455, 0.668]].map(p => V(p[0], p[1])))
  for (const q of [-1, 1]) s.holes.push(new THREE.Path([[0.515, 0.74], [0.6, 0.74], [0.6, 0.826], [0.515, 0.826]].map(p => V(q * p[0], p[1])))) // behind the strut towers, dished for the spring seats
  for (const h of PIPE_HOLES) s.holes.push(oval(h))
  // the pocket is open below: the toe board closes the cabin there (y 0.464 at its back wall, 0.475 at the front), and the steering motor sits under it
  const w = r.z1 - r.z0, foot = 0.458, h = r.y1 - foot, cz = (r.z0 + r.z1) / 2, cy = (foot + r.y1) / 2, t = 0.006
  const bx = (a: number, b: number, c: number, x: number, y: number, z: number) => new THREE.BoxGeometry(a, b, c).translate(x, y, z)
  return merge([...[-1, 1].map(q => bx(0.003, 0.1, 0.099, X - 0.006, 0.783, q * 0.5575)), new THREE.ExtrudeGeometry(s, { depth: 0.01, bevelEnabled: false }).rotateY(Math.PI / 2).translate(X, 0, 0),
    bx(t, h, w + 0.012, X - r.d, cy, cz), bx(r.d + 0.01, t, w + 0.012, X - r.d / 2, r.y1, cz), ...[r.z0, r.z1].map(z => bx(r.d + 0.01, h, t, X - r.d / 2, cy, z))])
}
/** Moulded felt over the upper bulkhead, with quilting ribs. */
export const insulation = () => {
  const e = 0.003, s = new THREE.Shape([[-0.5 + e, 0.667 + e], [0.5 - e, 0.667 + e], [0.5 - e, 0.917 - e], [-0.5 + e, 0.917 - e]].map(q => new THREE.Vector2(q[0], q[1])))
  for (const [z, y, w, h] of PIPE_HOLES.slice(0, 2)) s.holes.push(oval([z, y, w + 2 * e, h + 2 * e])) // the bevel grows into the holes
  return merge([new THREE.ExtrudeGeometry(s, { depth: 0.008, bevelSize: e, bevelThickness: e, bevelSegments: 2, curveSegments: 20 }).rotateY(Math.PI / 2).translate(BAY.bulkhead + 0.01, 0, 0), rbox(0.014, 0.175, 0.328, 0.006).translate(BAY.bulkhead + 0.014, 0.573, -0.216),
    ...[-0.36, 0, 0.18, 0.36].map(z => rbox(0.008, 0.22, 0.05, 0.004).translate(BAY.bulkhead + 0.02, 0.79, z)), rbox(0.008, 0.105, 0.05, 0.004).translate(BAY.bulkhead + 0.02, 0.8475, -0.18)])
}
/** The inner wing's faces below or above this height: from the wheel only the lower ones show, while from above one can look at the back of the top edge, which stays painted. */
const SEEN = 0.79
const wingPart = (s: number, low: boolean) => { const g = innerWing(s), p = g.attributes.position, ix = g.index!.array, keep: number[] = []; for (let i = 0; i < ix.length; i += 3) if (((p.getY(ix[i]) + p.getY(ix[i + 1]) + p.getY(ix[i + 2])) / 3 < SEEN) === low) keep.push(ix[i], ix[i + 1], ix[i + 2]); g.setIndex(keep); return g }
export const wingTops = () => merge([wingPart(1, false), wingPart(-1, false)])
/**
 * Inner wings below that height and strut towers, every face turned to the engine bay, so that the two sides can be drawn in different materials: body colour in the bay, dull steel towards the
 * wheel. PHOTO (front arch of a 2008 Fit, strut and liner in place): beige-grey steel without gloss, dark further down. EST: the two shades and where they meet.
 */
export function wingSkin() {
  const t = tower().toNonIndexed(), at = t.attributes.position, nor = t.attributes.normal, uv = t.attributes.uv, [tx, , tz] = BAY.tower, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), m = new THREE.Vector3()
  for (let i = 0; i < at.count; i += 3) { // out from the tower's axis, or up
    a.fromBufferAttribute(at, i); b.fromBufferAttribute(at, i + 1); c.fromBufferAttribute(at, i + 2); m.copy(a).add(b).add(c).divideScalar(3)
    const out = new THREE.Vector3(m.x - tx, 0, m.z - Math.sign(m.z) * tz).normalize().setY(0.6), n = b.clone().sub(a).cross(c.clone().sub(a))
    if (n.dot(out) < 0) { for (const q of [at, uv]) for (let k = 0; k < q.itemSize; k++) { const v = q.getComponent(i + 1, k); q.setComponent(i + 1, k, q.getComponent(i + 2, k)); q.setComponent(i + 2, k, v) } const u = [nor.getX(i + 1), nor.getY(i + 1), nor.getZ(i + 1)]; nor.setXYZ(i + 1, nor.getX(i + 2), nor.getY(i + 2), nor.getZ(i + 2)); nor.setXYZ(i + 2, u[0], u[1], u[2]) }
    n.copy(b).sub(a).cross(m.copy(c).sub(a)); if (n.dot(out) < 0) n.negate()
    for (let k = i; k < i + 3; k++) if (nor.getX(k) * n.x + nor.getY(k) * n.y + nor.getZ(k) * n.z < 0) nor.setXYZ(k, -nor.getX(k), -nor.getY(k), -nor.getZ(k))
  }
  // the bulkhead's part turned over: what faces the wheel is the back here too
  const e = rim(wholeBulkhead(), true); for (const q of Object.values(e.attributes)) for (let i = 0; i < q.count; i += 3) for (let k = 0; k < q.itemSize; k++) { const v = q.getComponent(i + 1, k); q.setComponent(i + 1, k, q.getComponent(i + 2, k)); q.setComponent(i + 2, k, v) }
  const en = e.attributes.normal; for (let i = 0; i < en.count; i++) en.setXYZ(i, -en.getX(i), -en.getY(i), -en.getZ(i))
  const g = merge([wingPart(1, true), wingPart(-1, true), t, e]), p = g.attributes.position, shade = new Float32Array(p.count * 3), low = new THREE.Color('#2e2d2b'), high = new THREE.Color('#7d7a73'), q = new THREE.Color()
  for (let i = 0; i < p.count; i++) q.lerpColors(low, high, ss(0.655, 0.72, p.getY(i))).toArray(shade, i * 3)
  g.setAttribute('color', new THREE.BufferAttribute(shade, 3)); return g
}

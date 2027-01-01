/**
 * 15 inch nine-spoke alloy and 185/55 R15 tyre. The axle is z, the outside face is +z, z = 0 is the tyre centre plane.
 * PHOTO = measured on Honda's square-on side photo (2005 UK brochure), scaled from the 2.45 m wheelbase.
 * CAT = measured on the enlarged wheel in Honda's 2006 catalogue side view (4.6 px per mm after scaling to the flange).
 * SIZE = follows from the tyre and rim size. EST = judged.
 */
import * as THREE from 'three'
import { mergeGeometries, toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CAR } from '../../../data/spec'

type P2 = [number, number]
const PI = Math.PI, R = CAR.tyreR
const clamp = (x: number) => Math.min(1, Math.max(0, x)), lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ss = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }

export const RIM = {
  spokes: 9, // PHOTO
  flangeR: 0.2065, // PHOTO gives 0.2055 to 0.2075; SIZE agrees: 379.7 mm bead seat plus 17.3 mm J flanges
  lip: 0.0045, // PHOTO
  outer: 0.1982, // CAT: outer end of the windows
  cap: 0.0295, pocket: 0.018, // CAT
  pcd: 0.1, nuts: 4, // PHOTO
  back: 0.0637, // EST: backs of the spokes, 3 mm clear of the front caliper (corner/geo.ts)
  mount: 0.053, // offset 53 mm; with the 6 inch width: derived, two non-Honda sources, one listing contradicts the width
  hubZ: 0.07435, lipZ: 0.08485, thick: 0.03, // SIZE: lip from the 6 inch width, centred on the tyre. EST: the hub's face, 10.5 mm behind the lip
}
/** Extra drop of the hub centres. Zero: the tyre material makes the contact patch itself. */
export const SQUASH = 0
export { GROUND_Y, LOADED_R } from '../ride'

const flat = (g: THREE.BufferGeometry) => {
  const n = g.index ? g.toNonIndexed() : g
  for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k)
  return n
}
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map(flat))!
/** Lathe about z from [radius, z] points; sharp corners stay sharp. */
const lathe = (pts: P2[], seg = 96, crease = 0.6) => {
  const g = flat(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg).rotateX(PI / 2))
  return crease ? toCreasedNormals(g, crease) : g
}
/** Turn a dished cover so its faces point outward along +z. */
const outward = (g: THREE.BufferGeometry) => {
  const n = g.getAttribute('normal') as THREE.BufferAttribute, p = g.getAttribute('position') as THREE.BufferAttribute
  let z = 0; for (let i = 0; i < n.count; i++) z += n.getZ(i)
  if (z < 0) for (let i = 0; i < p.count; i += 3) for (const a of [p, n]) { const t = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)] as const; a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...t) }
  if (z < 0) for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i))
  return g
}
class Tris {
  p: number[] = []
  quad(a: number[], b: number[], c: number[], d: number[]) { this.p.push(...a, ...b, ...c, ...a, ...c, ...d) }
  geometry(crease: number) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((this.p.length / 3) * 2), 2))
    return toCreasedNormals(g, crease)
  }
}

/** Height of the outer face: level at the hub, a slight dish, level again where it runs into the lip. */
const SKIN: P2 = [0.07, 0.2015], EDGE = 0.0022, PITCH = PI / RIM.spokes
const face = (r: number) => lerp(RIM.hubZ, RIM.lipZ, ss(0.071, 0.2, r))
/**
 * Two outlines per window, [radius, half angle in degrees from the window's middle]. PHOTO: a square-on picture of a 2008 UK car's wheel, unrolled about
 * its centre and its nine windows averaged; about 1 mm. BROW is where the face begins to fall away, HOLE where the opening starts. Between them the
 * metal rolls over: 14 mm wide in the round valley at the hub, 5 mm along the spokes, 2 mm at the lip.
 */
const BROW: P2[] = [[0.0706, 0], [0.0725, 4], [0.076, 7.4], [0.081, 9.9], [0.0862, 11.2], [0.092, 12], [0.103, 12.6], [0.127, 12.8], [0.151, 12.7], [0.175, 12.4], [0.19, 12], [0.1965, 11.5], [0.1995, 10.6], [0.2004, 9.6]]
const HOLE: P2[] = [[0.0842, 0], [0.0852, 2.3], [0.0878, 4.5], [0.0915, 6.3], [0.097, 7.9], [0.103, 8.9], [0.115, 9.8], [0.127, 10.3], [0.151, 10.9], [0.175, 11.2], [0.187, 11.2], [0.193, 10.9], [0.1965, 10.1], [RIM.outer, 8.8]]
/** Smooth curve through an outline, in the plane of the wheel, with a spoke's middle straight up and the window's middle half a pitch round. */
const trace = (o: P2[]) => {
  const at = ([r, d]: P2, m = 1) => { const a = PITCH - (m * d * PI) / 180; return new THREE.Vector3(r * Math.sin(a), r * Math.cos(a), 0) }
  const n = o.length * 12, c = new THREE.CatmullRomCurve3([at(o[1], -1), ...o.map(q => at(q))], false, 'centripetal').getPoints(n + 12).filter(v => Math.atan2(v.x, v.y) <= PITCH + 1e-9)
  return c.map((v): P2 => [v.x, v.y])
}
type Outline = { line: P2[]; r: number[]; a: number[] }
const outlineOf = (o: P2[]): Outline => { const line = trace(o); return { line, r: line.map(q => Math.hypot(...q)), a: line.map(q => Math.atan2(q[0], q[1])) } }
/** Angle from the spoke's middle to the outline at a radius; half the pitch where the window has not begun. */
const side = (o: Outline, r: number) => {
  if (r <= o.r[0]) return PITCH
  let i = 1; while (i < o.r.length - 1 && o.r[i] < r) i++
  return lerp(o.a[i - 1], o.a[i], clamp((r - o.r[i - 1]) / (o.r[i] - o.r[i - 1] || 1)))
}
/** Distance to an outline, whose outer end is an arc along the lip. */
const away = (o: Outline, x: number, y: number) => {
  const end = o.line.length - 1, R1 = Math.hypot(...o.line[end]); let m = Math.atan2(x, y) >= Math.atan2(...o.line[end]) ? Math.abs(R1 - Math.hypot(x, y)) : 1
  for (let i = 1; i <= end; i++) {
    const [ax, ay] = o.line[i - 1], ux = o.line[i][0] - ax, uy = o.line[i][1] - ay, l = ux * ux + uy * uy, k = l ? clamp(((x - ax) * ux + (y - ay) * uy) / l) : 0
    m = Math.min(m, Math.hypot(x - ax - k * ux, y - ay - k * uy))
  }
  return m
}
/** One soft hollow per spoke, in degrees either side of its middle: a rounded rim (`rim`) and inside it a floor that opens out in a V (`floor`), deepest at
    the inner end and running out level at the lip. PHOTO: both outlines; depth EST. */
const dish = (r: number) => { const d = clamp((r - 0.0885) / 0.009); return { rim: (5.1 * Math.sqrt(1 - (1 - d) ** 2) * PI) / 180, floor: ((r < 0.108 ? lerp(-1.5, 2.9, (r - 0.096) / 0.012) : lerp(2.9, 4.7, clamp((r - 0.108) / 0.075) ** 0.8)) * PI) / 180, deep: 0.0036 * ss(0.0885, 0.1, r) * clamp((0.2 - r) / 0.1) ** 1.25 } }
/** How far the rolled edge has fallen by the time it reaches the opening. EST from the shading. */
const fall = (r: number) => lerp(lerp(0.0072, 0.0062, ss(0.084, 0.112, r)), EDGE, ss(0.14, 0.196, r))
/** A soft bevel: eases off the face, falls evenly and steepens a little at the opening. */
const bevel = (v: number) => (v < 0.3 ? (v * v) / 0.6 : v - 0.15) / 0.85 * (0.85 + 0.15 * v)
/** One continuous skin from hub to lip that rolls over into the windows, plus the side walls and the back of each spoke. */
function spokes() {
  const brow = outlineOf(BROW), hole = outlineOf(HOLE), a0 = hole.r[0], a1 = RIM.outer
  const height = (x: number, y: number) => {
    const r = Math.hypot(x, y); let a = Math.abs(Math.atan2(x, y)); if (a > PITCH) a = 2 * PITCH - a // the neighbour is a mirror image
    const X = r * Math.sin(a), Y = r * Math.cos(a), g = dish(r)
    let u = 1; if (r > brow.r[0] && r < BROW[BROW.length - 1][0] && a > side(brow, r)) { const h = away(hole, X, Y), b = away(brow, X, Y); u = r > a0 && r < a1 && a > side(hole, r) ? 0 : h / (h + b || 1) }
    return face(r) - fall(r) * bevel(1 - u) - (g.rim > 1e-6 ? g.deep * ss(g.rim, g.floor, a) : 0)
  }
  const rs = [SKIN[0], 0.0712, 0.0735, 0.0765, 0.08, 0.0828, a0, a0 + 0.0003, 0.0858, 0.0869, 0.0886, 0.0912, 0.0945, 0.0985, 0.104, 0.112, 0.124, 0.139, 0.155, 0.171, 0.184, 0.1915, 0.1955, 0.1975, a1, a1 + 0.0006, a1 + 0.0013, a1 + 0.0022, SKIN[1]]
  const p: number[] = [], nn: number[] = [], idx: number[] = [], wall = new Tris(), sides: { f: number[]; b: number[] }[] = []
  let cols = 0
  for (const r of rs) {
    const W = side(hole, r) * r, g = dish(r), O = Math.max(g.rim * r, W * 0.2), V = Math.max(g.floor * r, O * 0.3), Q = Math.max(O + 0.0005, Math.min(W * 0.97, side(brow, r) * r)), z = face(r)
    const ts = [0, V * 0.55, V, ...[0.25, 0.5, 0.75, 1].map(k => lerp(V, O, k)), lerp(O, Q, 0.5), ...[0, 0.18, 0.36, 0.6, 0.82, 1].map(k => lerp(Q, W, k))]
    const pt = (i: number, s: number) => { const a = (s * ts[i]) / r, x = r * Math.sin(a), y = r * Math.cos(a); return [x, y, height(x, y)] }
    const row = [...ts.map((_, i) => pt(ts.length - 1 - i, -1)), ...ts.slice(1).map((_, i) => pt(i + 1, 1))]
    cols = row.length
    row.forEach(v => {
      // slope of the surface itself, a little inside the opening's edge where it turns down
      const e = 0.0005, k = Math.min(1, 1 - 0.0006 / Math.max(W, 0.001)), lim = Math.atan2(v[0], v[1]), a = r > a0 && r < a1 ? lim * k : lim, x = r * Math.sin(a), y = r * Math.cos(a)
      const dx = (height(x + e, y) - height(x - e, y)) / (2 * e), dy = (height(x, y + e) - height(x, y - e)) / (2 * e), l = Math.hypot(dx, dy, 1)
      p.push(...v); nn.push(-dx / l, -dy / l, 1 / l)
    })
    // the walls have some draft, so the window is narrower at the back
    const b = Math.min(r * PITCH, W + 0.0028 * ss(a0, a0 + 0.02, r) * ss(a1 - 0.002, a1 - 0.022, r)) / r, zb = Math.max(z - lerp(RIM.thick, 0.007, ss(0.182, 0.196, r)), lerp(0.04, RIM.back, ss(0.0725, 0.082, r)))
    sides.push({ f: pt(ts.length - 1, 1), b: [r * Math.sin(b), r * Math.cos(b), zb] })
  }
  for (let i = 1; i < rs.length; i++) {
    for (let j = 1; j < cols; j++) { const a = (i - 1) * cols + j - 1, c = i * cols + j - 1; idx.push(a, a + 1, c + 1, a, c + 1, c) }
    const m = (v: number[]) => [-v[0], v[1], v[2]], a = sides[i - 1], b = sides[i]
    if (rs[i] > a0 && rs[i] <= a1) { wall.quad(a.f, a.b, b.b, b.f); wall.quad(m(a.b), m(a.f), m(b.f), m(b.b)) }
    if (rs[i] < 0.197) wall.quad(m(a.b), m(b.b), b.b, a.b)
  }
  const skin = new THREE.BufferGeometry(); skin.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); skin.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3))
  skin.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((p.length / 3) * 2), 2)); skin.setIndex(idx)
  const one = merge([skin, wall.geometry(0.6)])
  return Array.from({ length: RIM.spokes }, (_, i) => one.clone().rotateZ((i * 2 * PI) / RIM.spokes))
}
const NUT_AT = (i: number, turn = 0): [number, number] => [(RIM.pcd / 2) * Math.sin((i * PI) / 2 + turn), (RIM.pcd / 2) * Math.cos((i * PI) / 2 + turn)]
/** Lines the wheel up with the hub, whose first stud is 45 degrees from vertical. One nut lies on a spoke's centre line (PHOTO). */
const TURN = -PI / 4

/** Drop of the lip's rounded inner edge at a distance d inside it. */
const roll = (d: number) => { const e = EDGE - Math.min(EDGE, Math.max(0, d)); return EDGE - Math.sqrt(EDGE * EDGE - e * e) }

export function alloyGeo() {
  const s = new THREE.Shape(); s.absarc(0, 0, SKIN[0] + 0.0004, 0, 2 * PI, false)
  const holes = [0, 1, 2, 3].map(i => { const [x, y] = NUT_AT(i), h = new THREE.Path(); h.absarc(x, y, RIM.pocket, 0, 2 * PI, true); return h })
  const bore = new THREE.Path(); bore.absarc(0, 0, RIM.cap + 0.0006, 0, 2 * PI, true); s.holes.push(...holes, bore)
  const hub = new THREE.ExtrudeGeometry(s, { depth: RIM.hubZ - RIM.mount, bevelEnabled: false, curveSegments: 72 }).translate(0, 0, RIM.mount)
  const a1 = RIM.outer, f = RIM.flangeR, z = RIM.lipZ
  // outer flange, inner face of the barrel with its drop centre, inboard flange, then back along the outside
  const barrel = lathe([
    [a1, face(a1) - EDGE], [a1 + 0.0002, face(a1) - roll(0.0002)], [a1 + 0.0007, face(a1 + 0.0007) - roll(0.0007)], [a1 + 0.0014, face(a1 + 0.0014) - roll(0.0014)], [a1 + 0.0024, z], [0.2035, z - 0.0001], [0.205, z - 0.0005], [f - 0.0005, z - 0.0013], [f, z - 0.0026], [f - 0.001, 0.07885], [0.1985, 0.07535], [0.1905, 0.07235],
    [0.1895, 0.03], [0.1785, 0.017], [0.1785, -0.016], [0.1895, -0.03], [0.1905, -0.07235], [f, -0.07735], [f, -0.08085], [f - 0.004, -0.08085],
    [0.1925, -0.07235], [0.1862, -0.052], [0.183, -0.024], [0.1748, -0.012], [0.1752, 0.014], [0.183, 0.024], [0.188, 0.034], [0.1925, 0.06235], [0.197, 0.07635], [a1, face(a1) - EDGE],
  ], 90, 0.55)
  const g = merge([...spokes(), hub, barrel]).rotateZ(TURN)
  // the inside of a wheel sits in its own shade: darken with depth behind the face. The barrel's own wall stays bright as far as the well (PHOTO)
  const p = g.getAttribute('position'), c = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) { const wall = Math.hypot(p.getX(i), p.getY(i)) > 0.176; c.fill(lerp(0.1, 1, wall ? ss(0.02, 0.042, p.getZ(i)) : ss(0.011, 0.0728, p.getZ(i))), i * 3, i * 3 + 3) }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g
}
/** Deep nut pockets. They read almost black in the photo. */
export const pocketGeo = () => {
  const one = lathe([[RIM.pocket, RIM.hubZ], [RIM.pocket - 0.0012, RIM.hubZ - 0.0014], [RIM.pocket - 0.0016, 0.06135], [0.0115, 0.05885], [0.007, 0.05785]], 28)
  return merge([0, 1, 2, 3].map(i => one.clone().translate(...NUT_AT(i), 0))).rotateZ(TURN)
}
/** Chromed nuts with a 60 degree seat, about 17 mm across the flats at the face; PHOTO shows them small and set well back. */
export function nutGeo() {
  const nut = merge([
    toCreasedNormals(flat(new THREE.CylinderGeometry(0.0098, 0.0104, 0.009, 6).rotateX(PI / 2).translate(0, 0, 0.06385)), 0.3),
    outward(lathe([[0.0106, 0.06085], [0.0112, 0.05955], [0.0075, 0.05785]].reverse() as P2[], 24)), outward(lathe([[0.0086, 0.06785], [0.008, 0.06985], [0.0052, 0.07115], [0.0001, 0.07155]].reverse() as P2[], 24, 0)),
  ])
  return merge([0, 1, 2, 3].map(i => nut.clone().scale(1.12, 1.12, 1).rotateZ(0.3 * i).translate(...NUT_AT(i, -TURN), 0)))
}
export function capGeo() {
  const c = RIM.cap, z = RIM.hubZ
  return outward(lathe([[c, z - 0.004], [c, z + 0.0006], [c - 0.0005, z + 0.0013], [c - 0.0014, z + 0.0016], [0.0001, z + 0.0016]].reverse() as P2[], 48, 0.5))
}
/** Raised Honda badge: an H whose legs widen towards the top, in a rounded frame (CAT). `edge` is the dark line round its foot. */
export function logoGeo() {
  const K = 0.00092, v = (x: number, y: number) => new THREE.Vector2(x * K, y * K)
  const left: P2[] = [[-19.6, 16], [-11.2, 16], [-7.4, 0.5], [-5.6, -2.6], [-3.6, -3.4]], low: P2[] = [[-3.8, -8.4], [-6, -9.6], [-7.2, -12], [-8, -17], [-14.6, -17], [-16.6, -4]]
  const flip = (a: P2[]) => a.map(([x, y]) => [-x, y] as P2).reverse()
  const h = new THREE.Shape([...left, ...flip(left), ...flip(low), ...low].map(([x, y]) => v(x, y)))
  const outline = (inset: number, n = 28) => Array.from({ length: n }, (_, i) => {
    // superellipse, a little narrower at the bottom
    const a = (i / n) * 2 * PI, c = Math.cos(a), q = Math.sin(a), y = Math.sign(q) * Math.abs(q) ** 0.42 * (20.5 - inset), x = Math.sign(c) * Math.abs(c) ** 0.42 * (24.5 - inset + (y - 20) * 0.045)
    return v(x, y)
  })
  const frame = new THREE.Shape(outline(0)); frame.holes.push(new THREE.Path(outline(1.5).reverse()))
  const z = RIM.hubZ + 0.0016
  const raise = (depth: number, grow: number) => merge([h, frame].map(x => new THREE.ExtrudeGeometry(x, { depth, bevelSize: grow, bevelThickness: 0.0003, bevelSegments: 1, curveSegments: 1 }))).translate(0, 0, z).rotateZ(TURN)
  return { logo: raise(0.0008, 0.0002), edge: raise(0.00001, 0.0006).translate(0, 0, -0.0001) }
}
/** Rubber valve through the barrel, in the window opposite the nut on the spoke. */
export const valveGeo = () => ({
  stem: merge([new THREE.CylinderGeometry(0.0042, 0.0062, 0.026, 14).rotateX(PI / 2 - 0.35).translate(0, -0.18, 0.06335)]).rotateZ(TURN),
  cap: merge([new THREE.CylinderGeometry(0.0046, 0.0046, 0.011, 14).rotateX(PI / 2 - 0.35).translate(0, -0.1737, 0.08085)]).rotateZ(TURN),
  // adhesive balance weights inside the barrel, hidden behind a spoke from most angles
  weights: merge(Array.from({ length: 5 }, (_, i) => new THREE.BoxGeometry(0.018, 0.0035, 0.018).translate(0, 0.1792, 0.029).rotateZ(1.9 + i * 0.108))),
})

// ---------- tyre ----------
const HW = CAR.tyreW / 2
/** Outer surface across the tread: nearly flat, then rolling over the shoulder. [distance from the centre, drop] */
const TOP: P2[] = [[0, 0], [0.02, 0.0002], [0.04, 0.0009], [0.055, 0.0021], [0.063, 0.0036], [0.07, 0.0062], [0.076, 0.0102], [0.0805, 0.015], [0.0835, 0.0205]]
const top = (z: number) => { const a = Math.min(Math.abs(z), 0.0835); let i = 1; while (TOP[i][0] < a) i++; const [x0, y0] = TOP[i - 1], [x1, y1] = TOP[i]; return R - lerp(y0, y1, (a - x0) / (x1 - x0)) }
const DEPTH = 0.0075 // new tread depth, EST
/** The cross grooves run out over the shoulder, so the tyre's outline stays round from the side (PHOTO). */
const deep = (z: number) => lerp(DEPTH, 0.0005, ss(0.0425, 0.0485, Math.abs(z)))
/** Sidewall from the rim flange up to the shoulder, [radius, half width]. Section width and height: SIZE. */
const WALL: P2[] = [[0.1935, 0.07035], [0.1985, 0.0755], [0.2075, 0.0815], [0.2092, 0.0832], [0.2114, 0.0868], [0.214, 0.087], [0.216, 0.0874], [0.2195, 0.0895], [0.226, 0.0915], [0.236, HW], [0.246, 0.0922], [0.2545, 0.0907], [0.2552, 0.0897], [0.2562, 0.0896], [0.2572, 0.0902], [0.264, 0.0876], [0.2715, 0.0835]]
export function tyreGeo() {
  const side = (s: number): P2[] => WALL.map(([r, z]) => [r, s * z])
  const bed: P2[] = [-0.081, -0.0715, -0.049, -0.042, 0, 0.042, 0.049, 0.0715, 0.081].map(z => [top(z) - deep(z), z])
  return lathe([...side(-1), ...bed, ...side(1).reverse()], 96, 0.75)
}
/** Ribs and blocks as geometry: four round grooves, slanted cross grooves in the shoulders, narrow sipes. EST: a typical summer pattern. */
export function treadGeo() {
  const t = new Tris(), N = 62, pitch = (2 * PI) / N
  const block = (zs: number[], a0: number, a1: number, slant: (z: number) => number, wall: [boolean, boolean], gap = 0) => {
    const at = (z: number, a: number, d: number) => { const q = a + slant(z), r = top(z) - d; return [r * Math.sin(q), r * Math.cos(q), z] }
    for (let i = 1; i < zs.length; i++) {
      const u = zs[i - 1], v = zs[i]
      t.quad(at(u, a0, 0), at(u, a1, 0), at(v, a1, 0), at(v, a0, 0))
      // a narrow cut closes up under load: it has a floor just below the surface, not at the bottom of the tread
      if (gap) { const d = 0.0012; t.quad(at(u, a1, d), at(u, a1 + gap, d), at(v, a1 + gap, d), at(v, a1, d)); t.quad(at(u, a0, d), at(u, a0, 0), at(v, a0, 0), at(v, a0, d)); t.quad(at(u, a1, 0), at(u, a1, d), at(v, a1, d), at(v, a1, 0)); continue }
      const du = Math.abs(u) > 0.083 ? 0.0005 : deep(u), dv = Math.abs(v) > 0.083 ? 0.0005 : deep(v)
      t.quad(at(u, a0, du), at(u, a0, 0), at(v, a0, 0), at(v, a0, dv)); t.quad(at(u, a1, 0), at(u, a1, du), at(v, a1, dv), at(v, a1, 0))
    }
    const a = zs[0], b = zs[zs.length - 1]
    if (gap) { const d = 0.0012, e = a1 + gap; t.quad(at(a, a1, DEPTH), at(a, e, DEPTH), at(a, e, d), at(a, a1, d)); t.quad(at(b, a1, d), at(b, e, d), at(b, e, DEPTH), at(b, a1, DEPTH)) }
    if (wall[0]) t.quad(at(a, a0, DEPTH), at(a, a1, DEPTH), at(a, a1, 0), at(a, a0, 0))
    if (wall[1]) t.quad(at(b, a0, 0), at(b, a1, 0), at(b, a1, DEPTH), at(b, a0, DEPTH))
  }
  const sipe = 0.0011 / R, groove = 0.0024 / R
  for (let i = 0; i < N; i++) {
    const a = i * pitch, m = a + pitch / 2
    for (const s of [-1, 1]) {
      const zs = [0.049, 0.057, 0.064, 0.07, 0.076, 0.0805, 0.0835].map(z => z * s); if (s < 0) zs.reverse()
      const sh = (z: number) => 0.6 * (Math.abs(z) - 0.049) * s, w: [boolean, boolean] = s > 0 ? [true, false] : [false, true]
      block(zs, a + groove / 2, a + pitch - groove / 2, sh, w)
      const zi = [0.0165, 0.029, 0.0415].map(z => z * s); if (s < 0) zi.reverse()
      const mid = (z: number) => -1.5 * (Math.abs(z) - 0.0165) * s + 0.3 * pitch
      block(zi, a + sipe * 0.4, m - sipe / 2, mid, [true, true], sipe); block(zi, m + sipe / 2, a + pitch - sipe * 0.4, mid, [true, true], sipe * 0.8)
    }
    block([-0.0085, 0, 0.0085], a + sipe / 2, a + pitch - sipe / 2, z => 1.2 * z, [true, true], sipe)
  }
  return t.geometry(0.5)
}
/** Band of the outer sidewall that carries the lettering, just proud of the rubber. u runs round, v outward. */
export function letterGeo() {
  const band = WALL.filter(([r]) => r > 0.219 && r < 0.2546).map(([r, z]) => new THREE.Vector2(r, z + 0.0003)), n = 128
  const p: number[] = [], uv: number[] = [], idx: number[] = [], r0 = band[0].x, r1 = band[band.length - 1].x
  for (let i = 0; i <= n; i++) for (const b of band) { const a = (i / n) * 2 * PI; p.push(b.x * Math.sin(a), b.x * Math.cos(a), b.y); uv.push(i / n, (b.x - r0) / (r1 - r0)) }
  for (let i = 0; i < n; i++) for (let j = 0; j < band.length - 1; j++) { const q = i * band.length + j, w = q + band.length; idx.push(q, w + 1, q + 1, q, w, w + 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g
}

import * as THREE from 'three'
import { cut, toGeometry, type Mesh } from '../../../geo/body'
import { cyl, merge, rbox, type V3 } from '../../chassis/geo'
import { AT, at, edgeAt, mix, NOSE, seat, seatAt, ss, TAIL } from './shape'

/**
 * Shapes of the roof lining, its fittings and the interior mirror. Runs on another thread (perf/builders.ts): geometry only.
 * PHOTO (owner's pictures of a right-hand-drive GD1, scaled from the 31 mm bulb): both lamps, the cap in front, the visor clip, the cloth's edges.
 * PHOTO (2008 UK 1.4 SE through its tailgate, solved camera, about 15 mm): widths and places of the visors, mirror, belt reel cover.
 * DRAWING (Honda parts view): the mirror's screwed foot and channel-shaped arm, the lever below the mirror, handles with two capped screws.
 * EST: thicknesses, radii, the handles' section and size, the depth of the mirror housing, the arm's exact bends.
 */
const PI = Math.PI, SIDES = [1, -1] as const
type P2 = [number, number]
const put = (g: THREE.BufferGeometry, m: THREE.Matrix4) => g.applyMatrix4(m)
/** Outline through corners [x, z, radius], as a shape. */
export function rounded(c: [number, number, number][]) {
  const s = new THREE.Shape(), n = c.length
  c.forEach(([x, z, r], i) => {
    const a = c[(i + n - 1) % n], b = c[(i + 1) % n], la = Math.hypot(a[0] - x, a[1] - z), lb = Math.hypot(b[0] - x, b[1] - z)
    const p: P2 = [x + ((a[0] - x) * r) / la, z + ((a[1] - z) * r) / la], q: P2 = [x + ((b[0] - x) * r) / lb, z + ((b[1] - z) * r) / lb]
    if (i) s.lineTo(...p); else s.moveTo(...p); s.quadraticCurveTo(x, z, ...q)
  })
  s.closePath(); return s
}
const box = (w: number, d: number, r: number, x = 0, z = 0): [number, number, number][] => [[x - w / 2, z - d / 2, r], [x + w / 2, z - d / 2, r], [x + w / 2, z + d / 2, r], [x - w / 2, z + d / 2, r]]
/** Plate drawn as [x, z]; its top lies at `top`, and it hangs down from there by `deep`. */
const plate = (s: THREE.Shape, top: number, deep: number, bevel = 0.001, seg = 3, curve = 10) =>
  new THREE.ExtrudeGeometry(s, { depth: deep - 2 * bevel, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: seg, curveSegments: curve }).rotateX(PI / 2).translate(0, top - bevel, 0)
const holed = (c: [number, number, number][], ...holes: [number, number, number][][]) => { const s = rounded(c); s.holes.push(...holes.map(h => rounded(h))); return s }
/** Flat sheet facing down into the cabin, with 0..1 texture coordinates over its bounds. */
const sheet = (c: [number, number, number][], y: number) => {
  const g = new THREE.ShapeGeometry(rounded(c), 10); g.computeBoundingBox(); const b = g.boundingBox!, p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - b.min.x) / (b.max.x - b.min.x), (p.getY(i) - b.min.y) / (b.max.y - b.min.y))
  return g.rotateX(PI / 2).translate(0, y, 0)
}
/** Turns a sheet's coordinates so that a picture on it reads upright to somebody looking up with the windscreen below. `s` -1 for a sheet that is drawn mirrored. */
const read = (g: THREE.BufferGeometry, s = 1) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i); uv.setXY(i, s > 0 ? v : 1 - v, 1 - u) } return g }
const screw = (x: number, y: number, z: number, r = 0.0045) => merge([cyl(r * 1.35, 0.0012, 20).translate(x, y, z), cyl(r, 0.0035, 6).translate(x, y - 0.002, z), rbox(r * 1.2, 0.0006, 0.001, 0.0002, 1).translate(x, y - 0.004, z), rbox(0.001, 0.0006, r * 1.2, 0.0002, 1).translate(x, y - 0.004, z)])
/** Festoon bulb, 10 x 31 mm, along z. */
const bulb = () => ({ glass: new THREE.CapsuleGeometry(0.0045, 0.01, 6, 14).rotateX(PI / 2), ends: merge([cyl(0.00035, 0.012, 6).rotateX(PI / 2), ...[-1, 1].map(k => cyl(0.0002, 0.004, 5).rotateX(PI / 2).translate(0, 0, k * 0.0072)), ...SIDES.map(s => merge([cyl(0.0046, 0.006, 16).rotateX(PI / 2).translate(0, 0, s * 0.0105), new THREE.ConeGeometry(0.0044, 0.0025, 16).rotateX((s * PI) / 2).translate(0, 0, s * 0.0148)]))]) })
/** Spring clips that hold a festoon bulb by its ends. */
const clips = () => merge(SIDES.flatMap(s => [rbox(0.011, 0.0008, 0.005, 0.0003, 1).translate(0, 0.0052, s * 0.0115), rbox(0.0008, 0.009, 0.005, 0.0003, 1).translate(0.0051, 0.001, s * 0.0115), rbox(0.0008, 0.009, 0.005, 0.0003, 1).translate(-0.0051, 0.001, s * 0.0115)]))

// ---------- the lining ----------
const spread = (a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / n)
function lining() {
  const V = [...spread(TAIL, -1.42, 14), ...spread(-1.42, -1.02, 64), ...spread(-1.02, -0.9, 6), ...spread(-0.9, -0.5, 24), ...spread(-0.5, -0.05, 14), ...spread(-0.05, 0.14, 19), ...spread(0.14, 0.31, 40), ...spread(0.31, NOSE, 26), NOSE]
  const S = [...spread(0, 0.16, 5), ...spread(0.16, 0.29, 17), ...spread(0.29, 0.68, 14), ...spread(0.68, 1, 22), 1], m: Mesh = { p: [], n: [], i: [] }
  const cols = [...S.slice(1).reverse().map(s => [s, -1] as const), ...S.map(s => [s, 1] as const)], W = cols.length + 4, rows = V.length + 2
  // round the edge the moulding turns back on itself, 4 mm thick, so no edge shows as a sheet
  const lap = (v: number, side: 1 | -1, k: number): V3 => { const e = edgeAt(v), t = ss(0.2, 0.33, v); return [e[0] - t * 0.004 * k, e[1] + 0.0045 * k * (1 - 0.7 * t), (e[2] - (1 - t) * 0.001 * k) * side] }
  const row = (v: number, back = 0) => {
    const r: V3[] = [lap(v, -1, 2), lap(v, -1, 1), ...cols.map(([s, d]) => at(v, s, d)), lap(v, 1, 1), lap(v, 1, 2)]
    return back ? r.map(([x, y, z]): V3 => [x + (v > 0 ? -0.009 : 0.009), y + (v > 0 ? 0.001 : 0.006), z]) : r
  }
  for (const r of [row(TAIL, 1), ...V.map(v => row(v)), row(NOSE, 1)]) for (const q of r) m.p.push(...q)
  for (let j = 1; j < rows; j++) for (let i = 1; i < W; i++) { const a = j * W + i; m.i.push(a, a - W - 1, a - 1, a, a - W, a - W - 1) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setIndex(m.i); g.computeVertexNormals()
  m.n = [...g.attributes.normal.array]
  // openings behind the two lamps, and the slot the mirror's arm comes out of
  const hole = (x0: number, w: number, d: number) => (x: number, _y: number, z: number) => Math.max(Math.abs(x - x0) - w / 2, Math.abs(z) - d / 2)
  let left = m
  for (const f of [hole(AT.map.x, 0.042, 0.166), hole(AT.dome.x, 0.078, 0.122), (x: number, _y: number, z: number) => Math.max(0.343 - x, Math.abs(z) - 0.0095)]) left = cut(left, f).outside
  return toGeometry(left)
}

// ---------- lamps ----------
/** Ceiling lamp. Local axes of its seat: x forward, y up into the roof, z right. The switch lies along the front edge, ON to the car's left. */
function dome() {
  const L = AT.dome, H = L.h / 2, W = L.w / 2
  // short ends bowed out by 5 mm
  const out: [number, number, number][] = [[-H, -W + 0.005, 0.014], [-0.01, -W, 0.012], [0.01, -W, 0.012], [H, -W + 0.005, 0.014], [H, W - 0.005, 0.014], [0.01, W, 0.012], [-0.01, W, 0.012], [-H, W - 0.005, 0.014]]
  const open = box(0.0745, 0.1215, 0.011), LX = -0.0098, LW = 0.0545, SX = 0.0272
  const pill = box(0.0132, 0.062, 0.0062, SX), slot = box(0.0092, 0.036, 0.0044, SX)
  const b = bulb()
  return {
    bezel: merge([plate(holed(out, open), 0.001, 0.0092, 0.0026, 5), plate(holed(box(0.021, 0.1225, 0.003, SX + 0.0006), slot), -0.0015, 0.0045, 0.0006), plate(holed(pill, slot), -0.0052, 0.0022, 0.0007)]),
    tray: merge([sheet(box(0.0745, 0.1215, 0.01), 0.0028), ...SIDES.map(s => rbox(0.05, 0.007, 0.0012, 0.0004, 1).translate(LX, -0.0005, s * 0.0598)), rbox(0.0012, 0.0095, 0.12, 0.0004, 1).translate(0.0184, -0.001, 0), rbox(0.03, 0.003, 0.026, 0.001, 1).translate(LX, 0.0015, 0.043)]),
    lens: sheet(box(LW, 0.1195, 0.009, LX), -0.0058), rim: plate(holed(box(LW, 0.1195, 0.009, LX), box(LW - 0.003, 0.1165, 0.008, LX)), -0.0045, 0.0018, 0.0004),
    knob: merge([plate(rounded(box(0.0088, 0.0205, 0.004)), -0.003, 0.0058, 0.0014, 4), ...[-1, 1].map(s => rbox(0.007, 0.0007, 0.0012, 0.0003, 1).translate(0, -0.0089, s * 0.0055))]).translate(SX, 0, 0),
    glass: b.glass.translate(LX - 0.002, -0.0012, 0), metal: merge([b.ends.translate(LX - 0.002, -0.0012, 0), clips().translate(LX - 0.002, -0.0024, 0)]), screws: merge([screw(-0.026, 0.001, -0.048), screw(0.003, 0.001, 0.051)]),
    words: read(sheet(box(0.011, 0.058, 0.001, SX), -0.00745)),
  }
}
/** Map lamp: two lenses in one trapezoid frame, wider towards the rear. */
function mapLamp() {
  const h = AT.map.h / 2, a = 0.094, b = 0.086 // half widths at the rear and front edges
  const trap = (x0: number, x1: number, w0: number, w1: number, r: number): [number, number, number][] => [[x0, -w0, r], [x1, -w1, r], [x1, w1, r], [x0, w0, r]]
  const I = 0.018, wa = 0.0868, wb = 0.0805, k = bulb(), Z = 0.0205
  const half = (s: 1 | -1, y: number, e: number): THREE.BufferGeometry => sheet(s > 0 ? [[-I + e, 0.0006 + e, 0.001], [I - e, 0.0006 + e, 0.001], [I - e, wb - e, 0.004], [-I + e, wa - e, 0.004]] : [[-I + e, -wa + e, 0.004], [I - e, -wb + e, 0.004], [I - e, -0.0006 - e, 0.001], [-I + e, -0.0006 - e, 0.001]], y)
  const both = (g: () => THREE.BufferGeometry, z: number) => merge(SIDES.map(s => g().translate(0, 0, s * z)))
  return {
    frame: plate(holed(trap(-h, h, a, b, 0.012), trap(-I, I, wa, wb, 0.0045)), 0.001, 0.0065, 0.0022, 5),
    tray: merge([sheet(trap(-I - 0.002, I + 0.002, wa + 0.001, wb + 0.001, 0.004), 0.017), ...SIDES.flatMap(s => [rbox(0.036, 0.02, 0.0012, 0.0004, 1).translate(0, 0.008, s * 0.055), rbox(0.026, 0.017, 0.001, 0.0003, 1).rotateX(s * 0.45).translate(0, 0.008, s * 0.0085), rbox(0.04, 0.019, 0.001, 0.0003, 1).rotateY(s * -0.17).translate(0, 0.0085, s * 0.084)]), ...[-1, 1].map(s => rbox(0.001, 0.02, 0.166, 0.0003, 1).translate(s * (I + 0.001), 0.0075, 0))]),
    plates: both(() => rbox(0.03, 0.0008, 0.022, 0.0003, 1).translate(0, 0.0135, 0), 0.034), post: rbox(0.036, 0.02, 0.001, 0.0003, 1).translate(0, 0.007, 0),
    lens: SIDES.map(s => half(s, -0.0032, 0)), glass: SIDES.map(s => bulb().glass.rotateY(PI / 2).translate(0, 0.0075, s * Z)), metal: merge(SIDES.flatMap(s => [k.ends.clone().rotateY(PI / 2).translate(0, 0.0075, s * Z), clips().rotateY(PI / 2).translate(0, 0.0065, s * Z)])),
    pins: SIDES.map(s => merge([cyl(0.004, 0.011, 16).translate(0, 0.0095, 0), cyl(0.0026, 0.006, 16, 0.0032).translate(0, 0.002, 0)]).rotateX(s * 0.14).translate(0.002, 0, s * 0.0675)), screws: both(() => screw(0.004, 0.0158, 0, 0.004), 0.0455),
  }
}

// ---------- sunvisor ----------
/** Local axes: hinge line along z with the origin at its inner end, x rearwards negative, y up; drawn for the car's right. */
function visor() {
  const V = AT.visor, w = V.w, d = V.deep, t = V.thick
  // the front edge is cut away by the clip and the outer arm; corners at the rear are generous (PHOTO)
  const c: [number, number, number][] = [[-d, 0.004, 0.042], [0.007, 0, 0.017], [0.007, 0.034, 0.005], [-0.012, 0.038, 0.005], [-0.012, 0.084, 0.005], [0.007, 0.088, 0.005], [0.006, w - 0.045, 0.02], [-0.012, w - 0.006, 0.02], [-d + 0.014, w, 0.05]]
  const body = plate(rounded(c), t / 2, t, 0.0062, 7, 14)
  const flap = plate(holed([[-d + 0.03, 0.12, 0.018], [-0.04, 0.11, 0.012], [-0.04, w - 0.12, 0.012], [-d + 0.03, w - 0.13, 0.018]], [[-d + 0.0312, 0.1212, 0.018], [-0.0412, 0.1112, 0.012], [-0.0412, w - 0.1212, 0.012], [-d + 0.0312, w - 0.1312, 0.018]]), -t / 2 + 0.0002, 0.0006, 0.0001, 1, 12)
  const arm = merge([cyl(0.0042, w - 0.09, 16).rotateX(PI / 2).translate(-0.0045, 0, 0.04 + (w - 0.09) / 2)])
  return { body, rod: arm, pocket: flap, cover: plate(rounded(box(0.066, 0.128, 0.008, -d / 2 - 0.004, w / 2)), t / 2 + 0.0024, 0.003, 0.001, 3), mirror: rounded3(-d / 2 - 0.004, w / 2, t / 2 + 0.0008), label: read(sheet(box(0.026, 0.12, 0.002, -d + 0.045, 0.2), -t / 2 - 0.0004), -1) }
}
const rounded3 = (x: number, z: number, y: number) => new THREE.ShapeGeometry(rounded(box(0.052, 0.108, 0.004)), 6).rotateX(-PI / 2).scale(1, 1, -1).translate(x, y, z)
/** Clip that holds the visor's inner end: a round-nosed hook with a gap towards the rear (PHOTO). Local axes of its seat. */
const clip = () => merge([cyl(0.0135, 0.004, 28, 0.0145).translate(0, -0.0015, 0), rbox(0.02, 0.011, 0.02, 0.0042, 4).translate(0.002, -0.0085, 0), ...[0, 1].map(k => rbox(0.018, 0.0045, 0.022, 0.002, 3).rotateZ(k ? 0.12 : -0.1).translate(-0.0095, k ? -0.0065 : -0.0175, 0))])
/** Outer pivot: a boss with two screws under it, and the elbow that carries the rod. */
const pivot = () => ({ boss: merge([plate(rounded(box(0.034, 0.05, 0.012)), 0.001, 0.0085, 0.003, 4), cyl(0.0082, 0.012, 20).translate(0, -0.012, -0.012)]), screws: merge([screw(0.0085, -0.0078, 0.012, 0.0032), screw(-0.0085, -0.0078, 0.012, 0.0032)]) })

// ---------- grab handle ----------
/** Fixed arch with a capped foot at each end; section 21 x 12 mm. x along the car, y up into the roof. */
function handle() {
  const L = 0.094, N = 40, K = 14, p: number[] = [], ix: number[] = []
  for (let j = 0; j <= N; j++) {
    const u = (j / N) * 2 - 1, a = Math.abs(u), x = u * L, foot = ss(0.72, 1, a), y = -0.036 * Math.pow(1 - Math.pow(a, 2.9), 0.75) - 0.002, w = mix(0.0098, 0.0125, foot), h = mix(0.0064, 0.0055, foot)
    for (let k = 0; k <= K; k++) { const t = (k / K) * 2 * PI, c = Math.cos(t), s = Math.sin(t); p.push(x, y + Math.sign(s) * Math.pow(Math.abs(s), 0.75) * h, Math.sign(c) * Math.pow(Math.abs(c), 0.75) * w); if (j && k) { const q = j * (K + 1) + k; ix.push(q, q - 1, q - K - 2, q, q - K - 2, q - K - 1) } }
  }
  const bar = new THREE.BufferGeometry(); bar.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); bar.setIndex(ix); bar.computeVertexNormals()
  const feet = SIDES.map(s => plate(rounded(box(0.036, 0.0255, 0.008, s * 0.094)), 0.002, 0.0125, 0.0035, 5))
  const caps = merge(SIDES.map(s => plate(rounded(box(0.023, 0.0175, 0.004, s * 0.097)), -0.0095, 0.0022, 0.0008, 3)))
  return { grip: merge([bar, ...feet]), caps }
}
/** Coat hook, moulded beside the rear foot of one handle (DRAWING). */
const hook = () => { const c = new THREE.CatmullRomCurve3([[0, -0.006, 0], [0, -0.02, -0.002], [0, -0.03, -0.01], [0, -0.028, -0.02], [0, -0.02, -0.024]].map(q => new THREE.Vector3(...q))); return merge([new THREE.TubeGeometry(c, 24, 0.0042, 10).scale(1.5, 1, 1), new THREE.SphereGeometry(0.0046, 12, 10).scale(1.5, 1, 1).translate(0, -0.02, -0.024)]).translate(-0.122, 0, 0) }

// ---------- interior mirror ----------
export const MIRROR = { at: [0.458, 1.315, -0.003] as V3, w: 0.219, h: 0.06, eye: [-0.28, 1.17, 0.36] as V3, rear: [-1.66, 1.235, 0] as V3, ball: 0.036 }
/** Outline of the housing: rounded ends, long edges bowed slightly (PHOTO). */
const rim = (k: number, n = 96): P2[] => Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * PI, c = Math.cos(t), s = Math.sin(t), e = 0.5; const x = Math.sign(c) * Math.pow(Math.abs(c), 0.36) * (MIRROR.w / 2), y = Math.sign(s) * Math.pow(Math.abs(s), e) * (MIRROR.h / 2); return [x - Math.sign(x) * Math.min(Math.abs(x), k), y - Math.sign(y) * Math.min(Math.abs(y), k)] })
function mirror() {
  // rings from the inner lip round the front edge to the back: [inset, z]; the glass faces +z
  const rings: P2[] = [[0.0052, -0.003], [0.0042, 0.0004], [0.0024, 0.0016], [0.0008, 0.0006], [0, -0.0025], [0.0004, -0.009], [0.0022, -0.016], [0.0062, -0.0225], [0.0125, -0.0268], [0.02, -0.029], [0.0285, -0.0297]], n = 96, p: number[] = [], ix: number[] = []
  rings.forEach(([k, z], j) => rim(k, n).forEach(([x, y], i) => { p.push(x, y, z); if (j) { const a = j * n + i, b = j * n + ((i + 1) % n); ix.push(a, b - n, a - n, a, b, b - n) } }))
  const last = (rings.length - 1) * n; p.push(0, 0, -0.0298); for (let i = 0; i < n; i++) ix.push(last + i, last + n, last + ((i + 1) % n))
  const shell = new THREE.BufferGeometry(); shell.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); shell.setIndex(ix); shell.computeVertexNormals()
  const glass = new THREE.ShapeGeometry(new THREE.Shape(rim(0.0048).map(q => new THREE.Vector2(...q)))).translate(0, 0, -0.0005)
  const socket = merge([new THREE.LatheGeometry(([[0.0155, 0], [0.0145, 0.005], [0.0118, 0.0085], [0.0098, 0.0095]] as P2[]).map(q => new THREE.Vector2(...q)), 28).rotateX(-PI / 2).translate(0, 0.003, -0.029)])
  // tab: hangs 12 mm below the housing, ribbed on the driver's side
  const lever = merge([rbox(0.0145, 0.021, 0.0045, 0.0018, 3).rotateX(0.12).translate(0, -0.0115, 0), ...[0, 1, 2].map(k => rbox(0.011, 0.0008, 0.0008, 0.0003, 1).translate(0, -0.0145 - k * 0.0022, 0.0023 - k * 0.0003))])
  return { shell: merge([shell, socket]), glass, lever }
}
/** Which way the glass faces: halfway between the driver's eye and the tailgate window. */
export function aim() {
  const m = new THREE.Vector3(...MIRROR.at), n = new THREE.Vector3(...MIRROR.eye).sub(m).normalize().add(new THREE.Vector3(...MIRROR.rear).sub(m).normalize()).normalize(), x = new THREE.Vector3(0, 1, 0).cross(n).normalize()
  return new THREE.Matrix4().makeBasis(x, new THREE.Vector3().crossVectors(n, x), n).setPosition(m)
}
function stay() {
  const ball = new THREE.Vector3(0, 0.003, -MIRROR.ball).applyMatrix4(aim()), path = new THREE.CatmullRomCurve3([[0.325, 1.434, 0], [0.346, 1.433, 0], [0.372, 1.422, 0], [0.412, 1.397, -0.0005], [0.452, 1.366, -0.001], [ball.x - 0.003, ball.y + 0.018, ball.z], [ball.x, ball.y + 0.004, ball.z]].map(q => new THREE.Vector3(...(q as V3))))
  // channel, open towards the glass: outline across the arm as [out from the driver, sideways]
  const U: P2[] = [[-0.0045, -0.006], [0.0045, -0.0065], [0.0045, -0.0048], [-0.0022, -0.0043], [-0.0022, 0.0043], [0.0045, 0.0048], [0.0045, 0.0065], [-0.0045, 0.006]], N = 44, gs: THREE.BufferGeometry[] = []
  for (let k = 0; k < U.length; k++) { // one strip per face, so the edges stay crisp
    const a = U[k], b = U[(k + 1) % U.length], p: number[] = [], ix: number[] = []
    for (let j = 0; j <= N; j++) { const c = path.getPoint(j / N), t = path.getTangent(j / N), nx = -t.y, ny = t.x, s = mix(1.15, 0.85, j / N); for (const [o, w] of [a, b]) p.push(c.x + nx * o * s, c.y + ny * o * s, c.z + w * s); if (j) { const q = j * 2; ix.push(q, q - 1, q - 2, q, q + 1, q - 1) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); gs.push(g)
  }
  const foot = put(plate(rounded(box(0.046, 0.046, 0.009)), 0.004, 0.004, 0.0008), new THREE.Matrix4().makeRotationZ(-0.24).setPosition(0.318, 1.438, 0)), top = new THREE.SphereGeometry(0.0088, 20, 14).translate(0.342, 1.4335, 0)
  const s = [[0.014, 0.014], [0.014, -0.014], [-0.014, 0]].map(([x, z]) => put(screw(x, -0.001, z, 0.004), new THREE.Matrix4().makeRotationZ(-0.24).setPosition(0.318, 1.438, 0)))
  return { arm: merge([...gs, foot, top, new THREE.SphereGeometry(0.0095, 22, 16).translate(ball.x, ball.y, ball.z)]), screws: merge(s) }
}

/** PHOTO (A10): a small flat cap low on the back of the swelling over the belt reel, z -0.41 to -0.35. */
const capSeat = () => { let v = -1.375; for (; v < -1.3; v += 0.001) if (at(v, sAt(v, 0.38), -1)[1] < AT.reel.low + 0.026) break; return seat(v, sAt(v, 0.38), -1, 0.006) }
const sAt = (v: number, z: number) => { let a = 0, b = 1; for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if (at(v, m)[2] < z) a = m; else b = m } return a }

export function buildRoof() {
  const V = AT.visor, H = handle(), P = pivot(), D = dome(), L = mapLamp(), v = visor()
  const mapAt = seatAt(AT.map.x, 0), domeAt = seatAt(AT.dome.x, 0), all = <T extends object>(o: T, m: THREE.Matrix4) => { const go = (g: unknown): void => { if (g instanceof THREE.BufferGeometry) put(g, m); else if (Array.isArray(g)) g.forEach(go) }; Object.values(o).forEach(go); return o }
  const capAt = seatAt(0.3135, 0), cap = put(plate(rounded([[-0.031, -0.0285, 0.009], [0.023, -0.026, 0.004], [0.023, 0.026, 0.004], [-0.031, 0.0285, 0.009]]), 0.0008, 0.0024, 0.0009), capAt)
  // visor frame: hinge line from the clip end to the outer pivot, tilted with the lining there
  const a = new THREE.Vector3().setFromMatrixPosition(seatAt(V.hinge - 0.02, V.inner + 0.03)), b = new THREE.Vector3().setFromMatrixPosition(seatAt(V.hinge - 0.035, V.inner + V.w - 0.02)), z = b.clone().sub(a).normalize()
  const r = new THREE.Vector3().setFromMatrixPosition(seatAt(V.hinge - V.deep, V.inner + V.w / 2)), mid = a.clone().add(b).multiplyScalar(0.5), x = mid.sub(r); x.addScaledVector(z, -x.dot(z)).normalize()
  const y = new THREE.Vector3().crossVectors(z, x), o = a.clone().addScaledVector(z, -0.03).addScaledVector(y, -0.0145)
  const visorAt = new THREE.Matrix4().makeBasis(x, y, z).setPosition(o), clipAt = seatAt(V.hinge - 0.008, AT.clip), pivotAt = seatAt(V.hinge - 0.034, V.inner + V.w - 0.018)
    const handles = AT.handles.flatMap(h => SIDES.map(s => ({ m: seat(h, 0.865, s) })))
  return {
    lining: lining(), cap, dome: all(D, domeAt), map: all(L, mapAt),
    domeSlide: new THREE.Vector3(0, 0, 0.0075).transformDirection(domeAt).multiplyScalar(0.0075).toArray(), domeUp: new THREE.Vector3(0, 1, 0).transformDirection(domeAt).toArray(), mapUp: new THREE.Vector3(0, 1, 0).transformDirection(mapAt).toArray(),
    visor: v, visorAt: [...visorAt.elements],
    clip: put(clip(), clipAt), pivot: put(P.boss, pivotAt), pivotScrews: put(P.screws, pivotAt), // the car's right; the left is a mirror image
    grips: handles.map(h => put(H.grip.clone(), h.m)), caps: merge(handles.map(h => put(H.caps.clone(), h.m))), hook: put(hook(), seat(AT.handles[1], 0.865, -1)),
    studs: merge(SIDES.map(s => put(merge([cyl(0.0125, 0.0022, 28, 0.0135), cyl(0.0052, 0.0008, 20).translate(0, -0.0014, 0)]), seatAt(AT.studs[0], s * AT.studs[1])))),
    anchorCap: put(plate(rounded(box(0.026, 0.06, 0.003)), -0.0004, 0.0032, 0.0008, 3), capSeat()),
    mirror: mirror(), mirrorAt: [...aim().elements], stay: stay(),
  }
}

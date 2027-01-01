/**
 * Small detail of the lower body as the underside photos show it (v5664_26, 28 and 30, a 2006 US car laid flat with the camera fit, about 10 mm in plan):
 * the front cross member's ends outboard of the rails, the plates behind the front wheels with their two bolts, plugs, and sealer along the joints.
 * CHART: hole g, which one of the two bolts fills. EST: every height not printed on the chart, sections, bolt sizes, and the sealer's width and thickness.
 */
import * as THREE from 'three'
import { refine, type Mesh } from '../../geo/body'
import { cyl, floorTop, latheZ, merge } from '../chassis/geo'
import { ease, fold, mix, stops, type Strip } from './fold'
import { BASE, CHART, SILL, type V3 } from './layout'
import { crease, hole, weldRow, type Weld } from './mesh'
import { RAIL } from './rail'

const FLANGE = 0.014, GAP = 0.0012, SIDES = [1, -1] as const
/** End of the member between rail and sill: front and rear edge, outer end, the raised oval in its face, and its open hole. */
export const OUTRIGGER = { a: 0.686, b: 0.585, low: BASE + CHART.i.h / 1000, end: 0.634, oval: { x: 0.643, z: 0.612, w: 0.014, l: 0.024, h: 0.007 }, hole: [0.618, 0.556, 5] }
/** Plate over the rail's outer edge behind the wheel, with a low ring pressed round each bolt. Outer edge by x; the bolts are at z of chart hole g. */
export const GUSSET = { rear: 0.772, front: 0.93, edge: [[0.772, 0.598], [0.8, 0.598], [0.9, 0.497], [0.93, 0.462]] as [number, number][], bolts: [CHART.g.x, 0.784], z: CHART.g.z, lap: 0.022, gap: 0.0024, ring: { r: 0.024, w: 0.005, h: 0.0016 } }
const floorY = (x: number, z: number) => floorTop(x, z) - GAP
const lerp = (t: [number, number][], x: number) => { for (let i = 1; i < t.length; i++) if (x <= t[i][0]) return mix(t[i - 1][1], t[i][1], Math.max(0, (x - t[i - 1][0]) / (t[i][0] - t[i - 1][0]))); return t[t.length - 1][1] }

export function outrigger(s: 1 | -1): Mesh {
  const { a, b, low, end, oval: O, hole: [hx, hz, r] } = OUTRIGGER, z0 = RAIL.outer(0.64) + GAP
  let m = fold('z', stops(z0, end + 0.016, 0.02, [end - 0.004, end + 0.006]).map((z): Strip => {
    const f = floorY(0.64, z), y = mix(low, f - 0.001, ease(end - 0.004, end + 0.014, z)); return { at: z * s, pts: [[a + FLANGE, floorY(a + FLANGE, z)], [a + 0.004, floorY(a + 0.004, z)], [a - 0.004, y], [b + 0.004, y], [b, floorY(b, z)], [b - FLANGE, floorY(b - FLANGE, z)]] }
  }))
  const d = (x: number, z: number) => { const v = Math.max(0, Math.abs(Math.abs(z) - O.z) - (O.l - O.w)); return Math.hypot(x - O.x, v) }
  m = refine(m, (x, y, z) => d(x, z) < O.w + 0.008 && Math.abs(y - low) < 0.004, 2)
  for (let k = 0; k < m.p.length; k += 3) if (Math.abs(m.p[k + 1] - low) < 0.004) m.p[k + 1] += O.h * (1 - ease(O.w - 0.005, O.w + 0.001, d(m.p[k], m.p[k + 2])))
  return hole(m, [hx, low, hz * s], r)
}
export function gusset(s: 1 | -1): Mesh {
  const G = GUSSET, R = G.ring, top = (x: number, z: number) => (x < 0.83 ? floorY(x, Math.min(z, 0.64)) : mix(floorY(0.83, 0.6), BASE - 0.03, ease(0.83, 0.87, x)))
  let m = fold('x', stops(G.rear - 0.012, G.front, 0.008).map((x): Strip => {
    const o = lerp(G.edge, x), i = RAIL.outer(Math.max(x, 0.76)) - mix(G.lap, 0.003, ease(0.892, 0.905, x)) /* clear of the seat for the subframe's bolt, z up to 0.452 */, low = RAIL.low(x) - G.gap, y = (z: number) => mix(top(x, z), low, ease(G.rear - 0.012, G.rear + 0.002, x))
    return { at: x, pts: ([[i, low], [Math.max(i + 0.004, o), y(o)], [o + 0.01, top(x, o + 0.01)], [o + 0.02, top(x, o + 0.02)]] as [number, number][]).map(([z, q]) => [z * s, q] as [number, number]) }
  }), 0.006, 8)
  const near = (x: number, z: number) => Math.min(...G.bolts.map(c => Math.hypot(x - c, Math.abs(z) - G.z)))
  m = refine(m, (x, _, z) => near(x, z) < R.r + R.w + 0.004, 1); m = crease(m, (x, _, z) => near(x, z), [R.r - R.w, R.r - R.w / 2, R.r, R.r + R.w / 2, R.r + R.w])
  for (let k = 0; k < m.p.length; k += 3) m.p[k + 1] -= R.h * (1 - ease(0, R.w, Math.abs(near(m.p[k], m.p[k + 2]) - R.r)))
  return m
}
/** Hexagon head on a washer, facing down; y is the sheet it sits on. */
const bolt = (x: number, y: number, z: number, r = 0.0105) => merge([cyl(r * 1.6, 0.0022, 28).translate(x, y - 0.0011, z), cyl(r * 1.12, r * 0.9, 6).translate(x, y - 0.0022 - r * 0.45, z)])
export const gussetBolts = () => merge(SIDES.flatMap(s => GUSSET.bolts.map(x => bolt(x, RAIL.low(x) - GUSSET.gap, GUSSET.z * s))))

/** Plugs in the floor: x, z, radius. PHOTO: one in each rear footwell; the large one is in chart hole j, which the photos show in the floor itself (the chart prints a height 40 to 60 mm lower). */
export const PLUGS: V3[] = [[-0.612, -0.392, 0.0125], [-0.612, 0.32, 0.0125], ...SIDES.map((s): V3 => [CHART.j.x, CHART.j.z * s, CHART.j.d / 2000 + 0.0015])]
/** Plugs in the flat under each sill. PHOTO: 119 mm apart, six seen on each side; the rest follow the same spacing. EST: 13 mm further in than seen, to sit on this sill's flat. */
const SILL_PLUG = { from: 0.449, step: 0.1195, n: 11, z: 0.6755, r: 0.0165 }
/** Flush cap seen from below: a thin lip round a face that is a little sunk. */
const cap = (r: number) => latheZ([[r, 0], [r - 0.0012, 0.0018], [r - 0.004, 0.0004], [0, 0.0005]], r > 0.02 ? 36 : 22).rotateX(Math.PI / 2)
const plugs = () => [
  ...PLUGS.map(([x, z, r]) => cap(r).translate(x, floorY(x, z) + GAP, z)),
  ...SIDES.flatMap(s => Array.from({ length: SILL_PLUG.n }, (_, k) => {
    const a = [SILL.inner, SILL.floor + 0.008], b = [SILL.pinch - 0.004, SILL.seam], t = (SILL_PLUG.z - a[0]) / (b[0] - a[0]), tilt = Math.atan2(a[1] - b[1], b[0] - a[0])
    return cap(SILL_PLUG.r).rotateX(tilt * s).translate(SILL_PLUG.from - k * SILL_PLUG.step, mix(a[1], b[1], t), SILL_PLUG.z * s)
  })),
]
/** Lines of sealer, right side: along the edges of members and the joint with the sill. */
const SEAMS: [number, number][][] = [
  [[-0.2645, 0.12], [-0.2645, 0.47]], [[0.7145, 0.1], [0.7145, 0.33]], [[0.5755, 0.1], [0.5755, 0.33]], [[0.7005, 0.462], [0.7005, 0.646]], [[0.5705, 0.462], [0.5705, 0.646]], [[0.815, 0.648], [0.42, 0.648]], [[0.22, 0.648], [-0.09, 0.648]],
  [[-0.712, 0.15], [-0.712, 0.45]], [[-0.602, 0.15], [-0.602, 0.44]],
]
const BEAD = { w: 0.0042, h: 0.0019 }
/** A bead laid by hand: its width wanders a little. */
function bead(path: [number, number][], s: number) {
  const [[x0, z0], [x1, z1]] = path, l = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(l / 0.012), u = [-(z1 - z0) / l, (x1 - x0) / l], p: number[] = [], i: number[] = []
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = mix(x0, x1, t), z = mix(z0, z1, t), end = Math.min(1, Math.min(k, n - k) / 1.5 + 0.25), w = BEAD.w * end * (1 + 0.18 * Math.sin(k * 1.7 + x0 * 40) + 0.1 * Math.sin(k * 0.63))
    for (const [a, h] of [[-1, 0], [-0.6, 0.8], [0, 1], [0.6, 0.8], [1, 0]]) { const px = x + u[0] * a * w, pz = z + u[1] * a * w; p.push(px, floorTop(px, pz * s) - 0.0004 - BEAD.h * h * end, pz * s) }
    if (k) for (let j = 0; j < 4; j++) { const q = k * 5 + j, r = q - 5; i.push(r, q, r + 1, r + 1, q, q + 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); return g
}
/** Shares pieces out by area, about half a metre each, so that those out of view or tiny are left out. */
function areas(gs: THREE.BufferGeometry[]) {
  const m = new Map<string, THREE.BufferGeometry[]>()
  for (const g of gs) { g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()), k = `${Math.round(c.x / 0.5)} ${c.z > 0}`; m.set(k, [...(m.get(k) ?? []), g]) }
  return [...m.values()].map(merge)
}
/** Drawn double sided. */
export const trim = () => ({ plugs: areas(plugs()), sealer: areas(SIDES.flatMap(s => SEAMS.map(q => bead(q, s)))) })
/** A lighter spot weld than mesh.ts has, for the many under the floor: eight faces. */
export const smallWeld = () => new THREE.ConeGeometry(0.00275, 0.0008, 8, 1, true).translate(0, 0.0004, 0)
export function detailWelds(): Weld[] {
  const out: Weld[] = [], { a, b } = OUTRIGGER
  for (const s of SIDES) for (const x of [a + 0.0085, b - 0.0065]) out.push(...weldRow([x, 0, 0.47 * s], [x, 0, 0.63 * s], [0, -1, 0]).map(w => ({ at: [w.at[0], floorY(w.at[0], w.at[2]) - 0.0002, w.at[2]] as V3, n: w.n })))
  return out
}

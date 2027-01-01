import * as THREE from 'three'
import { sideZ } from '../../../geo/body'
import { cyl, floorTop, latheZ, merge, rbox, rest, tube, type V3 } from '../../chassis/geo'

/** Control unit, impact sensors, belt pretensioners and their leads: shapes only. Places are DRAWING (manual, SRS Component Location Index); sizes and exact positions EST. */
const PI = Math.PI, SIDES = [-1, 1] as const
/** Radius of a lead: any thicker and it shows through the carpet on the tunnel's side. EST */
const LEAD = 0.0024
/** Lays a lead of radius r on the floor pan, inside the carpet, through points given as [x, z]. It touches the steel on slopes as on the flat, so it neither dips through a press line nor shows through the carpet. */
export function underCarpet(route: [number, number][], r = LEAD) {
  const out: V3[] = [], over = (x: number, z: number) => rest(x, z, r + 0.0005, 1)
  route.slice(1).forEach(([x, z], k) => { const [a, b] = route[k], n = Math.ceil(Math.hypot(x - a, z - b) / 0.012); for (let i = k ? 1 : 0; i <= n; i++) { const px = a + ((x - a) * i) / n, pz = b + ((z - b) * i) / n; out.push([px, over(px, pz), pz]) } })
  return out
}
/**
 * The carpet over the control unit, bridging the hollow it sits in. MANUAL: "Remove the center console. Pull down the carpet, then disconnect the connectors", so on the car neither
 * the unit nor its plugs can be seen. Its shape is EST: 9 mm above the unit, drawn in between the two rear foot ducts.
 */
export function unitCarpet() {
  const e = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }, mix = (a: number, b: number, t: number) => a + (b - a) * t
  const rows = Array.from({ length: 15 }, (_, i) => { const x = mix(0.648, 0.898, i / 14), half = mix(0.112, 0.0745, e(0.71, 0.765, x)) + 0.03 * e(0.85, 0.89, x), top = 0.3385 + 0.02 * e(0.868, 0.898, x) + 0.006 * e(0.68, 0.648, x)
    return Array.from({ length: 19 }, (_, j) => { const z = -Math.cos((j / 18) * PI) * half, under = floorTop(x, z) + 0.009, k = e(1, 0.86, Math.abs(z) / half) * e(0.648, 0.668, x) * e(0.898, 0.88, x); return [x, mix(under, Math.max(under, top), k), z] as V3 }) })
  const p = new Float32Array(rows.flat(2)), g = new THREE.BufferGeometry(), ix: number[] = []; for (let i = 0; i < 14; i++) for (let j = 0; j < 18; j++) { const a = i * 19 + j; ix.push(a, a + 1, a + 19, a + 1, a + 20, a + 19) }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(rows.flat().flatMap(q => [q[0], q[2]])), 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/**
 * Side impact sensors, x, height and the way their plug points, right and left. DRAWING (Honda, SRS Component Location Index, right-hand drive, and the floor harness drawings of that car): on the sill's inner wall
 * at the foot of the centre pillar, under the harness, plug to the front on the right and to the rear on the left. EST: the exact place, to 5 cm, and the size, which has to fit behind the sill trim here.
 */
export const SIDE = [{ k: 1, x: -0.245, y: 0.279, to: 1 }, { k: -1, x: -0.245, y: 0.262, to: -1 }] as const
export function buildSensors() {
  // bolted through the carpet to the floor under the console, below the gear cables; its height follows the floor
  const ux = 0.8, uy = floorTop(ux, 0) + 0.0265, px = -0.25, zAt = (y: number) => sideZ(px, y) - 0.088, rz = zAt(0.415)
  const route = SIDES.map(s => underCarpet([[0.717, s * 0.062], [0.722, s * 0.2], [0.3, s * 0.5], [0, s * 0.62], [-0.2, s * 0.64]])), cut = route[0].findIndex(q => q[0] < 0.36)
  return {
    carpet: unitCarpet(),
    unit: merge([rbox(0.12, 0.022, 0.1, 0.005).translate(ux, uy, 0), ...[[0.05, 0.056], [0.05, -0.056], [-0.05, 0.056]].map(([a, b]) => rbox(0.024, 0.004, 0.022, 0.001).translate(ux + a, uy - 0.011, b))]),
    legs: merge(([[0.05, 0.06], [0.05, -0.06], [-0.05, 0.06]] as const).flatMap(([a, b]) => [rbox(0.016, 0.016, 0.004, 0.001).translate(ux + a, uy - 0.018, b), cyl(0.006, 0.006, 6).translate(ux + a, uy - 0.006, b)])),
    plugs: merge([-0.026, 0.026].map(z => rbox(0.02, 0.017, 0.044, 0.003).translate(ux - 0.068, uy, z))),
    sensors: merge([...SIDE.flatMap(q => [rbox(0.044, 0.033, 0.012, 0.004).translate(q.x, q.y, q.k * 0.6485), latheZ([[0.0035, 0.0012], [0.007, 0.0012], [0.007, 0], [0.0035, 0]], 20).scale(1, 1, q.k).translate(q.x, q.y, q.k * (0.6425 - 0.0012))]),
      // front: inside each front corner
      ...SIDES.map(s => rbox(0.03, 0.045, 0.036, 0.005).translate(1.58, 0.5, s * 0.56))]),
    sensorPlugs: merge([...SIDE.map(q => rbox(0.016, 0.014, 0.01, 0.003).translate(q.x + q.to * 0.03, q.y, q.k * 0.6485)), ...SIDES.map(s => rbox(0.016, 0.016, 0.016, 0.003).translate(1.558, 0.5, s * 0.56))]),
    reel: merge(SIDES.flatMap(s => [cyl(0.03, 0.026, 32).rotateX(PI / 2).translate(px, 0.415, s * rz), rbox(0.056, 0.08, 0.004, 0.0015).translate(px, 0.415, s * (rz + 0.016)), cyl(0.034, 0.006, 32).rotateX(PI / 2).translate(px, 0.415, s * (rz - 0.015))])),
    tension: merge(SIDES.flatMap(s => [cyl(0.0095, 0.062, 20).rotateZ(PI / 2 - 0.12).translate(px, 0.37, s * rz), cyl(0.0115, 0.018, 20).rotateZ(PI / 2 - 0.12).translate(px + 0.022, 0.372, s * rz)])),
    tPlugs: merge(SIDES.map(s => rbox(0.012, 0.016, 0.014, 0.002).translate(px - 0.034, 0.367, s * rz))),
    // enough rings that the leads bend with the floor instead of cutting its corners
    looms: merge(route.map((r, i) => tube([[ux - 0.076, uy, SIDES[i] * 0.026], [ux - 0.09, uy - 0.006, SIDES[i] * 0.04], ...r.slice(0, cut + 1)], LEAD, 150, 6))),
    // beside the seats the floor drops too steeply for a lead to stay hidden under the carpet, so from the seat's front edge back it runs in a black sleeve. EST
    sleeves: merge(route.map(r => tube(r.slice(cut), LEAD + 0.0002, 170, 6))),
  }
}

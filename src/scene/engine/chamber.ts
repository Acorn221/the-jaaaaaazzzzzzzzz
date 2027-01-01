/**
 * Combustion chamber roof and piston crown, millimetres. x and z from the bore axis (x towards the intake side, z towards the timing chain),
 * roof heights from the underside of the head, crown heights from the flush line at `pinToCrown`.
 * Shape from Fig. 3, 4 and 6 of Honda's L13A paper: a low pent roof that follows the 15 degree valve faces, narrower than the bore on the intake and
 * exhaust sides, over a flat-bottomed bowl between sloping ledges. Fig. 6 is stretched: its bore outline gives 11.44 px/mm across and 12.74 along.
 * Volumes: Honda gives 22.0 cm3 for the chamber in the head; the 10.8 compression ratio leaves 12.2 cm3 for bowl, gasket and ledges.
 * `peak`, `fall` and `rim` are set so that both volumes come out right; chamber.test.ts checks them.
 */
import { ENGINE } from '../../data/spec'
import { VG } from '../../sim/kinematics'

/** Thickness of the head gasket [E] */
export const GASKET = 0.6
const tan = Math.tan(ENGINE.valveHalfAngle), L = VG.valveLength * 1000, OFF = VG.axisX * 1000
/** Along the crank from the bore centre to each valve [Fig. 6: 11.7 and 11.8] */
export const VALVE_Z = 11.8
/** Middle of each closed valve's face: side, x, y, z, head radius */
export const VALVES = ([1, -1] as const).map(s => ({ s, x: OFF + s * (VG.tip[0] * 1000 - L * Math.sin(ENGINE.valveHalfAngle)), y: VG.tip[1] * 1000 - L * Math.cos(ENGINE.valveHalfAngle) - GASKET, z: -s * VALVE_Z, r: (s > 0 ? ENGINE.valveInD : ENGINE.valveExD) * 500 }))
export const ROOF = { peak: 9.6, side: 28, fall: 2, bore: 36.6 }
export const BOWL = { floor: 19.8, lip: 27.3, deep: 5.5, rim: 0.53, edge: 2.2, out: 36 }

const smin = (a: number, b: number, k: number) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - (h * h * k) / 4 }
/** Roof height over a point of the bore */
export function roofAt(x: number, z: number) {
  const r = Math.hypot(x, z), e = VALVES[0], q = VALVES[1]
  const pent = smin(ROOF.peak, smin(e.y - (x - e.x) * tan, q.y + (x - q.x) * tan, 3), 3)
  let h = Math.min(pent, 1 + (ROOF.side - Math.abs(x)) * 0.62, (ROOF.bore - r) * ROOF.fall + 0.4)
  for (const v of VALVES) { // pocket round each valve head, level with its face
    const d = Math.hypot(x - v.x, z - v.z) - v.r - 1.2, f = v.y - v.s * (x - v.x) * tan
    h = Math.max(h, Math.min(f, f - d * 1.4, (ROOF.bore - r) * 3))
  }
  return Math.max(0, h)
}
/** Crown height at a radius: negative is below the flush line */
export function crownAt(r: number) {
  const B = BOWL; if (r <= B.floor) return B.rim - B.deep
  if (r < B.lip) { const t = (r - B.floor) / (B.lip - B.floor); return B.rim - B.deep * (1 - t * t * (3 - 2 * t)) }
  return B.rim - (B.edge * (r - B.lip)) / (B.out - B.lip)
}
const f = (v: number) => v.toFixed(4)
/** The same two functions for the gas shader */
export const GLSL = /* glsl */`
  float smin2(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
  float roof(vec2 p) {
    float r = length(p), pent = smin2(${f(ROOF.peak)}, smin2(${f(VALVES[0].y)} - (p.x - ${f(VALVES[0].x)}) * ${f(tan)}, ${f(VALVES[1].y)} + (p.x - (${f(VALVES[1].x)})) * ${f(tan)}, 3.), 3.);
    float h = min(min(pent, 1. + (${f(ROOF.side)} - abs(p.x)) * .62), (${f(ROOF.bore)} - r) * ${f(ROOF.fall)} + .4), d, q;
    ${VALVES.map(v => `d = distance(p, vec2(${f(v.x)}, ${f(v.z)})) - ${f(v.r + 1.2)}; q = ${f(v.y)} - (${f(v.s)}) * (p.x - (${f(v.x)})) * ${f(tan)}; h = max(h, min(min(q, q - d * 1.4), (${f(ROOF.bore)} - r) * 3.));`).join('\n    ')}
    return max(h, 0.);
  }
  float crown(float r) {
    float t = clamp((r - ${f(BOWL.floor)}) / ${f(BOWL.lip - BOWL.floor)}, 0., 1.);
    return r < ${f(BOWL.lip)} ? ${f(BOWL.rim)} - ${f(BOWL.deep)} * (1. - t * t * (3. - 2. * t)) : ${f(BOWL.rim)} - ${f(BOWL.edge / (BOWL.out - BOWL.lip))} * (r - ${f(BOWL.lip)});
  }`

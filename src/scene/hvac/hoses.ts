/**
 * Heater hoses from the bulkhead to the engine, their clamps and grommets, and the two connections they push on to. Metres, car axes.
 * PARTS LIST (85181): water in hose 79721-SAA-900, water outlet hose 79725-SAA-000, two grommets 79731-SAA-E00, three clamps 91405-PK1-003 (21.7 mm), one clip 90661-S04-003.
 * DRAWING: American catalogue, "Water Hose": the outlet hose is the upper one, runs along, drops and goes forward; the water in hose is an S below it, and the odd clip is
 * at its engine end. "Water Pump": both connections are at the gearbox end of the head, one on the thermostat's housing and one screwed into the head.
 * DERIVED: which goes where. The thermostat is on the way back to the pump, so the water returns there; the hot supply comes from the head.
 * EST: the routes between those ends, the outside diameter, and where exactly the two connections stand.
 */
import * as THREE from 'three'
import { done, type V3 } from './shapes'
import { box, cyl, lathe, tube } from '../../geo/mech'
import { ring, STUBS } from './matrix'
type G = THREE.BufferGeometry
/** Outside radius of a hose on a 17 mm pipe */
export const HOSE = 0.0125
/** On the engine: the thermostat housing's connection and the one in the head, root and tip */
export const ENGINE = { back: { from: [1.4275, 0.61, -0.0718] as V3, at: [1.403, 0.596, -0.0985] as V3 }, supply: { from: [1.3, 0.631, -0.036] as V3, at: [1.262, 0.631, -0.036] as V3 } }
const lerp = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const from = (a: V3, b: V3, d: number): V3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return lerp(a, b, d / l) }
const O = STUBS.outlet, I = STUBS.inlet, GRIP = 0.025
/** Centre lines, bulkhead end first. Each starts straight on its pipe. */
export const OUTLET: V3[] = [from(O.at, O.from, GRIP), from(O.at, O.from, GRIP / 2), O.at, [1.166, 0.7075, 0.095], [1.185, 0.709, 0.087], [1.196, 0.716, 0.064], [1.199, 0.722, 0.03], [1.202, 0.722, -0.03], [1.212, 0.718, -0.07], [1.235, 0.706, -0.1], [1.27, 0.675, -0.118], [1.312, 0.632, -0.125], [1.345, 0.603, -0.126], [1.375, 0.592, -0.12], ENGINE.back.at, lerp(ENGINE.back.at, ENGINE.back.from, 0.25), lerp(ENGINE.back.at, ENGINE.back.from, 0.5)]
export const INLET: V3[] = [from(I.at, I.from, GRIP), from(I.at, I.from, GRIP / 2), I.at, [1.185, 0.604, -0.0315], [1.203, 0.612, -0.0295], [1.226, 0.624, -0.033], [1.246, 0.63, -0.036], ENGINE.supply.at, lerp(ENGINE.supply.at, ENGINE.supply.from, 0.35), lerp(ENGINE.supply.at, ENGINE.supply.from, 0.7)]
/** Spring clamp: a flat band whose ends cross and stand up as two tabs, `back` from the hose's end, tabs towards `up`. */
function clamp(end: V3, next: V3, back: number, up: V3): G[] {
  const w = 0.009, c = from(end, next, back), d = new THREE.Vector3(...next).sub(new THREE.Vector3(...end)).normalize(), u = new THREE.Vector3(...up).addScaledVector(d, -new THREE.Vector3(...up).dot(d)).normalize(), m = new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(d, u), d, u)
  const r = HOSE, g = [lathe([[r, -w / 2], [r + 0.0012, -w / 2], [r + 0.0012, w / 2], [r, w / 2], [r, -w / 2]], 'y', [0, 0, 0], 22), box(0.0012, w * 0.55, 0.011, [0.0042, 0, r + 0.0045]), box(0.0012, w * 0.55, 0.011, [-0.0042, 0, r + 0.0045]), box(0.0042, w * 0.55, 0.0012, [0.0058, 0, r + 0.0097]), box(0.0042, w * 0.55, 0.0012, [-0.0058, 0, r + 0.0097])]
  return g.map(q => q.applyMatrix4(m).translate(...c))
}
/** Rubber ring in the bulkhead's 32 mm hole: wide lip on the cabin side, groove for the panel, tapered neck round the pipe towards the engine. */
const grommet = (y: number, z: number, fall: number): G => { const g = lathe([[0.0088, 1.1045], [0.0185, 1.1045], [0.019, 1.108], [0.0186, 1.1115], [0.0155, 1.1118], [0.0155, 1.1222], [0.0159, 1.1235], [0.0142, 1.1275], [0.0112, 1.133], [0.0088, 1.134], [0.0088, 1.1045]], 'x', [0, y, z], 24), p = g.attributes.position // the bore and the neck lean with the pipe, the groove stands square in the panel
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), n = Math.hypot(p.getY(i) - y, p.getZ(i) - z); if (n < 0.01 || x > 1.1238) p.setY(i, p.getY(i) + fall * (x - 1.117)) } g.computeVertexNormals(); return g }
/** Height and place of a pipe where it passes the middle of the bulkhead */
const pass = (a: V3, b: V3): [number, number, number] => { const q = lerp(a, b, (1.117 - a[0]) / (b[0] - a[0])); return [q[1], q[2], (b[1] - a[1]) / (b[0] - a[0])] }
export function buildHoses() {
  const e = <T,>(p: T[]) => [p[p.length - 1], p[p.length - 2]] as const, [o0, o1] = e(OUTLET), [i0, i1] = e(INLET), up: V3 = [0, 1, 0], B = ENGINE.back, S = ENGINE.supply, x = (a: V3, b: V3, r: number) => tube([a, lerp(a, b, 0.5), b], r, 2, 18)
  const open = (a: V3, b: V3) => ring(a, b, 0.0004, 0.0008, HOSE, 0.0086) // cut end of the hose
  return {
    hoses: done([tube(OUTLET, HOSE, 56, 14), tube(INLET, HOSE, 28, 14), open(OUTLET[0], OUTLET[1]), open(INLET[0], INLET[1]), open(o0, o1), open(i0, i1)]),
    clamps: done([...clamp(OUTLET[0], OUTLET[1], 0.0125, up), ...clamp(o0, o1, 0.01, [-0.3, 1, 0.1]), ...clamp(INLET[0], INLET[1], 0.0125, up)]),
    clip: done(clamp(i0, i1, 0.012, up)),
    grommets: done([grommet(...pass(O.from, O.at)), grommet(...pass(I.from, I.at))]),
    // the connection cast on the thermostat's housing, and the one screwed into the head
    spigot: done([x(B.from, B.at, 0.0084), ring(B.at, B.from, 0.004, 0.0035, 0.0092), ring(B.from, B.at, 0.001, 0.006, 0.0108)]),
    union: done([x(S.from, S.at, 0.0084), ring(S.at, S.from, 0.004, 0.0035, 0.0092), cyl(0.0105, 0.007, 'x', [1.2935, S.at[1], S.at[2]], 0.0105, 6)]),
  }
}

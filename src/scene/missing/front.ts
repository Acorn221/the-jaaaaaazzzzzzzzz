/**
 * Washer bottle, horn and battery holder. Metres, car axes.
 * PHOTO A: 2007 US Fit with its bumper off (three pictures of the right front corner). The UK list has the same bottle (76840-SAA-E14) and horn bracket (38101-SAA-J00).
 * PHOTO B: right-hand-drive 1.3 i-DSI engine bay with the scuttle panel off, for the battery holder.
 * DRAWING: Honda workshop manual, washer reservoir page and horn index ("LHD type is shown, RHD type is similar").
 * Scale of the bottle: against the side rail beside it in PHOTO A, 123 mm deep on Honda's frame chart. Good to about 15 mm.
 */
import * as THREE from 'three'
import { BAY } from '../bay/layout'
import { rbox, back, bolt, disc, done, duct, grow, plan, rect, round, side, type V2, type V3 } from './shapes'
import { bar, cyl, lathe, tube } from '../../geo/mech'
type G = THREE.BufferGeometry
const put = (l: G[], x: number, y: number, z: number, ry = 0, rz = 0) => l.map(g => g.rotateZ(rz).rotateY(ry).translate(x, y, z))

const OFF = 0.0075, PUMPS = [1.664, 1.716], PUMP_Z = 0.596, PUMP_Y = 0.366
export function buildWasher() {
  // bottle: a tall rounded box, cut back low down on its outer face where the pumps stand
  const [cx, cy, cz] = BAY.washerCap, b: G[] = []
  const sec = (y: number, z0: number, z1: number, x0: number, x1: number, r: number): V3[] => round(rect(x0, z0, x1, z1), r, 6).map(([x, z]): V3 => [x, y, z])
  const X0 = 1.614, X1 = 1.762, IN = 0.4955, OUT = 0.602, rows: V3[][] = [
    sec(0.351, IN + 0.012, 0.562, X0 + 0.018, X1 - 0.022, 0.014), sec(0.354, IN + 0.004, 0.57, X0 + 0.009, X1 - 0.013, 0.018), sec(0.362, IN, 0.574, X0 + 0.004, X1 - 0.008, 0.02), sec(0.434, IN, 0.577, X0, X1, 0.02),
    sec(0.442, IN, 0.584, X0, X1, 0.021), sec(0.449, IN, 0.597, X0, X1, 0.024), sec(0.458, IN, OUT, X0, X1, 0.026), sec(0.532, IN, OUT, X0, X1 - 0.002, 0.026), sec(0.547, IN + 0.004, OUT - 0.006, X0 + 0.005, X1 - 0.008, 0.026), sec(0.553, IN + 0.014, OUT - 0.018, X0 + 0.016, X1 - 0.02, 0.022)]
  b.push(shell(rows), plan(round(rect(X0 - 0.0015, IN - 0.0015, X1 + 0.0015, OUT + 0.0015), 0.0275), 0.494, 0.498, 0.0006))
  // sockets for the pumps and the two bolting ears
  for (const x of PUMPS) b.push(cyl(0.017, 0.012, 'z', [x, PUMP_Y + 0.016, 0.576], 0.015, 26))
  b.push(back(round(rect(0.4955, 0.462, 0.522, 0.505), 0.006), X1 - 0.002, X1 + 0.012, 0.001), side(round(rect(X0 - 0.024, 0.452, X0 + 0.006, 0.49), 0.007), 0.4955, 0.5, 0.0008, [disc(X0 - 0.013, 0.471, 0.0045, 14)]))
  // neck: rises from the top, leans in over the rail and widens under the cap
  // its way past the lamp, the loom and the lamp panel was searched for; 4 mm of air at the tightest place
  const nk: V3[] = [[1.664, 0.545, 0.557], [1.664, 0.565, 0.555], [1.67, 0.606, 0.5365], [1.6865, 0.627, 0.489], [1.6845, 0.6415, 0.459], [1.657, 0.6726, 0.4414], [cx + 0.001, 0.712, cz + 0.003], [cx, cy - 0.006, cz]], nr = [0.021, 0.0165, 0.0165, 0.0165, 0.0165, 0.0172, 0.022, 0.0245]
  const neck = [duct(nk.map((p, i) => ({ p, u: [1, 0, 0] as V3, w: nr[i], h: nr[i], sq: 2 })), 5, 20)]
  for (const [i, r] of [[1, 0.0195], [5, 0.0198]]) neck.push(ring(nk[i], nk[i + 1], r, 0.005))
  // pumps: upright cylinders, plug on top, outlet spigot low down
  const pump: G[] = [], plugA: G[] = [], plugB: G[] = [], hose: G[] = []
  PUMPS.forEach((x, i) => {
    pump.push(lathe([[0, 0], [0.0105, 0], [0.012, 0.0015], [0.012, 0.03], [0.0126, 0.0305], [0.0126, 0.034], [0.012, 0.0345], [0.012, 0.054], [0.0105, 0.056], [0, 0.056]], 'y', [x, PUMP_Y - 0.01, PUMP_Z], 20), cyl(0.0075, 0.016, 'z', [x, PUMP_Y + 0.016, PUMP_Z - 0.0135], 0.0075, 18))
    pump.push(rbox(0.017, 0.012, 0.013, 0.002, [x, PUMP_Y + 0.05, PUMP_Z + 0.002]), bar([x - 0.006, PUMP_Y - 0.004, PUMP_Z + 0.002], [x - 0.026, PUMP_Y - 0.004, PUMP_Z + 0.004], 0.0031, 0.0028, 12))
    ;(i ? plugB : plugA).push(rbox(0.019, 0.019, 0.015, 0.002, [x, PUMP_Y + 0.063, PUMP_Z + 0.002]), rbox(0.009, 0.013, 0.004, 0.001, [x, PUMP_Y + 0.062, PUMP_Z + 0.0105]))
  })
  // hoses: both loop back along the bottom, then climb behind the bottle to the wing
  hose.push(tube([[PUMPS[1] - 0.022, 0.362, 0.6], [1.68, 0.361, 0.6115], [1.64, 0.366, 0.612], [1.611, 0.385, 0.6], [1.6045, 0.42, 0.575], [1.6042, 0.47, 0.55], [1.6035, 0.53, 0.522], [1.602, 0.577, 0.5085]], 0.0042, 34, 8))
  hose.push(tube([[PUMPS[0] - 0.022, 0.362, 0.6], [1.625, 0.361, 0.598], [1.604, 0.376, 0.588], [1.594, 0.42, 0.557], [1.59, 0.47, 0.5305], [1.589, 0.53, 0.509], [1.589, 0.572, 0.4995]], 0.0042, 30, 8))
  const lead: G[] = []
  PUMPS.forEach((x, i) => lead.push(tube([[x, PUMP_Y + 0.072, PUMP_Z + 0.002], [x - 0.002, 0.452, 0.6055], [x - 0.012 - i * 0.03, 0.478, 0.61], [1.64, 0.515, 0.609], [1.628, 0.553, 0.592], [1.62, 0.585, 0.562], [1.612 - i * 0.006, 0.592, 0.53], [1.609 - i * 0.006, 0.584, 0.5055]], 0.0027, 20, 6)))
  const bolts = done([...bolt([X0 - 0.013, 0.471, 0.5], [0, 0, 1], 0.005, 0.005), ...bolt([X1 + 0.012, 0.484, 0.509], [1, 0, 0], 0.005, 0.005)])
  // the whole bottle stands clear of the end of the bumper beam; a distance piece takes up the step to the rail
  b.push(cyl(0.009, OFF + 0.0095, 'z', [X0 - 0.013, 0.471, 0.4905 - OFF / 2], 0.009, 20))
  const out = (g: G) => g.translate(0, 0, OFF)
  return { bottle: out(done(b)), neck: done(neck), pump: out(done(pump)), plugA: out(done(plugA)), plugB: out(done(plugB)), hose: out(done([...hose, ...lead])), bolts: out(bolts) }
}
/** Closed skin through rings with the same number of points, from the bottom ring to the top one. */
function shell(rows: V3[][]): G {
  const n = rows[0].length, pos = rows.flat(2), ix: number[] = [], mid = (r: V3[]) => r.reduce((a, p): V3 => [a[0] + p[0] / n, a[1] + p[1] / n, a[2] + p[2] / n], [0, 0, 0] as V3)
  for (let i = 1; i < rows.length; i++) for (let j = 0; j < n; j++) { const a = (i - 1) * n + j, b = (i - 1) * n + ((j + 1) % n); ix.push(a, a + n, b, b, a + n, b + n) }
  const lo = pos.length / 3; pos.push(...mid(rows[0]), ...mid(rows[rows.length - 1])); const last = (rows.length - 1) * n
  for (let j = 0; j < n; j++) ix.push(lo, j, (j + 1) % n, lo + 1, last + ((j + 1) % n), last + j)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
function ring(at: V3, to: V3, r: number, h: number): G {
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(to[0] - at[0], to[1] - at[1], to[2] - at[2]).normalize())
  return new THREE.CylinderGeometry(r, r, h, 28).applyQuaternion(q).translate(...at)
}

/** Shell horn: round black body facing out, its sound channel curling round to a square mouth that points down. PHOTO A; 85 mm across, scaled from the impact sensor beside it. */
export function buildHorn() {
  const g: G[] = [], m: G[] = [], at: V3 = [1.632, 0.316, 0.468]
  // body and curled channel drawn facing +z
  g.push(lathe([[0, -0.018], [0.03, -0.018], [0.037, -0.012], [0.04, -0.004], [0.04, 0.008], [0.0375, 0.0125], [0.0345, 0.0135], [0.033, 0.0125], [0.029, 0.0125], [0.027, 0.0145], [0, 0.0155]], 'z', [0, 0, 0], 40))
  const st = Array.from({ length: 9 }, (_, i) => { const t = 0.3 + i * 0.36, R = 0.029 + i * 0.0006; return { p: [R * Math.cos(t), R * Math.sin(t), 0.012] as V3, u: [0, 0, 1] as V3, w: 0.007 + i * 0.0007, h: 0.007 + i * 0.0006, sq: 2.6 } })
  g.push(duct([...st, { p: [-0.0305, -0.026, 0.0115], u: [0, 0, 1], w: 0.0145, h: 0.0135, sq: 4 }, { p: [-0.0295, -0.045, 0.011], u: [0, 0, 1], w: 0.017, h: 0.016, sq: 7 }], 3, 18, [true, false]))
  g.push(plan(round(rect(-0.0475, -0.029, -0.0115, 0.007), 0.003), -0.0475, -0.044, 0.0008, [round(rect(-0.044, -0.0255, -0.015, 0.0035), 0.002)]))
  g.push(rbox(0.016, 0.017, 0.013, 0.002, [0.045, 0.008, -0.002]), cyl(0.009, 0.006, 'z', [0, 0, -0.021], 0.009, 24))
  m.push(...bolt([0, 0, -0.027], [0, 0, -1], 0.006, 0.005)); put([...g, ...m], ...at, 0.1)
  // spring-steel strap up to the underside of the side rail
  const top = BAY.rail.y0 - 0.0006, strap = side(round([[1.624, 0.302], [1.64, 0.302], [1.643, 0.34], [1.643, top], [1.619, top], [1.619, 0.34]], 0.004), 0.4425, 0.4447, 0.0004)
  m.push(strap, plan(round(rect(1.619, 0.4425, 1.643, 0.472), 0.004), top - 0.0025, top, 0.0004), ...bolt([1.631, top - 0.0025, 0.459], [0, -1, 0], 0.005, 0.005))
  const lead = done([tube([[1.684, 0.324, 0.461], [1.697, 0.33, 0.462], [1.703, 0.352, 0.468], [1.7, 0.38, 0.4925]], 0.0027, 24, 8), rbox(0.013, 0.014, 0.012, 0.002, [1.682, 0.3245, 0.4615])])
  return { body: done(g), bracket: done(m), lead }
}

/** Pressed clamp across the battery with its two hooked bolts, and the box the battery stands in. PHOTO B; thicknesses EST. */
export function buildBattery() {
  const [x, y, z] = BAY.battery, [w, h, d] = BAY.batterySize, top = y + h / 2, bot = y - h / 2, x0 = x - w / 2, x1 = x + w / 2, k: G[] = [], n: G[] = [], b: G[] = []
  const T = top + 0.0095
  // plate: narrow in the middle with a long slot, wider at the front where it steps down; edges turned up
  const half = (u: number) => u < 0.55 ? 0.0165 + 0.004 * Math.max(0, 0.2 - u) * 5 : 0.0165 + 0.0065 * Math.min(1, (u - 0.55) / 0.2), xs = Array.from({ length: 25 }, (_, i) => x0 - 0.016 + ((w + 0.012) * i) / 24)
  const edge = (s: number): V2[] => xs.map((q, i) => [q, z + s * half(i / 24)])
  k.push(plan([...edge(-1), ...edge(1).reverse()], T, T + 0.0018, 0, [round(rect(x - 0.032, z - 0.0085, x + 0.022, z + 0.0085), 0.0083)]))
  for (const s of [-1, 1]) k.push(tube(xs.map((q, i): V3 => [q, T + 0.0025, z + s * half(i / 24)]), 0.0019, 24, 6))
  k.push(side([[x1 - 0.005, T], [x1 + 0.003, T], [x1 + 0.0035, top - 0.0075], [x1 + 0.0165, top - 0.0075], [x1 + 0.0165, top - 0.0125], [x1 + 0.0182, top - 0.0125], [x1 + 0.0182, top - 0.0057], [x1 + 0.0053, top - 0.0057], [x1 + 0.0048, T + 0.0018], [x1 - 0.005, T + 0.0018]], z - 0.022, z + 0.022, 0))
  // bolts hooked into the box at both ends
  const f = x1 + 0.0105, r = x0 - 0.0095
  n.push(cyl(0.003, top - 0.0 - (bot + 0.012), 'y', [f, (top + bot + 0.012) / 2, z], 0.003, 12), cyl(0.003, T + 0.007 - (bot + 0.012), 'y', [r, (T + 0.007 + bot + 0.012) / 2, z], 0.003, 12))
  n.push(...bolt([f, top - 0.0055, z], [0, 1, 0], 0.0055, 0.005), ...bolt([r, T + 0.0018, z], [0, 1, 0], 0.0055, 0.005))
  // box: base, and walls about two fifths of the way up; the rear outer corner is left open for the strut tower
  const y1 = 0.744, zi = z + d / 2, zo = z - d / 2, t = 0.003
  b.push(rbox(w - 0.002, 0.007, d + 0.014, 0.003, [x + 0.005, bot - 0.0036, z + 0.008]), rbox(0.07, 0.007, 0.02, 0.003, [x1 - 0.031, bot - 0.0036, zo - 0.005]))
  const front = round([[zo - 0.004, bot - 0.004], [zi + 0.004, bot - 0.004], [zi + 0.005, y1], [zo - 0.005, y1]], 0.004); b.push(back(front, x1 + 0.0012, x1 + 0.0012 + t, 0.0006))
  b.push(side(round(rect(x0 - 0.002, bot - 0.004, x1 + 0.003, y1), 0.004), zi + 0.0015, zi + 0.0015 + t, 0.0006), side(round([[x1 - 0.066, bot - 0.004], [x1 + 0.003, bot - 0.004], [x1 + 0.003, y1], [x1 - 0.05, y1]], 0.004), zo - 0.0015 - t, zo - 0.0015, 0.0006))
  b.push(rbox(0.0055, 0.004, d + 0.012, 0.0015, [x1 + 0.0032, y1, z]), rbox(w + 0.004, 0.004, 0.0055, 0.0015, [x, y1, zi + 0.003]))
  for (const s of [-1, 1]) b.push(rbox(0.0035, y1 - bot - 0.008, 0.004, 0.001, [x1 + 0.0055, (y1 + bot) / 2, z + s * 0.045]))
  b.push(rbox(0.011, 0.016, 0.02, 0.002, [x1 + 0.0085, bot + 0.006, z]))
  return { clamp: done(k), bolts: done(n), box: done(b) }
}
void grow

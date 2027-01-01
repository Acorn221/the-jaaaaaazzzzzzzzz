import * as THREE from 'three'
import { bevelled, cyl, latheZ, merge, rbox, type V3 } from '../chassis/geo'

/**
 * ABS unit with its bracket and plug, and the ends of the six brake pipes at it. Metres, car axes.
 * MANUAL  Honda workshop manual for this body (2002 on): lock pulled up frees the 25-pin plug, six pipes, two 6 mm nuts; the unit also balances front against rear (EBD), so there is no separate valve.
 * PHOTO A erepar.fr, unit of a Jazz 2002-2008 seen from the motor (Nisshinbo): outline, recess round the motor, its two ears, both studs, both inlets, plug's mouth in front.
 * PHOTO B redriven r54, right-hand-drive i-DSI, and the bay of a right-hand-drive GD3: outlets and plugged bores on top, pipes, how the unit stands.
 * PHOTO C kolesa m_12, left-hand-drive i-DSI, the sharpest: bores, short nuts with a round foot, how tightly the pipes turn over, the plug's ribbed cover ahead of the block, pipes behind the unit lying flat side by side.
 * Size DERIVED from the M6 studs in A, about 10 %. Place SOLVED twice, from B and (by the air conditioning agent) from C with a second view; they differ by 1.5 cm and this lies between, so about 2 cm (research/handover/shot-abs.md).
 * EST: depth of the control unit, the bracket, the plug's cover, which outlet serves which wheel, and the pipes' way back.
 */
export const UNIT = { x: 1.5385, top: 0.705, z: 0.4475, turn: 0.194 }
const L = 0.077, D = 0.044, H = 0.097, PI = Math.PI, PAD = 0.008
type G = THREE.BufferGeometry
const COS = Math.cos(UNIT.turn), SIN = Math.sin(UNIT.turn)
/** From the unit's own axes to the car's: `a` forwards along it, `y` up from the top face, `o` outwards to the wing */
export const inCar = (a: number, y: number, o: number): V3 => [UNIT.x + a * COS + o * SIN, UNIT.top + y, UNIT.z - a * SIN + o * COS]
const stand = (g: G) => g.rotateY(UNIT.turn).translate(UNIT.x, UNIT.top, UNIT.z)
/** Pipe ends on top [a, o], back to front, and bores closed with a pressed plug. PHOTO B and C */
export const OUTLETS = [[-0.0325, 0.0165], [-0.0165, 0], [0.0115, 0], [0.0285, 0.0165]] as const
const BORES = [[-0.0325, -0.0035], [0.0285, -0.002], [-0.0165, 0.0142], [0.0115, 0.0142]]
/** Pipes from the master cylinder, high on the motor's side [a, y]. PHOTO A and B */
export const INLETS = [[-0.0316, -0.01], [0.03, -0.01]] as const
const MOTOR = { a: -0.003, y: -0.046, r: 0.029, out: 0.052 }, STUDS = [-0.029, 0.03], STUD_Y = -0.087
/** Middle of the plug's back, where the harness leaves, and its direction */
export const PLUG_EXIT = { at: inCar(0.0497, -0.0455, -0.0305), dir: inCar(0, 0, -1).map((v, i) => v - inCar(0, 0, 0)[i]) as V3 }

const hexNut = () => merge([cyl(0.0053, 0.0022, 20).translate(0, 0.0011, 0), cyl(0.00577, 0.0068, 6).translate(0, 0.0055, 0), cyl(0.0047, 0.0045, 20, 0.0036).translate(0, 0.0111, 0)])
/** Flare nut screwed in at `p`, pipe leaving along `d` (10 mm hexagon: usual for this pipe, EST) */
export const flareNut = (p: V3, d: V3) => hexNut().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d).normalize())).translate(...p)

/** Raised strip across the motor's side, hollowed out round the motor (PHOTO A) */
function pad(y0: number, y1: number) {
  const R = 0.041, near = Math.abs(y0 - MOTOR.y) < Math.abs(y1 - MOTOR.y) ? y0 : y1, far = near === y0 ? y1 : y0, half = Math.sqrt(R * R - (near - MOTOR.y) ** 2), s = Math.sign(near - MOTOR.y), a0 = Math.atan2(Math.abs(near - MOTOR.y), half), n = 18
  const arc = Array.from({ length: n + 1 }, (_, i): [number, number] => { const a = a0 + ((PI - 2 * a0) * i) / n; return [MOTOR.a + R * Math.cos(a), MOTOR.y + s * R * Math.sin(a)] })
  const p: [number, number][] = [[-L / 2 + 0.0006, far], [L / 2 - 0.0006, far], [L / 2 - 0.0006, near], ...arc, [-L / 2 + 0.0006, near]]
  return new THREE.ExtrudeGeometry(new THREE.Shape((s > 0 ? [...p].reverse() : p).map(q => new THREE.Vector2(...q))), { depth: PAD, bevelEnabled: false }).translate(0, 0, -D / 2)
}

export function buildAbs() {
  const front = -D / 2, back = D / 2, face = front + PAD
  const block = stand(merge([rbox(L, H, D - PAD, 0.0009, 1).translate(0, -H / 2, PAD / 2), pad(-0.0004, -0.0205), pad(-0.0755, -H + 0.0004)]))
  const steel: G[] = [], brass: G[] = [], dark: G[] = [], rubber: G[] = []
  // pressed plugs in the bores: a grey disc in a bright rim, with a small dark middle. PHOTO B and C
  for (const [a, o] of BORES) { steel.push(new THREE.TorusGeometry(0.0046, 0.0005, 6, 24).rotateX(PI / 2).translate(a, 0.0001, o), new THREE.TorusGeometry(0.0031, 0.0004, 6, 20).rotateX(PI / 2).translate(a, 0.0001, o)); dark.push(cyl(0.0022, 0.0003, 18).translate(a, 0.0001, o)) }
  // motor: drawn steel can with two raised bows, a bearing cup in the middle and two ears with screws
  const at = (g: G) => g.translate(MOTOR.a, MOTOR.y, 0), r = MOTOR.r, z1 = face - MOTOR.out, bow = (a: number) => { const g = new THREE.TorusGeometry(r - 0.0042, 0.0011, 6, 26, 1.25).rotateZ(a - 0.625); return g.translate(0, 0, z1 + 0.0003) }
  const motor = stand(merge([at(latheZ([[0.0001, z1 - 0.0035], [0.0075, z1 - 0.0035], [0.0088, z1 - 0.0026], [0.0092, z1 + 0.0002], [0.0112, z1 + 0.0012], [0.0125, z1], [r - 0.0035, z1], [r - 0.001, z1 + 0.0011], [r, z1 + 0.0036], [r, face - 0.004], [r + 0.0022, face - 0.0035], [r + 0.0022, face]], 64)), at(bow(0)), at(bow(PI)),
    ...[-1, 1].map(s => at(merge([cyl(0.0052, 0.003, 22).rotateX(PI / 2), rbox(0.0104, 0.008, 0.003, 0.0004, 1).translate(0, -s * 0.004, 0)]).translate(s * 0.002, s * 0.0338, face - 0.0016)))]))
  for (const s of [-1, 1]) dark.push(at(merge([cyl(0.0032, 0.0025, 18).rotateX(PI / 2)]).translate(s * 0.002, s * 0.0338, face - 0.0042)))
  // studs with rubber mounts, the bracket's plate between them and the nuts
  for (const a of STUDS) {
    rubber.push(latheZ([[0.0035, front - 0.0105], [0.0078, front - 0.0105], [0.0086, front - 0.0092], [0.0086, front - 0.0068], [0.007, front - 0.0062], [0.007, front - 0.0042], [0.0086, front - 0.0036], [0.0086, front - 0.0008], [0.0078, front], [0.0035, front]].reverse() as [number, number][], 28).translate(a, STUD_Y, 0))
    steel.push(cyl(0.003, 0.021, 14).rotateX(PI / 2).translate(a, STUD_Y, front - 0.0105), cyl(0.0078, 0.0013, 24).rotateX(PI / 2).translate(a, STUD_Y, front - 0.0112), cyl(0.00577, 0.005, 6).rotateX(PI / 2).translate(a, STUD_Y, front - 0.0143))
  }
  // control unit: tray against the block, lid with its seam and screws, and the plug's mouth reaching forward past the block
  const T = 0.03, x0 = -L / 2 + 0.002, x1 = L / 2 + 0.021, w = x1 - x0, xm = (x0 + x1) / 2, m0 = -0.072, m1 = -0.019, mz = 0.006
  const box = merge([
    rbox(w, 0.088, T - 0.007, 0.002).translate(xm, -0.0495, back + (T - 0.007) / 2 + 0.0002), rbox(w + 0.003, 0.091, 0.0025, 0.0008, 1).translate(xm, -0.0495, back + T - 0.0065), rbox(w - 0.002, 0.087, 0.006, 0.002).translate(xm, -0.0495, back + T - 0.003),
    ...[-0.022, 0, 0.022].map(d => rbox(0.052, 0.003, 0.0016, 0.0005, 1).translate(xm - 0.006, -0.0495 + d, back + T)),
    // four walls round the pins, joined to the tray
    ...[m0 + 0.0011, m1 - 0.0011].map(y => rbox(0.0195, 0.0022, back - mz, 0.0006, 1).translate(L / 2 + 0.0112, y, (back + mz) / 2)), ...[L / 2 + 0.0025, L / 2 + 0.0199].map(x => rbox(0.0022, m1 - m0, back - mz, 0.0006, 1).translate(x, (m0 + m1) / 2, (back + mz) / 2)),
  ])
  for (const [x, y] of [[x0 + 0.005, -0.0095], [x0 + 0.005, -0.0895], [x1 - 0.005, -0.0095], [x1 - 0.005, -0.0895]]) steel.push(cyl(0.0027, 0.0016, 18).rotateX(PI / 2).translate(x, y, back + T + 0.0006))
  // plug: body in the mouth, cover behind it, and the lock that is pulled up to free it (MANUAL); shapes EST
  const cx = L / 2 + 0.0112, cy = (m0 + m1) / 2, plug = merge([rbox(0.0146, 0.047, 0.026, 0.0012, 2).translate(cx, cy, mz + 0.008), rbox(0.0195, 0.0535, 0.005, 0.0014, 2).translate(cx, cy, mz - 0.0035), rbox(0.0165, 0.049, 0.02, 0.0045, 3).translate(cx, cy, mz - 0.0155),
    ...[-1, 1].flatMap(s => [-0.006, -0.002, 0.002, 0.006].map(d => rbox(0.0012, 0.038, 0.0016, 0.0004, 1).translate(cx + s * 0.0084, cy, mz - 0.0155 + d)))])
  const lock = merge([...[-1, 1].map(s => bevelled([[-0.0035, -0.012], [0.0035, -0.012], [0.0042, 0.029], [-0.0042, 0.029]], 0.0018, 0.0005).rotateY(PI / 2).translate(cx + s * 0.0104 - 0.0009, cy, mz - 0.0135)), rbox(0.0226, 0.003, 0.0105, 0.001, 2).translate(cx, cy + 0.0288, mz - 0.0135), ...[-0.003, 0, 0.003].map(d => rbox(0.013, 0.001, 0.001, 0.0003, 1).translate(cx, cy + 0.0305, mz - 0.0135 + d))])
  const tail = cyl(0.0066, 0.012, 20).rotateX(PI / 2).translate(cx, cy, mz - 0.0305)
  // bracket: plate behind the nuts, folded under the block, with a foot on the inner wing's shelf
  const zp = front - 0.0052, under = -H - 0.006, foot = 0.5405 - UNIT.top, bracket = merge([
    rbox(0.084, 0.03, 0.002, 0.0008, 1).translate(0, STUD_Y - 0.0025, zp), rbox(0.084, 0.002, 0.05, 0.0008, 1).translate(0, under, zp + 0.024), rbox(0.002, 0.014, 0.034, 0.0007, 1).translate(-0.041, under + 0.006, zp + 0.02), rbox(0.002, 0.014, 0.034, 0.0007, 1).translate(0.041, under + 0.006, zp + 0.02),
    rbox(0.05, under - foot, 0.002, 0.0008, 1).translate(0.024, (under + foot) / 2, 0.02), rbox(0.066, 0.002, 0.026, 0.0008, 1).translate(0.024, foot, 0.032),
  ])
  for (const a of [0.0, 0.048]) steel.push(cyl(0.0075, 0.0012, 22).translate(a, foot + 0.0016, 0.034), cyl(0.0056, 0.0045, 6).translate(a, foot + 0.0042, 0.034))
  // sticker with print that no photo shows clearly: bars only
  const label = rbox(0.03, 0.0003, 0.017, 0.0001, 1).translate(-0.014, -0.0052, back + 0.0115)
  for (let i = 0; i < 11; i++) dark.push(new THREE.BoxGeometry(i % 3 ? 0.0006 : 0.0012, 0.0002, 0.006).translate(-0.026 + i * 0.0022, -0.0049, back + 0.014))
  for (const [a, y] of INLETS) brass.push(flareNut([a, y, front], [0, 0, -1]))
  for (const [a, o] of OUTLETS) brass.push(flareNut([a, 0, o], [0, 1, 0]))
  // PHOTO B: two red strokes of paint beside each outlet
  const marks = merge(OUTLETS.flatMap(([a, o]) => [-1, 1].map(k => rbox(0.0042, 0.0003, 0.0009, 0.0001, 1).rotateY(0.25).translate(a + 0.0005 + k * 0.0004, 0.0003, o - 0.0095 + k * 0.0009))))
  return { block, motor, control: stand(box), plug: stand(merge([plug, tail])), lock: stand(lock), bracket: stand(bracket), rubber: stand(merge(rubber)), steel: stand(merge(steel)), nuts: stand(merge(brass)), dark: stand(merge(dark)), label: stand(label), marks: stand(marks), clips: clips() }
}

/** Straight pipe with rounded corners, as points about 5 mm apart */
export function bent(p: V3[], r = 0.011): V3[] {
  const v = p.map(q => new THREE.Vector3(...q)), path = new THREE.CurvePath<THREE.Vector3>(); let from = v[0]
  for (let i = 1; i < v.length - 1; i++) {
    const a = v[i - 1].clone().sub(v[i]), b = v[i + 1].clone().sub(v[i]), k = Math.min(r, a.length() * 0.48, b.length() * 0.48), s = v[i].clone().addScaledVector(a.normalize(), k), e = v[i].clone().addScaledVector(b.normalize(), k)
    path.add(new THREE.LineCurve3(from, s)); path.add(new THREE.QuadraticBezierCurve3(s, v[i], e)); from = e
  }
  path.add(new THREE.LineCurve3(from, v[v.length - 1]))
  return path.getSpacedPoints(Math.max(4, Math.round(path.getLength() / 0.005))).map(q => q.toArray() as V3)
}
/** Comb clip outboard of the unit, five slots one above the other (PHOTO B); the third is empty there */
const COMB = { x: 1.478, z: 0.4975, y: [0.754, 0.744, 0.733, 0.722, 0.711] }
/** Rear end of a wheel's pipe here: the four stand on edge, the highest one furthest back, so that each can turn down in front of the next (chassis/Pipes.tsx takes over there). EST */
const EDGE_Z = 0.428, ROW = 0.739, lane = (i: number) => 0.4845 - i * 0.0095
/** Flat row between engine mount and fuse box (PHOTO C, MANUAL), then on edge at the tower */
const edge = (i: number, x: number): V3[] => { const y = 0.7505 - i * 0.01, o = [0.0215, 0.0115, -0.0105, -0.0215][i] * 0.7071; return [[1.443, 0.7365 + o, 0.4825 + o], [1.415, ROW, lane(i)], [1.37, ROW, lane(i)], [1.333, 0.737 + 0.0067 * (1.5 - i), 0.4505 + 0.0067 * (1.5 - i)], [1.296, y, EDGE_Z], [x, y, 0.426], [x, 0.71, 0.4255]] }
/** First part of a wheel's pipe, from its nut to the edge of the strut tower. Bends read off PHOTO B with its fitted camera, about 5 mm where they show; the front outlet's pipe is hidden under the hose for half its way (EST) */
export function fromUnit(to: 'FL' | 'RR' | 'RL' | 'FR'): V3[] {
  const [a, b, c, d] = OUTLETS.map(([p, o]) => inCar(p, 0.008, o)), comb = (i: number): V3[] => [[COMB.x + 0.008, COMB.y[i], COMB.z], [COMB.x - 0.01, COMB.y[i], COMB.z - 0.0005]]
  if (to === 'FL') return bent([d, [d[0], 0.738, d[2]], [1.565, 0.745, 0.446], [1.552, 0.748, 0.431], [1.53, 0.75, 0.4305], [1.506, 0.7535, 0.4585], [1.496, 0.7545, 0.482], ...comb(0), ...edge(0, 1.229)], 0.012)
  if (to === 'RR') return bent([a, [a[0], 0.73, a[2]], [1.504, 0.74, 0.4755], [1.494, 0.745, 0.485], ...comb(1), ...edge(1, 1.24)], 0.012)
  if (to === 'RL') return bent([b, [b[0], 0.733, b[2]], [1.518, 0.7405, 0.455], [1.509, 0.7385, 0.462], [1.502, 0.7285, 0.479], [1.495, 0.723, 0.491], ...comb(3), ...edge(2, 1.251)], 0.012)
  return bent([c, [c[0], 0.7345, c[2]], [1.5425, 0.7415, 0.4495], [1.528, 0.7365, 0.457], [1.514, 0.7245, 0.481], [1.5, 0.7155, 0.4925], ...comb(4), ...edge(3, 1.262)], 0.012)
}
/** Ports on the master cylinder's side, x; EST */
export const MASTER_PORTS = { x: [1.284, 1.262], y: 0.695, z: 0.354 }
/** The two pipes from the master cylinder to the unit, front inlet first */
export function toUnit(): V3[][] {
  const [back, front] = INLETS.map(([a, y]) => [inCar(a, y, -D / 2 - 0.01), inCar(a, y, -D / 2 - 0.036), inCar(a, y, -D / 2 - 0.024)]), { x, y, z } = MASTER_PORTS
  return [
    bent([front[0], front[1], [1.553, 0.704, 0.385], [1.537, 0.711, 0.3845], [1.524, 0.717, 0.398], [1.49, 0.721, 0.402], [1.45, 0.722, 0.4], [1.36, 0.718, 0.4], [x[0], 0.7, 0.394], [x[0], y, 0.38], [x[0], y, z + 0.008]]),
    bent([back[0], back[2], [1.473, 0.716, 0.414], [1.44, 0.722, 0.414], [1.36, 0.718, 0.414], [x[1], 0.703, 0.408], [x[1], y, 0.385], [x[1], y, z + 0.008]]),
  ]
}
/** Pale comb with two rows of open slots (PHOTO B), and a block round the four pipes further back (the American drawing has such blocks; place EST) */
function clips() {
  const y0 = COMB.y[0], y4 = COMB.y[4], mid = (y0 + y4) / 2, H = y0 - y4 + 0.014, webs = [y0 + 0.0055, ...COMB.y.slice(1).map((y, i) => (y + COMB.y[i]) / 2), y4 - 0.0055]
  const comb = merge([rbox(0.0035, H, 0.016, 0.0008, 1).translate(COMB.x + 0.001, mid, COMB.z + 0.0125), rbox(0.013, H, 0.0025, 0.0008, 1).translate(COMB.x, mid, COMB.z + 0.0046),
    ...webs.flatMap(y => [rbox(0.012, 0.0022, 0.01, 0.0007, 2).translate(COMB.x, y, COMB.z - 0.0002), rbox(0.012, 0.0022, 0.01, 0.0007, 2).translate(COMB.x, y, COMB.z + 0.0215)])])
  const block = merge([rbox(0.01, 0.044, 0.003, 0.0008, 1).translate(1.283, 0.7355, 0.4324), ...Array.from({ length: 5 }, (_, i) => rbox(0.01, 0.0028, 0.0105, 0.0008, 1).translate(1.283, 0.7555 - i * 0.01, 0.4277))])
  return merge([comb, block])
}

/**
 * Engine harness for the RHD car. Powertrain axes, upright, millimetres from ENGINE_AT.
 * PARTLY UNPROVEN FOR THIS CAR: Honda's drawings used here are for cars "without ETCS" (cable throttle). Those were sold with either gearbox; this
 * 2008 1.4 SE manual has the electronic throttle and harness 32110-PWE-E03 by Honda's parts list, and no drawing of that harness was found
 * (research/docs-ecu.md). The marking alone does not make the rest of those pages wrong for this car; it means they do not prove it. So:
 *  Route: from "Engine Wire Harness Locations (RHD without ETCS)": a junction above the gearbox, one run behind the rear coils, one along the front
 *   coils and injectors, one low across the front of the block. Not shown for this harness; bend points EST.
 *  Colours and connector numbers of coils, injectors, EGR, crank, cam and coolant sensors, purge valve and both oxygen sensors: the fuel injection diagram
 *   of the car without ETCS, likely the same here. Way counts of coils, EGR, crank, knock and pressure sensors and the front oxygen sensor are confirmed by part listings.
 *  Compressor clutch: A/C diagram "without ETCS", likely the same here.
 *  Alternator, starter, oil switch, speed sensor and reversing switch: pages for all cars, or for the five-speed manual.
 *  Throttle body, pedal sensor: one owner's copy of the Bosch diagram, for a few wires only. NEUTRAL grey = no colour published.
 * Runs on the building thread (perf/builders.ts), so nothing here may need the page.
 */
import * as THREE from 'three'
import type { PartId } from '../../data/parts'
import { ENGINE_AT } from '../../data/layout'
import { cyl, type V3 } from '../../geo/mech'
import { CX, CZ, DK, VZ, up } from '../engine/dims'
import { PEDAL_SENSOR, SOCKET } from '../engine/bolton/sockets'
import { REV_SWITCH, SWITCH_AXIS } from '../gearbox/face'
import { floorTop } from '../chassis/geo'
import { SENSORS } from '../chassis/sensors'
import { GROMMET } from './anchors'
import { band, conduit, note, pack, plug, ring, slab, socket, stand, taped, tint, ways, wire } from './kit'

type G = THREE.BufferGeometry
const car = (x: number, y: number, z: number): V3 => [(x - ENGINE_AT[0]) * 1000, (y - ENGINE_AT[1]) * 1000, (z - ENGINE_AT[2]) * 1000]
interface Lead {
  /** Honda connector number */ id: string
  /** component it plugs into, and that component's own explode offset */ on: PartId; ex: V3
  at: V3; dir: V3; lock: V3; wires: string[]; via: V3[]; front?: boolean; body?: string
  /** cream sleeve over the branch */ sleeve?: boolean; /** ribbed sleeve with pale clips */ ribbed?: boolean; /** the harness half is not drawn here */ socketOnly?: boolean
  /** sensor body drawn with the socket, where the component does not already have one */ extra?: () => [G[], G[], G[]?]
  /** the plug lies in the cabin, on the console's side of the floor; the third list of `extra` is the lead there */ cabin?: boolean
}
/** Hole for the rear oxygen sensor's lead in the roof of the tunnel, under the console so that nothing shows; [x, z] in car metres, height is floorTop there. 10 mm radius. EST */
export const O2_HOLE: [number, number] = [0.557, 0.068]
const DARK = '#26292d', LIGHT = '#8a8f94' // housing colours EST
const J: V3 = [-8, 372, -219] // main junction above the gearbox
const REAR: V3[] = [J, [-62, 398, -210], [-106, 410, -176], [-113, 412, -60], [-113, 412, 60], [-125, 412, 78]] // ends at the first coil: PHOTO, engine cover off, nothing goes round the chain end
const FRONT: V3[] = [J, [14, 365, -228], [42, 376, -220], [82, 381, -188], [98, 362, -150], [100, 360, 0], [98, 356, 118]]
const LOW: V3[] = [[135, 213, -266], [112, 192, -236], [138, 192, -200], [138, 186, -170], [126, 166, -122], [120, 148, -76], [118, 144, -20], [118, 144, 8]] // PHOTO shows the thick run from the loom carrier going down here; that it feeds this one is INFERRED

// the switch's hexagon stands on its seat on the casing (gearbox/face.ts); the socket starts 22.6 mm above it
const SWITCH_DIR: V3 = [SWITCH_AXIS[0], SWITCH_AXIS[1], 0], SWITCH = REV_SWITCH.map((v, i) => v * 1000 + SWITCH_DIR[i] * 22.6) as V3

const PS = car(...PEDAL_SENSOR.at)
const SIG = ['WHT', 'WHT/GRN', 'WHT/BLK', 'WHT/BLU'], INJ = ['BRN', 'RED', 'BLU', 'YEL'] // cylinders 1 to 4, MANUAL
const hexBody = (at: V3, dir: V3, r: number, len: number): [G[], G[]] => {
  const m = stand(at, dir, Math.abs(dir[1]) > 0.8 ? [1, 0, 0] : [0, 1, 0])
  return [[], [tint(cyl(r, len * 0.42, 'y', [0, -15 - len * 0.21, 0], r, 6), '#b9a66a').applyMatrix4(m), tint(cyl(r * 0.72, len * 0.7, 'y', [0, -15 - len * 0.65, 0], r * 0.72, 18), '#b9a66a').applyMatrix4(m)]]
}

/** Heated oxygen sensor standing at `at` (mm): hexagon, body and rubber boot. `end` is where its lead comes out. */
const oxygen = (at: V3, d: V3) => {
  const n = Math.hypot(...d), u = d.map(v => v / n) as V3, m = stand(at, u, [0, 1, 0])
  return { end: at.map((v, i) => v + u[i] * 62) as V3, boot: tint(cyl(6.5, 14, 'y', [0, 56, 0], 5, 16), '#2a2c30').applyMatrix4(m), metal: [tint(cyl(10.5, 10, 'y', [0, 4, 0], 10.5, 6), '#a9a49a').applyMatrix4(m), tint(cyl(7, 44, 'y', [0, 28, 0], 7, 18), '#b8b4aa').applyMatrix4(m)] }
}

const EGR_OUT = SOCKET.egr.at.map((v, i) => v + SOCKET.egr.dir[i] * 30) as V3
function leads(): Lead[] {
  const out: Lead[] = []
  CZ.forEach((z, i) => {
    for (const k of [1, -1] as const) { // k 1 = front (intake) coil, -1 = rear
      const { at, dir: d } = SOCKET[k > 0 ? 'coilFront' : 'coilRear'][i], Z = at[2]
      const e = at.map((v, n) => v + d[n] * 26) as V3 // where the wires leave the plug
      out.push({ id: k > 0 ? ['C130', 'C128', 'C126', 'C124'][i] : ['C135', 'C134', 'C133', 'C132'][i], on: 'coils', ex: [k * 0.3, 0.92, 0], at, dir: d, lock: [0, 1, 0], wires: ['BLK/YEL', SIG[i], 'BLK'], front: k > 0, body: DARK, sleeve: k > 0 && i === 0,
        // the first one hangs outside the engine cover's edge, then goes down and back under the first pipe [PHOTO]
        via: k > 0 && !i ? [[e[0] + 4, e[1] - 1, Z + 1], [e[0] + 9, e[1] - 6, Z + 4], [e[0] + 11, e[1] - 18, Z + 4], [e[0] + 10, e[1] - 28.5, Z - 1], [e[0] + 5, e[1] - 33.5, Z - 13], [e[0] - 1, e[1] - 31.5, Z - 27], [e[0] - 7, e[1] - 24, Z - 39], [101, 358, Z - 48]] : k > 0 ? [[e[0] + 5, e[1] - 1, Z - 2], [e[0] + 3, e[1] - 6, Z - 12], [101, 361, Z - 24]] : i ? [[e[0] - 5, e[1] + 6, Z], [-117, 402, Z + 8], [-113, 411, Z + 20]] : [[e[0] - 5, e[1] + 6, Z], [-142, 384, Z - 8], [-130, 405, Z - 28], [-125, 412, Z - 48]] })
    }
    out.push({ id: ['C129', 'C127', 'C125', 'C123'][i], on: 'injectors', ex: [0.24, 0.52, 0], ...SOCKET.injector[i], lock: [1, 0, 0], wires: ['YEL/BLK', INJ[i]], front: true, body: LIGHT, via: [[153, 326, z - VZ], [151, 339, z - VZ - 1], [138, 350, z - VZ - 3], [121, 356, z - VZ - 6], [102, 360, z - VZ - 10]] }) // up and over the rail to the front run, EST: the space below and in front is closed by the intake
  })
  out.push(
    // PHOTO, cover off and on: light grey plug; ribbed sleeve from it past the first front coil, two pale clips, down to the front run
    { id: 'C131', on: 'egr', ex: [0.18, 0.5, 0.2], ...SOCKET.egr, lock: [0, 1, 0], wires: ['YEL/GRN', 'WHT/BLK', 'GRN/BLK', 'PNK', 'BLK'], front: true, body: LIGHT, ribbed: true, via: [EGR_OUT, [23, 446, 196], [33, 454, 190], [56, 455, 181], [82, 440, 172], [97, 408, 163], [99, 370, 158], [96, 346, 148], [92, 344, 128], [96, 353, 110]] },
    { id: 'throttle body', on: 'throttle', ex: [0.42, 0.42, -0.14], ...SOCKET.throttle, wires: ['RED', 'GRN', 'BLU', 'YEL', 'NEUTRAL', 'NEUTRAL'], lock: [0, 1, 0], front: true, via: [[74, 393, -314], [58, 372, -300], [22, 362, -256], [0, 366, -228]] },
    // on the body behind the battery, not on the engine; it travels with the sensor drawn in Chassis.tsx
    { id: 'pedal sensor', on: 'throttle', ex: [0, 0.16, 0], at: PS, dir: [0, 1, 0], lock: [1, 0, 0], wires: ['GRN', 'RED', 'NEUTRAL', 'NEUTRAL', 'NEUTRAL', 'NEUTRAL'], body: LIGHT, via: [[PS[0], PS[1] + 36, PS[2] + 4], [-154, 446, -430], [-132, 442, -330], [-126, 438, -262], [-92, 420, -231]] },
    // purge valve: colours from the diagram of the car without ETCS
    { id: 'C119', on: 'throttle', ex: [0.42, 0.42, -0.14], ...SOCKET.purge, lock: [0, 1, 0], wires: ['BLK/YEL', 'RED/YEL'], front: true, via: [[78, 523, -234], [92, 522, -245], [102, 515, -254], [103, 506, -260]] },
    // pressure and air temperature in one 4-pin sensor (37830-PWE-G01, Bosch); its place on the plenum is inferred from a photo
    { id: 'C120', on: 'intake', ex: [0.42, 0.42, 0], at: [-54, 465, -152], dir: [0, 0, -1], lock: [0, 1, 0], wires: ['NEUTRAL', 'NEUTRAL', 'NEUTRAL', 'NEUTRAL'], via: [[-55, 466, -186], [-59, 490, -206], [-54, 514, -234], [-48, 523, -262]],
      extra: () => [[tint(slab(24, 34, -13, 13, 3).translate(0, 0, 0), DARK).applyMatrix4(stand([-54, 465, -120], [0, 1, 0], [0, 0, 1])), tint(cyl(5, 22, 'x', [-38, 463, -116], 5, 14), DARK)], []] },
    { id: 'C104', on: 'head', ex: [0, 0.56, 0], at: [8, DK + 60, -211], dir: [0, 0, -1], lock: [0, 1, 0], wires: ['GRN/BLK', 'RED/WHT'], via: [[6, DK + 62, -241], [-2, DK + 100, -238], [-4, 362, -222]], extra: () => hexBody([8, DK + 60, -211], [0, 0, -1], 9.5, 10) },
    { id: 'C105', on: 'head', ex: [0, 0.56, 0], at: [CX - 46, DK + 96, -206], dir: [0, 0, -1], lock: [0, 1, 0], wires: ['YEL/BLK', 'GRN', 'BRN/BLK'], via: [[CX - 46, DK + 98, -236], [-34, 340, -234], [-14, 370, -221]],
      extra: () => [[tint(slab(24, 20, -34, -13, 3), DARK).applyMatrix4(stand([CX - 46, DK + 96, -206], [0, 0, -1], [0, 1, 0]))], []] },
    { id: 'C136', on: 'chainCase', ex: [0, 0, 0.34], at: [119, 5, 160], dir: [0, 0, -1], lock: [1, 0, 0], wires: ['YEL/BLK', 'BLU', 'BRN/BLK'], front: true, via: [[122, 6, 129], [135, 14, 127], [139, 34, 126], [138, 54, 122], [123, 68, 92], [119, 110, 58], [121, 143, 6]], // place on the case and route EST
      extra: () => [[tint(slab(22, 16, -34, -13, 3), DARK).applyMatrix4(stand([119, 5, 160], [0, 0, -1], [1, 0, 0]))], []] },
    // two pins on this car's sensor (30530-PWE-G01); body shape EST
    { id: 'C121', on: 'block', ex: [0, 0.18, 0], at: [94, 112, -30], dir: [1, 0, 0], lock: [0, 0, 1], wires: ['NEUTRAL', 'NEUTRAL'], front: true, via: [[122, 116, -31], [124, 130, -33], [120, 148, -36]],
      extra: () => [[tint(cyl(12, 9, 'x', [80, 112, -30], 12, 20), DARK)], []] },
    { id: 'oil pressure switch', on: 'block', ex: [0, 0.18, 0], at: [98, 58, -22], dir: [1, 0, 0], lock: [0, 1, 0], wires: ['YEL/RED'], front: true, via: [[124, 62, -24], [130, 130, -44], [128, 138, -46], [120, 148, -48]], extra: () => hexBody([98, 58, -22], [1, 0, 0], 12, 18) },
    { id: 'C122', on: 'alternator', ex: [0.45, 0.12, 0.28], at: [162, 204, 80], dir: [0, 0, -1], lock: [0, 1, 0], wires: ['WHT/GRN', 'BLK/YEL', 'WHT/BLU', 'WHT/RED'], front: true, via: [[158, 206, 48], [142, 180, 30], [122, 147, 2]] },
    { id: 'starter solenoid', on: 'starter', ex: [0.3, 0.02, 0.05], at: [143, 112, -76], dir: [0, 0, 1], lock: [1, 0, 0], wires: ['BLK/WHT'], front: true, via: [[143, 118, -46], [136, 138, -56], [121, 149, -70]] },
    { id: 'compressor clutch', on: 'compressor', ex: [0.45, -0.02, 0.28], ...SOCKET.compressorClutch, lock: [0, 1, 0], wires: ['BLU/RED'], front: true, via: [], socketOnly: true }, // its plug and lead are on the engine bay harness (bodyShapes.ts)
    { id: 'C103', on: 'gearCase', ex: [0, 0, -0.8], at: [-238, 90, -212], dir: [0, 1, 0], lock: [0, 0, -1], wires: ['BLK/YEL', 'BLU/WHT', 'BLK'], via: [[-238, 119, -208], [-212, 156, -180], [-120, 262, -190], [-52, 330, -226], [-14, 368, -222]], extra: () => [[tint(cyl(12, 26, 'y', [-238, 62, -212], 12, 20), DARK)], []] },
    { id: 'reversing lamp switch', on: 'gearCase', ex: [0, 0, -0.8], at: SWITCH, dir: SWITCH_DIR, lock: [1, 0, 0], wires: ['GRN/WHT', 'YEL'], via: [[SWITCH[0] - 2, SWITCH[1] + 29, SWITCH[2] + 4], [-2, 190, -374], [-6, 300, -300], [-10, 364, -222]], extra: () => hexBody(SWITCH, SWITCH_DIR, 11, 18) },
    // Four wires on the front sensor: confirmed (36531-PWE-E01). Its lead's route up to the engine harness is UNPROVEN on the manual car, taken from
    // the page below for cars without ETCS.
    // MANUAL (Primary and Secondary HO2S Replacement, Without ETCS; PGM-FI location index): both sensors stand in the catalyst under the floor, the primary at its
    // inlet with a long clipped lead up to the engine harness, the secondary beside the outlet flange with its lead through a floor grommet to a plug in the cabin.
    { id: 'C102', on: 'exhaust', ex: [0, -0.13, 0], at: [-128, 338, -118], dir: [0, 1, 0], lock: [-1, 0, 0], wires: ['WHT', 'GRN/BLK', 'BLK/WHT', 'BLK/YEL'], via: [[-128, 368, -118], [-122, 396, -120], [-113, 411, -112]],
      extra: () => { const S = oxygen(car(...SENSORS.primary.at), SENSORS.primary.dir), q: V3[] = [S.end, car(0.918, 0.184, -0.122), car(0.952, 0.235, -0.122), car(0.99, 0.318, -0.108), car(1.03, 0.378, -0.095), car(1.068, 0.425, -0.088), car(1.1, 0.438, -0.086), car(1.134, 0.448, -0.085), car(1.16, 0.478, -0.08), car(1.18, 0.52, -0.08), car(1.186, 0.575, -0.078), car(1.196, 0.625, -0.071), car(1.218, 0.66, -0.045), [-128, 308, -118], [-128, 326, -118]]
        note('C102', q)
        return [[S.boot, taped(q, 3.4), ...[0.35, 0.55, 0.78].map(t => band(q, t, 4.6, 9))], S.metal] } },
    { id: 'C218', cabin: true, on: 'exhaust', ex: [0, -0.13, 0], at: car(0.64, floorTop(0.64, 0.075) + 0.026, 0.075), dir: [1, 0, 0], lock: [0, 1, 0], wires: ['WHT/RED', 'PNK', 'BLK/WHT', 'YEL'], via: [car(0.67, floorTop(0.64, 0.07) + 0.025, 0.075), car(0.69, floorTop(0.67, 0.07) + 0.012, 0.072), car(0.706, floorTop(0.706, 0.07) + 0.011, 0.071), car(0.745, floorTop(0.745, 0.07) + 0.007, 0.07)],
      // the lead leaves the tunnel through a grommet in its roof; the plug lies on top of the tunnel, inside the console. All EST, height from the floor
      extra: () => { const S = oxygen(car(...SENSORS.secondary.at), SENSORS.secondary.dir), [hx, hz] = O2_HOLE, hy = floorTop(hx, hz), q: V3[] = [S.end, car(0.622, 0.232, 0.086), car(0.59, 0.244, 0.082), car(0.565, 0.275, 0.073), car(hx, hy - 0.012, hz), car(hx, hy + 0.012, hz)], inside: V3[] = [car(hx, hy - 0.012, hz), car(hx, hy + 0.012, hz), car(0.566, hy + 0.024, 0.07), car(0.6, floorTop(0.6, 0.075) + 0.027, 0.075), car(0.628, floorTop(0.64, 0.075) + 0.026, 0.075)]
        note('C218', [...q.slice(0, -1), ...inside.slice(1)])
        return [[S.boot, taped(q, 3.4), tint(cyl(13, 9, 'y', [0, 0, 0], 10, 24).translate(...car(hx, hy, hz)), '#151515')], S.metal, [taped(inside, 3.4)]] } },
  )
  return out
}

/** These sit in the engine's leaned-back frame, so their exploded offset has to lean too. */
const LEANS = new Set<PartId>(['coils', 'head', 'block'])
const travel = (on: PartId, e: V3): V3 => (LEANS.has(on) ? [...up(e[0], e[1]), e[2]] : e)
export function buildLoom() {
  const fixed: G[] = [], frontG: G[] = [], brass: G[] = [], cabinL: G[] = [], cabinS: G[] = [], sockets = new Map<string, { on: PartId; ex: V3; front: boolean; p: G[]; m: G[] }>()
  for (const l of leads()) {
    if (!l.socketOnly) note(l.id, [l.at, ...l.via], l.at, l.wires)
    const into = l.cabin ? cabinL : l.front ? frontG : fixed, n = l.wires.length, M = stand(l.at, l.dir, l.lock), body = l.body ?? DARK
    if (!l.socketOnly) {
    into.push(...plug(n, body).map(g => g.applyMatrix4(M)))
    const [c, ...rest] = l.via, v = new THREE.Vector3(), r = 1.1 + Math.sqrt(n) * 1.05
    ways(n).forEach(([x, z], i) => { // each wire leaves its seal, then gathers into the taped branch
      const a = v.set(x, 15, z).applyMatrix4(M).toArray() as V3, b = v.set(x * 0.8, 22, z * 0.8).applyMatrix4(M).toArray() as V3, t = (i / n) * 6.283
      into.push(wire([a, b, [c[0] + Math.cos(t) * r * 0.4, c[1] + Math.sin(t) * r * 0.4, c[2] + Math.cos(t + 1) * r * 0.4]], l.wires[i], 1, 8))
    })
    into.push(...(l.ribbed ? [conduit([c, ...rest], 5.5), ...[0.52, 0.8].map(t => band([c, ...rest], t, 6.6, 7, '#d9d8c4'))] : [taped([c, ...rest], r)]))
    if (l.sleeve) into.push(wire([c, ...rest], 'CREAM', r + 1.8, 36, 10), band([c, ...rest], 0.03, r + 2.2, 6), band([c, ...rest], 0.95, r + 2.2, 8)) // PHOTO, same car: only the front coil of cylinder 1 has it
    }
    const key = l.on + l.ex.join(), s = sockets.get(key) ?? { on: l.on, ex: l.ex, front: !!l.front, p: [], m: [] }; sockets.set(key, s)
    const [p, m] = socket(n, body), [ep, em, ec = []] = l.extra?.() ?? [[], []]
    const own = [...p, ...m].map(g => g.applyMatrix4(M))
    if (l.cabin) cabinS.push(...own, ...ec); else s.p.push(...own)
    s.p.push(...ep); s.m.push(...em)
  }
  // trunks
  note('rear run', REAR); note('front run', FRONT); note('low run', LOW)
  fixed.push(conduit(REAR.slice(0, 3), 9), band(REAR.slice(0, 3), 0.03, 9.8, 16))
  // PHOTO (German facelift 1.4 L13A1 with the electronic throttle, cover off, two views): behind the rear coils the loom lies in a black moulded channel of
  // four pieces with a lid, one taped branch to each coil out of its engine side. Section, joints and height are EST.
  const CHAN = [REAR[2], [-113, 412, -112], [-116, 412, -48], [-120, 412, 16], REAR[5]] as V3[]
  for (let i = 0; i < 4; i++) {
    const a = new THREE.Vector3(...CHAN[i]), b = new THREE.Vector3(...CHAN[i + 1]), d = b.clone().sub(a), L = d.length(), m = stand(a.clone().lerp(b, 0.5).toArray() as V3, d.normalize().toArray() as V3, [0, 1, 0]), box = (w: number, h: number, l: number, x: number, y: number, z: number, hex: string) => fixed.push(tint(slab(w, h, z - l / 2, z + l / 2, 1.5, x, y), hex).applyMatrix4(m))
    box(20, 17, L - 2, 0, 0, 0, '#1a1b1e'); fixed.push(tint(new THREE.BoxGeometry(22.5, L - 5, 4).translate(0, 0, 8.5), '#212226').applyMatrix4(m)); box(23, 20, 7, 0, 0.5, L / 2 - 4, '#212226')
    for (const t of [-0.28, 0.2]) fixed.push(tint(new THREE.BoxGeometry(25, 9, 7).translate(0, L * t, 3), '#26282c').applyMatrix4(m))
  }
  frontG.push(conduit(FRONT, 8.5), conduit(LOW, 8, 7), ...[0.05, 0.98].map(t => band(FRONT, t, 9.2, 14)), ...[0.05, 0.98].map(t => band(LOW, t, 8.8, 14)))
  // clips that hold the runs to the valve cover and block
  for (const z of [-110, -20, 70]) frontG.push(tint(slab(20, 9, -9.8, 9.8, 2).rotateX(Math.PI / 2).translate(100, 360, z + 4), '#d8d8d0'))
  // junction: taped bundle, the joint connector C116 [MANUAL] and the run through the bulkhead grommet to the control unit
  const [gx, gy, gz] = car(...GROMMET), CAB: V3[] = [J, [-52, 402, -226], [-140, 440, -234], [gx + 26, gy, gz], [gx - 4, gy, gz]]
  note('cabin run', CAB)
  fixed.push(conduit(CAB, 13), band(CAB, 0.05, 14.5, 26), tint(slab(34, 14, -13, 13, 2).applyMatrix4(stand([-6, 350, -238], [0, 1, 0], [0, 0, 1])), LIGHT), ...Array.from({ length: 6 }, (_, i) => wire([[-18 + i * 5, 363, -238], [-14 + i * 4, 372, -234], [-8, 374, -222]], i % 2 ? 'BLK/YEL' : 'YEL/BLK', 1, 6)))
  // PHOTO (2008 UK 1.4 SE, an automatic; the carrier, run and pale clip are there too on a facelift 1.2 and on a German facelift 1.4 with the electronic throttle): thick ribbed run front to back past the gearbox end of the engine cover, a black loom carrier at its
  // top and a pale clip near its front. Sizes, the run out of sight and the carrier's foot are EST; what the carrier joins is not known.
  const block = (x: number, y: number, z: number) => slab(x, z, -y / 2, y / 2, Math.min(2, y * 0.35, z * 0.35))
  const TOP = car(1.4, 0.89, -0.15), [tx, ty, tz] = TOP
  const OVER_B: V3[] = [[tx - 56, ty, tz], [tx - 84, ty - 6, tz + 1], car(1.292, 0.848, -0.134), car(1.268, 0.808, -0.116)]
  const OVER_F: V3[] = [[tx + 58, ty - 1, tz], car(1.49, 0.882, -0.146), car(1.53, 0.835, -0.13), car(1.546, 0.76, -0.116), car(1.553, 0.69, -0.12), car(1.548, 0.62, -0.13), car(1.51, 0.578, -0.136)]
  note('cover run', [...[...OVER_F].reverse(), ...OVER_B])
  fixed.push(conduit(OVER_B, 10.5), tint(block(76, 24, 28).translate(tx - 20, ty, tz), '#1b1c1e'), tint(block(70, 3, 24).translate(tx - 20, ty + 13, tz), '#222326'),
    tint(block(42, 19, 24).translate(tx + 38, ty - 1, tz), '#3a3c40'), tint(block(16, 4, 10).translate(tx + 42, ty + 10, tz), '#2a2c30'), tint(block(3, 21, 30).translate(tx + 50, ty - 1, tz), '#3a3c40'),
    ...Array.from({ length: 7 }, (_, i) => tint(block(5, 14, 3).translate(tx - 50 + i * 10, ty, tz + 15), '#151617')), tint(block(22, 8, 16).translate(tx - 8, ty - 15, tz), '#1b1c1e'))
  frontG.push(conduit(OVER_F, 10.5), band(OVER_F, 0.03, 11.4, 14), band(OVER_F, 0.52, 12, 7, '#d9d8c4'))
  { const c = car(1.541, 0.757, -0.1055); frontG.push(tint(block(9, 12, 8).translate(c[0] + 14, c[1], c[2]), '#d9d8c4'), tint(block(20, 3, 6).translate(c[0] + 20, c[1] - 5, c[2]), '#d9d8c4')) }
  // G101: the engine's sensor and power earth, bolted by the thermostat housing [MANUAL drawing]
  for (const [i, w] of ['BLK', 'BRN/BLK'].entries()) { const e = ring([90 - i * 20, DK + 28, -170], [0, 0, -1], [i ? -0.3 : 0, 1, 0], 6); frontG.push(...e.s, wire([e.end, [e.end[0], e.end[1] + 30, -186], [68 - i * 18, 328, -216], [25, 369, -223]], w, 1.7, 14)); brass.push(...e.m); note('G101', [[90 - i * 20, DK + 28, -170], e.end, [68 - i * 18, 328, -216], [25, 369, -223]], i ? undefined : [90, DK + 28, -170]) }
  return { cabin: { plug: pack(cabinL), socket: pack(cabinS) }, fixed: pack(fixed), front: pack(frontG), brass: pack(brass), sockets: [...sockets.values()].map(s => ({ ...s, ex: travel(s.on, s.ex), p: pack(s.p), m: s.m.length ? pack(s.m) : null })) }
}

/** Shapes of the block, head, valve cover, chain case and sump. They are worked out on another thread (perf/builders.ts), so nothing imported here may need the page. */
import { egrPad } from './egrPad'
import * as THREE from 'three'
import { DIFF } from '../../data/layout'
import { ENGINE } from '../../data/spec'
import { bar, bolt, box, circle, cyl, ext, extY, fin, hole, lathe, loft, poly, rbox, strut, stud, tube, type V2, type V3 } from '../../geo/mech'
import { VG } from '../../sim/kinematics'
import { FACE_HOLES, FACE_IN, FACE_OUT } from '../gearbox/face'
import { shade } from '../gearbox/housing'
import { AT as STARTER } from './bolton/starterShape'
import { VALVE_Z } from './chamber'
import { DIP_FOOT, DIP_OUT } from './dipstickShape'
import { headCore } from './headCore'
import { roofShell } from './roofShape'
import { plugTubes, valveCover } from './valveCover'
import { BELT, CX, CZ, DK, HEAD, OX, PLUG, TILT, VZ, lean, up } from './dims'
import { FOOT, HEADBOLT, MAINS, PICKUP, SHELL } from './internalShapes'

// Chain case outline, workshop manual gasket drawing [MC]: the bottom edge is on the crankshaft centre line
const CASE: V2[] = [[126, 0], [116, 42], [87, 76], [58, 104], [71, 118], [74, 169], [88, 203], [84, 276], [88, DK + HEAD], [-62, DK + HEAD], [-69, 286], [-76, 203], [-69, 139], [-77, 110], [-70, 61], [-88, 27], [-90, 0], [-34, 0], [-26, -14], [0, -34], [26, -14], [34, 0]]
const inset = (p: V2[], d: number): V2[] => p.map((q, i) => {
  const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length]
  const n1 = [-(q[1] - a[1]), q[0] - a[0]], n2 = [-(b[1] - q[1]), b[0] - q[0]], l1 = Math.hypot(...n1), l2 = Math.hypot(...n2)
  let nx = n1[0] / l1 + n2[0] / l2, ny = n1[1] / l1 + n2[1] / l2; const l = Math.hypot(nx, ny), k = Math.min(2, 2 / (l * l)); nx *= k; ny *= k
  return [q[0] + nx * d * (l / l), q[1] + ny * d]
})

// The gearbox face, measured from photos in gearbox/face.ts, in engine axes and millimetres. The block carries the part above the crank
// centre line and the oil pan the part below.
const LN = ([x, y]: readonly number[]): V2 => lean(x * 1000, y * 1000)
/** The part of a closed outline above (+1) or below (-1) the centre line, as an open chain running from +x to -x */
function halfOf(p: V2[], s: 1 | -1): V2[] {
  const n = p.length, o: V2[] = []; let k = 0; while (!(p[k][1] * s < 0 && p[(k + 1) % n][1] * s >= 0)) k++
  const x0 = (a: V2, b: V2): V2 => [a[0] + ((b[0] - a[0]) * a[1]) / (a[1] - b[1]), 0]
  o.push(x0(p[k], p[(k + 1) % n])); for (let i = k + 1; i <= k + n; i++) { const a = p[i % n], b = p[(i + 1) % n]; o.push(a); if (b[1] * s < 0) { o.push(x0(a, b)); break } }
  return o[0][0] > 0 ? o : o.reverse()
}
const FOUT = FACE_OUT.map(LN), FIN = FACE_IN.map(LN), FBOLT = FACE_HOLES.map(h => LN(h.at))
/** Corner darkening from the gearbox's shade(), which reads a box round the gearbox: the part is moved into it and back. `mach` picks machined faces (mm, normal), which stay brighter. */
function cast(g: THREE.BufferGeometry, mach?: (x: number, y: number, z: number, nx: number, ny: number, nz: number) => boolean) {
  g.computeBoundingBox(); const c = g.boundingBox!.getCenter(new THREE.Vector3()), t = new THREE.Vector3(-0.05, 0.03, -0.35).sub(c)
  g.translate(t.x, t.y, t.z); shade([g]); g.translate(-t.x, -t.y, -t.z)
  if (mach) { const p = g.attributes.position, n = g.attributes.normal, k = g.attributes.color; for (let i = 0; i < p.count; i++) if (mach(p.getX(i) * 1000, p.getY(i) * 1000, p.getZ(i) * 1000, n.getX(i), n.getY(i), n.getZ(i))) k.setXYZ(i, 1.3, 1.3, 1.29) }
  g.computeBoundingSphere(); return g
}
/** Oil pan bolts in engine axes: x, z, thread, in mm. First six at the front, from the chain end */
export const PAN_BOLTS: readonly (readonly [number, number, number])[] = [[64, 205, 6], [104, 152, 6], [100, 76, 6], [109, -17, 6], [100, -85, 6], [147, -153, 8], [70, -149, 6], [-68, 203, 6], [-90, 150, 6], [-94, 66.6, 6], [-94, -7.5, 6], [-94, -80, 6], [-69, -147, 6]]
export function buildCastings() {
  const rect = (x0: number, x1: number, z0: number, z1: number): V2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]
  // ---- block: splits on the crankshaft centre line, the lower half of the bearings is a one-piece bridge [M]
  const CB: V2[] = [[118, 8], [104, 50], [64, 92], [70, 140], [80, 203], [77, 276], [80, 312], [-55, 312], [-62, 270], [-70, 203], [-64, 139], [-70, 95], [-66, 50], [-82, 8]]
  const FRONT = 166.5
  /** The case's rail on the block, front (1) or rear (-1) side: its outline between the crank's line and the deck, 7 mm wide where the block is broad enough, else reaching in to the block */
  const railOf = (s: 1 | -1): V2[] => { const c = (s > 0 ? CASE.slice(0, 7) : CASE.slice(11, 17)).map(([x, y]): V2 => [x, Math.min(y, DK - 0.3)]); return [...c, ...c.map(([x, y]): V2 => [y > 70 ? s * Math.min(Math.abs(x) - 7, s > 0 ? 57 : 37) : x - s * 7, y]).reverse()] }
  /** A bore's outline at its lower end, with a notch on either side for the swinging rod [E size] */
  const notched = (z: number, r: number) => { const h = 13, w = 42.2, a = Math.asin(h / r), p: V2[] = []; for (const k of [0, Math.PI]) { p.push([OX + (k ? -w : w), z + (k ? h : -h)], [OX + (k ? -w : w), z + (k ? -h : h)]); for (let i = 0; i <= 30; i++) { const t = k + a + (i / 30) * (Math.PI - 2 * a); p.push([OX + r * Math.cos(t), z + r * Math.sin(t)]) } } return p }
  const foot = poly(rect(OX - 54, OX + 54, -170, FRONT), CZ.map(z => hole(notched(z, 38.5))))
  const upper = poly(rect(OX - 54, OX + 54, -170, FRONT), [
    ...CZ.map(z => circle(OX, z, 38.5)),
    ...[-1, 1].map(s => hole([[OX + s * 42.5, -146], [OX + s * 48.5, -146], [OX + s * 48.5, 146], [OX + s * 42.5, 146]])),
  ])
  // the skirt below the bores: two walls, open between them so that the rods can pass
  const skirts = ([[[OX - 54, 80], [-86, 38], [-86, 0], [-77, 0], [-77, 34], [OX - 44, 71], [OX - 44, 80]], [[OX + 54, 80], [92, 38], [92, 0], [83, 0], [83, 34], [OX + 44, 71], [OX + 44, 80]]] as V2[][]).map(p => poly(p))
  const mj = ENGINE.mainJournalD * 500 + SHELL.t, FX = OX + 54, BX = OX - 54 // front and rear faces of the bore section
  // the last bearing is counterbored for the crankshaft's rear flange [E]
  const FLANGE = 33.8, STEP = -166.2
  const saddleOf = (mj: number) => { const s = new THREE.Shape(); s.moveTo(-78, 0); s.lineTo(-mj, 0); s.absarc(0, 0, mj, Math.PI, 0, true); s.lineTo(84, 0); s.lineTo(84, 34); s.lineTo(67, 72); s.lineTo(-47, 72); s.lineTo(-78, 34); s.closePath(); return s }, saddle = saddleOf(mj)
  const mains = MAINS
  const block = fin([
    extY(foot, 72, FOOT), extY(upper, FOOT, DK), ...skirts.map(s => ext(s, -170, FRONT)), ...mains.map(([a, b]) => ext(saddle, Math.max(a, STEP), Math.min(b, FRONT))), ext(saddleOf(FLANGE), -170, STEP),
    // chain end: the case seals on a raised rail round a lower, rough face, with its bolt bosses on the rail [MC gives the rail's line; the face's depth is EST]
    ...[1, -1].map(s => ext(poly(railOf(s as 1 | -1)), FRONT - 1, 170)), ...CB.filter(p => p[1] < DK).map(([x, y]) => cyl(8.5, 171 - FRONT, 'z', [x, Math.max(y, 8.5), (169 + FRONT) / 2])), lathe([[mj, FRONT - 1], [mj, 170], [mj + 9, 170], [mj + 10, 169], [mj + 10, FRONT - 1], [mj, FRONT - 1]], 'z', [0, 0, 0], 64),
    ...[-1, 1].flatMap(s => [box(6, 14, 338, [OX + s * 56, DK - 7, 0]), box(9, 10, 340, [3 + s * 91, 5, 0]), ...[-160, -80, 0, 80, 160].map(z => cyl(8, DK - 78, 'y', [OX + s * 54, (DK + 78) / 2, z], 8, 18)), ...[-120, -40, 40, 120].map(z => box(5, 60, 5, [OX + s * 55, 120, z])), ...[-140, -100, -60, -20, 20, 60, 100, 140].map(z => box(4, 34, 4, [3 + s * 90, 24, z]))]),
    // front face: breather plate with its meander, sensor bosses, core plugs, webs and lugs [M, block drawing]
    rbox(96, 104, 7, 9).rotateY(Math.PI / 2).translate(FX + 5, 126, -104),
    // the meander fills the lower two thirds only; the PCV valve sits above it (ancillaryShapes.ts) [photo of a bare 1.4 engine, 2007]
    ...[[140, -104, 66], [117, -98, 66], [94, -110, 66]].map(([y, z, w]) => bar([FX + 9, y, z - w / 2], [FX + 9, y, z + w / 2], 3.4, 3.4, 10)), bar([FX + 9, 140, -71], [FX + 9, 117, -65], 3.4, 3.4, 10), bar([FX + 9, 117, -131], [FX + 9, 94, -143], 3.4, 3.4, 10),
    cyl(16, 8, 'x', [FX + 3, 150, 20]), cyl(12, 12, 'x', [FX + 5, 112, -30]), cyl(11, 14, 'x', [FX + 6, 168, -26]), bar([FX + 2, 86, -56], [FX + 2, 86, 150], 11, 11, 20),
    ...[18, 56].map(z => ext(poly([[FX - 1, 86], [FX + 5, 82], [98, 38], [98, 30], [90, 30], [90, 38]]), z, z + 6)), cyl(9, 26, 'x', [FX + 24, 40, 40]),
    // rear face: core plug bosses, cast webs and the engine bracket lug
    ...[80, 0, -80].map(z => cyl(19, 5, 'x', [BX - 2, 138, z])), ...[120, 40, -40, -120].map(z => ext(poly([[BX + 1, 86], [BX - 5, 82], [-92, 38], [-92, 30], [-84, 30], [-84, 38]]), z - 3, z + 3)), box(5, 6, 330, [BX - 2, 176, 0]), box(5, 6, 330, [BX - 2, 100, 0]),
    // bellhousing flange at the gearbox end
    ext(poly([...halfOf(FOUT, 1), [-86, 0], [-86, 38], [OX - 54, 80], [OX + 54, 80], [92, 38], [92, 0]], [circle(...lean(...STARTER), 24)]), -172, -162),
  ])
  // thin cast-iron cylinder liners, honed on the inside [E thickness]
  const liners = fin(CZ.map(z => { const o = new THREE.Shape(); o.absarc(OX, z, 38.5, 0, Math.PI * 2, false); o.holes.push(circle(OX, z, 36.55)); return extY(o, FOOT, DK) }).concat(CZ.flatMap(z => [0, Math.PI].map(k => { // below the notches' top the liner is left on the two sides along the crankshaft
    const a = Math.asin(13 / 38.5), at = (r: number, t: number): V2 => [OX + r * Math.cos(k + t), z + r * Math.sin(k + t)], n = Array.from({ length: 31 }, (_, i) => a + (i / 30) * (Math.PI - 2 * a))
    return extY(poly([...n.map(t => at(38.5, t)), ...n.reverse().map(t => at(36.55, t))]), 72, FOOT)
  }))))
  const blockBolts = fin([
    ...[[172, -148], [172, -62], [80, -148], [80, -62]].flatMap(([y, z]) => bolt([FX + 8, y, z], 'x', 5)), ...bolt([FX + 7, 150, 20], 'x', 9), ...bolt([FX + 12, 168, -26], 'x', 5), ...bolt([FX + 37, 40, 40], 'x', 6),
    ...[80, 0, -80].map(z => lathe([[0.01, 1.6], [13, 1.6], [15, 5], [16.5, 5], [16.5, 0]], 'x', [0, 0, 0], 28).rotateY(Math.PI).translate(BX - 4, 138, z)),
    ...FBOLT.filter(p => p[1] > 0).flatMap(([x, y]) => bolt([x, y, -162], 'z', 9)),
  ])
  const capOf = (mj: number, rear = 68) => { const s = new THREE.Shape(); s.moveTo(-rear, -1); s.lineTo(2 - rear, -40); s.lineTo(-56, -66); s.lineTo(56, -66); s.lineTo(rear < 68 ? 60 : 66, -40); s.lineTo(rear < 68 ? 62 : 68, -1); s.lineTo(mj, -1); s.absarc(0, 0, mj, 0, Math.PI, true); s.closePath(); return s }, cap = capOf(mj)
  const bridge = fin([
    ...mains.map(([a, b], i) => ext(i ? cap : capOf(mj, 61), Math.max(a + 1, STEP), b - 1, 0.5)), ext(capOf(FLANGE, 61), -169, STEP), // the last one is narrower, so that the pan's bolts beside it have room [E]
    ...[-1, 1].map(s => box(13, 10, 336, [s * 55, -65, 0])), box(18, 5, 319, [0, -72.5, 8.5]),
  ])
  const bridgeBolts = fin(mains.flatMap(([a, b]) => [-1, 1].map(s => cyl(8, a < -150 ? 6 : 10, 'y', [s * 42, a < -150 ? -70.5 : -73, (a + b) / 2], 8, 6))))
  // ---- head [P4]
  const camR = 23.4
  const OUTLET: V2 = [66, DK + 52]
  /** Lower part of the camshaft's end bearing, cut into the top edge of the gearbox end face */
  const journalCut = (() => { const a = Math.asin((VG.cam[1] * 1000 - 76) / (camR + 0.1)); return Array.from({ length: 25 }, (_, i): V2 => { const t = -a - ((Math.PI - 2 * a) * i) / 24; return [CX + (camR + 0.1) * Math.cos(t), DK + VG.cam[1] * 1000 + (camR + 0.1) * Math.sin(t)] }) })()
  const wall = (end = false) => {
    const s = new THREE.Shape(); s.moveTo(CX - 64, DK + 50); if (end) { s.lineTo(45, DK + 50); s.lineTo(45, DK + 74); s.lineTo(CX + 64, DK + 74) } else s.lineTo(CX + 64, DK + 50)
    s.lineTo(CX + 64, DK + 100); s.lineTo(CX + 26, DK + 114); s.lineTo(CX + 17, DK + VG.shaft[1] * 1000)
    s.absarc(CX, DK + VG.shaft[1] * 1000, 17, 0, Math.PI, false); s.lineTo(CX - 26, DK + 114); s.lineTo(CX - 64, DK + 100); s.closePath()
    s.holes.push(circle(CX, DK + VG.cam[1] * 1000, camR + 0.1), circle(CX, DK + VG.shaft[1] * 1000, VG.shaftR * 1000)); return s
  }
  const head = fin([...egrPad(), 
    headCore(),
    ...CZ.flatMap(roofShell), ...mains.map(([a, b]) => ext(wall(a < -100), a < -100 ? -163.5 : a > 100 ? 160 : a + 4, a < -100 ? -153 : a > 100 ? 170 : b - 4)),
    ...CZ.flatMap(z => [rbox(40, 42, 8, 8).rotateY(Math.PI / 2).translate(CX + 96, DK + 43, z - VZ), rbox(40, 40, 8, 8).rotateY(Math.PI / 2).translate(CX - 96, DK + 37, z + VZ)]),
    // cast ribs, stud bosses and core plugs down both flanks
    ...[-1, 1].flatMap(s => [-160, -120, -80, -40, 0, 40, 80, 120, 160].map(z => box(24, 42, 4, [CX + s * 82, DK + 95, z]))), ...[-1, 1].map(s => box(10, 5, 336, [CX + s * 76, DK + 116, 0])),
    ...[-1, 1].flatMap(s => [-160, -80, 0, 80, 160].map(z => { const h = s > 0 && z === -160 ? 31 : 52; return cyl(10, h, 'y', [CX + s * 74, DK + h / 2, z], 10, 18) })),
    rbox(74, 66, 10, 14, [CX, DK + VG.cam[1] * 1000, -174]), // camshaft end cover [M]
    ...plugTubes(),
    // gearbox end face, with the coolant outlet that the thermostat housing in bolton/ covers [M]
    ext(poly([[CX - 95, DK + 22], [CX + 95, DK + 22], [CX + 95, DK + 76], ...journalCut, [CX - 95, DK + 76]], [circle(OUTLET[0], OUTLET[1], 20)]), -170, -158),
  ])
  const headBolts = fin(mains.flatMap(([a, b]) => [cyl(6.5, 9, 'y', [CX, DK + VG.shaft[1] * 1000 + 20, (a + b) / 2], 6.5, 6)]))
  const studs = fin([
    ...CZ.flatMap(z => [[17, -14], [-17, 14]].flatMap(([dy, dz]) => [...stud([CX + 100.5, DK + 43 + dy, z - VZ + dz], 'x', 6), ...stud([CX - 100.5, DK + 37 + dy, z + VZ + dz], '-x', 6)])),
    ...([[-26, 26], [26, 26], [-26, -26], [26, -26]] as V2[]).flatMap(([x, y]) => bolt([CX + x, DK + VG.cam[1] * 1000 + y, -179], '-z', 5)),
    ...[0, 1].flatMap(i => bolt([CX + 72, DK + 102, i ? 140 : -100], 'x', 6)),
  ])
  const tenBolts = fin(mains.flatMap(([a, b]) => [-1, 1].flatMap(s => [cyl(11, 3, 'y', [CX + s * HEADBOLT, DK + 101.6, a < -100 ? -158 : a > 100 ? 158 : (a + b) / 2], 11, 24), ...bolt([CX + s * HEADBOLT, DK + 103, a < -100 ? -158 : a > 100 ? 158 : (a + b) / 2], 'y', 8)])))
  const seatX = (s: number) => CX - OX + s * (VG.tip[0] * 1000 - VG.valveLength * 1000 * Math.sin(ENGINE.valveHalfAngle))
  const port = (z: number, s: 1 | -1) => { const z1 = z - s * VZ, zv = z - s * VALVE_Z, sx = OX + seatX(s); return tube([[sx, DK + 9, zv], [sx + s * 5, DK + 20, zv], [CX + s * 48, DK + (s > 0 ? 38 : 33), z1], [CX + s * 98, DK + (s > 0 ? 42.5 : 37), z1]], s > 0 ? 14 : 12.5, 32, 22) }
  const portsIn = fin(CZ.map(z => port(z, 1))), portsEx = fin(CZ.map(z => port(z, -1)))
  // ---- valve cover [P4]; bare aluminium [bay photo]
  const g0 = DK + HEAD + 0.6
  const VC = valveCover(), coverG = fin(VC.cover), coverBolts = fin(VC.bolts)
  // oil baffle, cut away round the coil wells and their bolt posts
  const baffle = (() => {
    const front = [...CZ].sort((a, b) => a - b).flatMap((z): V2[] => { const c = z + PLUG.z; return [[CX + 62, c - 19], [OX + 18, c - 19], [OX + 18, c + 19], [CX + 62, c + 19]] })
    const rear = [...CZ].sort((a, b) => b - a).flatMap((z): V2[] => { const c = z - PLUG.z; return [[CX - 62, c + 20], [OX - 30, c + 20], [OX - 30, c - 25], [CX - 62, c - 25]] })
    return fin([extY(poly([[CX + 62, -161], ...front, [CX + 62, 161], [CX - 62, 161], ...rear, [CX - 62, -161]]), DK + 156.6, DK + 158.1)])
  })()
  const P = (x: number, y: number) => lean(x, y)
  // ---- chain case [MC]
  /** One side wall of the chain case between two insets, cut level with the crankshaft's line and the head's top */
  const flank = (d0: number, d1: number, a: number, b: number): V2[] => { const cutAt = (d: number) => (d ? inset(CASE, d) : CASE).slice(a, b).map(([x, y], i, l): V2 => [x, i === 0 || i === l.length - 1 ? CASE[a + i][1] : y]); return [...cutAt(d0), ...cutAt(d1).reverse()] }
  const chainCase = fin([
    // deep cast ribs; under the pulleys they stay below z 219 [MC, M]
    ...([[104, 48, 50, 140], [-68, 50, -30, 124], [48, 150, 66, 214], [-64, 206, -34, 130], [26, 32, 74, 96], [-26, 32, -64, 62], [-66, 206, 80, 206], [30, -8, 104, 14], [-30, -4, -80, 12], [-6, 96, -6, 206], [22, 176, 22, 206]] as [number, number, number, number][]).map(([x, y, u, v]) => strut([x, y, 210], [u, v, 210], 4.5, 8.5, [0, 0, 1])),
    // boss for the right-hand engine mount: a shelf the mount arm sits on, carried on three webs [Fig. 1 and 2, M]; size good to about 1 cm
    ext(poly(([[-46, 269], [78, 269], [78, 238], [58, 222], [-30, 222], [-46, 238]] as V2[]).map(([x, y]) => P(x, y))), 209, 252, 3),
    ...[-34, 14, 62].map(x => ext(poly([[210, 0], [250, 0], [238, -22], [219, -52], [210, -52]]), -3, 3).rotateY(-Math.PI / 2).translate(P(x, 228)[0], P(x, 228)[1], 0)),
    ...([[-58, 300, -58, 222], [84, 300, 80, 222], [-58, 300, 84, 300], [-20, 314, -20, 272], [50, 314, 50, 272]] as [number, number, number, number][]).map(([x, y, u, v]) => strut([x, y, 210], [u, v, 210], 5, 14, [0, 0, 1])),
    // sealing flange, then the wall set back from its edge so that the bolt columns stand out of it, then the face [MC for the outline and bolts; the step's depth is EST]
    // Open at the top, where the valve cover closes it, and at the bottom, where it stands on the oil pan: the sealing bead is drawn down the two sides only [M, chain case gasket drawing].
    // Only the front face goes on round the crankshaft seal, in front of the chain.
    ...([[0, 9], [9, 17]] as const).flatMap(([a, b]) => [ext(poly(flank(0, 9, a, b)), 170.5, 178.5, 0.8), ext(poly(flank(4.5, 7.5, a, b)), 178, 208)]), ext(poly(inset(CASE, 2), [circle(0, 0, 21)]), 207, 212, 1),
    lathe([[20, 0], [34, 0], [32, 6], [20, 6], [20, 0]], 'z', [0, 0, 211]),
    rbox(50, 62, 8, 6, [-38, 170, 214]), cyl(12, 7, 'z', [-40, 122, 214]),
    cyl(26, 7, 'z', [CX, DK + VG.cam[1] * 1000, 214]), cyl(17, 8, 'z', [...lean(BELT.idler[0], BELT.idler[1]), 216]),
    ...CB.map(([x, y]) => cyl(8, 45, 'z', [x, y, 193], 7.4, 24)),
  ])
  const caseBolts = fin([...CB.flatMap(([x, y]) => bolt([x, y, 216.5], 'z', 6)), ...bolt([-40, 122, 217.5], 'z', 7), ...([[-56, 194], [-20, 194], [-56, 146], [-20, 146]] as V2[]).flatMap(([x, y]) => bolt([x, y, 218], 'z', 4))])
  // ---- oil pan, one casting: deep at the chain end, the floor rising from there to the gearbox, then a flare out to the clutch housing flange. Plan from the manual's
  // straight bottom view, SAA2J20A32200043401KCJD03, good to about 5 mm [M]; full depth [P2]; how the floor rises is read off the exploded views, good to about 10 mm
  /** Floor along the engine: the raised strip down the middle (z in mm) */
  const floorY = (z: number) => z > 194 ? Math.min(-32, -177 + ((z - 194) / 14) * 132) : z > 55 ? -177 : -177 + (55 - z) * 0.3785
  /** Cross-section from the front edge to the rear one, always 13 stretches */
  const cut = (z: number): V2[] => {
    const F = floorY(z), S = F + 10 * Math.min(1, Math.max(0, (69 - z) / 9)), q = Math.min(1, Math.max(0, (60 - z) / 182)), n = Math.min(1, Math.max(0, (z - 131) / 17)), e = Math.min(1, Math.max(0, (z - 178) / 17)) ** 2 // both walls are in by z 195, so the heads of the two corner bolts have room [E]
    const w = (x: number, y: number): V2 => { const r = P(x, y); return [r[0] > 0 ? r[0] + (Math.min(r[0], 52) - r[0]) * e : r[0] + (Math.max(r[0], -58) - r[0]) * e, r[1]] }, v = (x: number, y: number) => w(...up(x, y))
    return [v(92, 0), v(92, S * 0.17), v(92, S * 0.62), w(90, S + 6), w(84, S), w(61 - 18 * q, S), w(56 - 18 * q, F), w(-28 + 12 * q, F), w(-33 + 12 * q, S), w(-62 + 19 * n, S), w(-68 + 19 * n, S + 6), v(-82 + 9 * n, S * 0.62), v(-84 + 3 * n, S * 0.17), v(-84, 0)]
  }
  const dv = lean(DIFF[0] * 1000, DIFF[1] * 1000)
  const N = 64, walk = (p: V2[]): V2[] => { const l = p.map((q, i) => (i ? Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0)), c = l.map((_, i) => l.slice(0, i + 1).reduce((a, b) => a + b, 0)), T = c[c.length - 1]
    return Array.from({ length: N + 1 }, (_, k) => { const d = (k / N) * T; let i = 1; while (i < c.length - 1 && c[i] < d) i++; const t = (d - c[i - 1]) / (c[i] - c[i - 1]); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * t, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * t] }) }
  const sw = walk(cut(-104)), bw = walk(halfOf(FOUT, -1)).map(([x, y], k): V2 => { const e = k === 0 || k === N ? 1 : 0.965, p: V2 = [x * e, y * e], d = Math.hypot(p[0] - dv[0], p[1] - dv[1]) // stay clear of the right-hand driveshaft joint
    return d < 44 && k < N ? [dv[0] + ((p[0] - dv[0]) * 44) / d, Math.min(0, dv[1] + ((p[1] - dv[1]) * 44) / d)] : p })

  const mix = (a: V2[], b: V2[], t: number): V2[] => a.map((q, i) => [q[0] + (b[i][0] - q[0]) * t, q[1] + (b[i][1] - q[1]) * t])
  const secAt = (z: number): V2[] => z > -104 ? cut(z) : mix(sw, bw, Math.min(1, ((-104 - z) / 54) ** 1.5))
  const shellOf = (o: V2[], n = o): V2[] => [...o, ...n.map(([x, y]): V2 => { const l = Math.hypot(x, y); return y > -0.01 ? [x - Math.sign(x) * 6, 0] : [x * (1 - 6 / l), y * (1 - 6 / l)] }).reverse()]
  const skin = [208, 204, 200, 197, 194, 191, 188, 184, 178, 148, 131, 69, 60, 55, 20, -20, -60, -104].map(z => ({ z, p: shellOf(cut(z), z > 186 ? cut(z + 7) : undefined) }))
  // Between the two lower gearbox bolts the flare is open, so the ring gear shows until the clutch cover plate closes it [SAA2E01E34150100000KCAD05]. Edges in upright axes; the floor runs on above the plate's upper bolt.
  const OPEN = [-75, 102], px = ([x, y]: V2) => x * Math.cos(TILT) - y * Math.sin(TILT), kA = bw.findIndex(p => px(p) < OPEN[1]) - 1, kB = bw.findIndex(p => px(p) <= OPEN[0])
  const arms = [[0, kA + 1], [kB, N + 1]].map(([a, b]) => loft([-104, -112, -120, -128, -136, -144, -152, -160].map(z => ({ z, p: shellOf(secAt(z).slice(a, b)) }))))
  /** The part of a chain from +x to -x that lies outside the opening, on the +x (1) or -x (-1) side */
  const side = (q: V2[], s: 1 | -1): V2[] => { const e = s > 0 ? OPEN[1] : OPEN[0], o: V2[] = []; q.forEach((p, i) => { const d = px(p) - e, c = i ? px(q[i - 1]) - e : d; if (c * d < 0) o.push([q[i - 1][0] + ((p[0] - q[i - 1][0]) * c) / (c - d), q[i - 1][1] + ((p[1] - q[i - 1][1]) * c) / (c - d)]); if (d * s >= 0) o.push(p) }); return o }
  const shelf = ([[-70, -82.5], [84, -82.5], [84, -76.5], [-70, -76.5]] as V2[]).map(([x, y]) => P(x, y))
  /** Point on the outside of the pan at height y (engine axes) on the front (+1) or rear (-1) wall */
  const wallX = (y: number, z: number, s: number) => { const o = secAt(z), h = s > 0 ? o : [...o].reverse(); for (let i = 1; i < h.length; i++) if (h[i][1] <= y) { const a = h[i - 1], b = h[i], t = (y - a[1]) / (b[1] - a[1] || -1); return a[0] + (b[0] - a[0]) * t } return h[h.length >> 1][0] }
  const W = (y: number, z: number, s = 1): V3 => [wallX(y, z, s) - s, y, z]
  /** Upright rib that follows the wall */
  const upRib = (z: number, s: number, y0: number, y1: number, d = 7) => ext(poly([...Array.from({ length: 9 }, (_, i): V2 => { const y = y0 + ((y1 - y0) * i) / 8; return [wallX(y, z, s) - s, y] }), ...Array.from({ length: 9 }, (_, i): V2 => { const y = y1 + ((y0 - y1) * i) / 8; return [wallX(y, z, s) + s * d, y] })]), z - 2.2, z + 2.2)
  /** Rib up the flare to the clutch housing flange, following the skin */
  const radAt = (z: number, a: number) => { const o = secAt(z), c = Math.cos(a), k = Math.sin(a); let best = 0, e = 1e9; for (const [x, y] of o) { const d = Math.abs(x * k - y * c); if (x * c + y * k > 0 && d < e) { e = d; best = x * c + y * k } } return best }
  const flareRib = (a: number) => { const zs = Array.from({ length: 9 }, (_, i) => -98 - i * 7.6), c = Math.cos(a), k = Math.sin(a)
    return ext(poly([...zs.map((z): V2 => [radAt(z, a) - 1.5, z]), ...[...zs].reverse().map((z): V2 => [radAt(z, a) + 10 * Math.min(1, (-96 - z) / 14) * Math.min(1, (z + 162) / 30 + 0.25), z])]), -2.4, 2.4).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(c, k, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(k, -c, 0))) }
  // the X panel sits between the four compressor bolt bosses
  const XB = [[-16.5, 92], [-16.5, 172], [-140.5, 92], [-140.5, 172]].map(([y, z]): V3 => [...P(100, y), z])
  const FB = P(100, -80), OUT: V3 = [1, 0, 0], DOWN: V3 = [0, -1, 0]
  // the flange under the block's rail, front and rear strip; open at the chain end, where the chain case's seal boss reaches down into a hollow [M, oil pan drawings]
  const RIM: V2[][] = [[[35, 212], [54, 212], [83, 211], [99, 203], [110, 189], [113, 179], [113, 87], [103, 85], [102, 0], [108, -9], [110, -17], [108, -25], [101, -34], [101, -66], [108, -104], [86, -104], [86, 176], [46, 191], [35, 204]],
    [[-35, 212], [-62, 212], [-76, 202], [-95, 169], [-102, 152], [-102, -104], [-78, -104], [-78, 168], [-52, 190], [-35, 204]]]
  const DRAIN: V3 = [-86, P(-62, -161)[1], 107] // face of the plug's boss, low in the rear wall [M, SAA2E00A32200043701KBAD01, and photos of two cars]
  const pad = (() => { const s = new THREE.Shape(), [a, b, c, d, r] = [-31, 32, -38.5, 3.5, 9]; s.moveTo(a + r, c); s.lineTo(b - r, c); s.quadraticCurveTo(b, c, b, c + r); s.lineTo(b, d - r); s.quadraticCurveTo(b, d, b - r, d); s.lineTo(a + r, d); s.quadraticCurveTo(a, d, a, d - r); s.lineTo(a, c + r); s.quadraticCurveTo(a, c, a + r, c); return s })()
  const LUG = FBOLT.filter(p => p[1] < 0)
  const sump = fin([
    loft(skin), ...arms, ext(poly(shelf), -170, -100), cyl(9, 12, 'y', [...P(4, -76), -161.5]), ext(poly([...cut(208), ...CASE.slice(17).map(([x, y]): V2 => [x * 1.02, y && y - 0.6])]), 206, 212, 0.8), ext(poly([P(88, -77), ...cut(-104).slice(3, 11), P(-78, -77)]), -110, -103.5), ext(poly([P(43, -96), P(38, floorY(-122)), P(-16, floorY(-122)), P(-21, -96)]), -122, -109),
    // joint flange for the clutch housing, with the bolt lugs
    ...([1, -1] as const).map(k => ext(poly([...side(halfOf(FOUT, -1), k), ...side(halfOf(FIN, -1), k).reverse()]), -172, -159)), ...LUG.map(([x, y]) => cyl(11, 13, 'z', [x, y, -159])),
    ...[-0.2, -0.45, -0.8].map(flareRib),
    ...RIM.map(p => extY(poly(p), -9.5, -0.5)), box(39, 9, 15, [88.5, -5, -149]), box(33, 9, 15, [-86.5, -5, -147]), cyl(10, 9, 'y', [147, -5, -153]), box(24, 9, 12, [136, -5, -153]),
    // front wall: ribs, framed X, the round filter boss and the oil gallery rib running through it
    ...[66, 57, -30, -48, -66, -84].map(z => upRib(z, 1, z === -84 ? -24 : -10, floorY(z) * 0.86)), ...[148, 30, -44].map(z => upRib(z, -1, z === 148 ? -24 : -10, floorY(z) * 0.86)),
    // rear wall: an upright round rib below each of three flange bolts, and the drain plug's boss
    ...[66.6, -7.5, -80].map(z => bar([wallX(-24, z, -1) + 1, -24, z], [wallX(floorY(z) * 0.86, z, -1) + 1, floorY(z) * 0.86, z], 7, 7, 14)), cyl(11.5, 18, 'x', [DRAIN[0] + 9, DRAIN[1], DRAIN[2]]),
    // small boss that the lower ear of the driveshaft's heat cover is bolted to [E]
    bar([...lean(DIFF[0] * 1000 + 98.9, DIFF[1] * 1000 - 33), -75], [...lean(DIFF[0] * 1000 + 106, DIFF[1] * 1000 - 33), -75], 7.5, 8.5, 24),
    ...([[0, 1], [2, 3], [0, 2], [1, 3], [0, 3], [1, 2]] as const).map(([a, b]) => strut([XB[a][0] - 5, XB[a][1], XB[a][2]], [XB[b][0] - 5, XB[b][1], XB[b][2]], 6, 9, OUT)), ...XB.map(([x, y, z]) => cyl(11, 14, 'x', [x - 3.5, y, z])),
    strut(W(-88, 90), W(-88, 52), 7, 7, OUT), strut(W(-72, -14), W(-60, -100), 7, 7, OUT),
    lathe([[0.01, -18], [40, -18], [36, 0], [30, 0], [30, -2.5], [12, -2.5], [12, 0], [0.01, 0]], 'x', [0, 0, 0], 56).translate(8, 0, 0).rotateZ(-TILT).translate(...FB, 20), bar([88, -30, -14], [94, -4, -14], 10, 7, 18),
    // floor: four ribs across and two along at the chain end only, the flat pad, the double rib from it to the gearbox, and the oil way down from the filter
    ...[189, 153, 116, 80].map(z => strut([...P(z > 140 ? -43 : -60, -176.5), z], [...P(82, -176.5), z], 4.5, 4, DOWN)), ...[24, -19].map(x => strut([...P(x, -176.5), 188], [...P(x, -176.5), 56], 10, 3, DOWN)),
    extY(pad, P(0, -159)[1], P(0, -140)[1]), ...[5.5, 16.5].map(x => strut([...P(x, floorY(-30) + 0.5), -30], [...P(x, floorY(-122) + 0.5), -122], 5, 4.5, DOWN)), bar([...P(86, -112), 20], [...P(52, -152), 20], 20, 10, 24),
    // boss for the dipstick's tube on the front edge, open at the top [M, bottom view and tube drawing]; its height EST
    lathe([[3.6, -34], [6.4, -34], [10.2, -12], [10.2, 0], [6.9, 0], [6.4, -2.4], [4.7, -2.6], [4.7, -13], [3.6, -13], [3.6, -34]], 'y', [0, 0, 0], 32).rotateZ(-Math.atan2(DIP_OUT[0], DIP_OUT[1]) - TILT).translate(...lean(DIP_FOOT[0], DIP_FOOT[1]), DIP_FOOT[2]),
  ])
  sump.translate(0, -0.0004, 0) // the bead of liquid gasket between pan and block
  const panBolts = fin([
    // thirteen round the pan's flange, M6 but for the M8 at the front beside the gearbox; places from the manual's bottom view [M]
    ...PAN_BOLTS.flatMap(([x, z, m]) => bolt([x, -9.5, z], '-y', m)),
    cyl(10.6, 1.5, 'x', [DRAIN[0] - 0.75, DRAIN[1], DRAIN[2]]), cyl(11, 2.5, 'x', [DRAIN[0] - 2.75, DRAIN[1], DRAIN[2]]), cyl(9.8, 8, 'x', [DRAIN[0] - 8, DRAIN[1], DRAIN[2]], 9.4, 6), ...LUG.flatMap(([x, y]) => bolt([x, y, -152.5], 'z', 9)),
  ])
  const pickup = fin([lathe([[0.01, 0], [30, 0], [30, 6], [12, 16], [0.01, 16]], 'y', [15, -160, 100]), ...PICKUP])
  cast(block, (_, y, z, _x, ny, nz) => (ny > 0.9 && y > DK - 1) || (nz < -0.9 && z < -171)); cast(head, (_, y, _z, _x, ny) => Math.abs(ny) > 0.9 && (y < DK + 1 || y > DK + HEAD - 1)); cast(coverG); cast(chainCase, (x, y, z, _x, _y, nz) => nz > 0.9 && z > 211 && z < 218 && Math.hypot(x, y) < 35)
  cast(sump, (x, y, z, nx, _y, nz) => (nz < -0.9 && z < -171) || (nx > 0.9 && x > FB[0] + 7 && Math.hypot(y - FB[1], z - 20) < 42))
  return { tenBolts, liners, blockBolts, studs, coverBolts, caseBolts, panBolts, block, bridge, bridgeBolts, head, headBolts, portsIn, portsEx, cover: coverG, baffle, chainCase, sump, pickup }
}

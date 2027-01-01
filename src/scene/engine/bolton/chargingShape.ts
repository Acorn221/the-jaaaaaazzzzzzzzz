/** Shapes only, built on another thread (build.ts): nothing here may need the page. */
import * as THREE from 'three'
import { bar, bolt, box, circle, cyl, ext, hole, poly, rbox, type V2, type V3 } from '../../../geo/mech'
import { BELT } from '../dims'
import { fin, around, bearing, hex, link, scroll, thread, tub, turn, wedge } from './shapes'
import { SOCKET, TERMINAL } from './sockets'

export const [AX, AY] = BELT.alt, [CX, CY] = BELT.comp
// ---------------------------------------------------------------- alternator, about its own axis
// MANUAL: 75 A, slip rings 22.7 mm across, brushes 19.0 mm long, 52 mm front bearing (size of the fitting tool)
// DRAWING: twelve-pole claw rotor with a fan at each end, four through bolts, two ears in front and one behind; Fig. 24 gives 116 mm across
export const RO = 58, RI = 52, CLAW = 43, EAR: V2 = [-3, 70], PIVOT: V2 = [-51, -52]
export function alternator() {
  const cage = (z0: number, z1: number, plate: [number, number], bore: number) => { // slotted end housing
    const s = new THREE.Shape(); s.absarc(0, 0, 53, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, bore))
    for (const a of around(20, a => a)) { const q = (r: number, d: number): V2 => [r * Math.cos(a + d), r * Math.sin(a + d)]; s.holes.push(hole([q(33, -0.06), q(33, 0.06), q(47, 0.075), q(47, -0.075)])) }
    const up = plate[0] > z0, near = up ? z0 : z1, d = up ? 1 : -1, far = up ? plate[0] : plate[1], lo = Math.min(near, near + d * 9), hi = Math.max(near, near + d * 9), e = Math.min(far, far - d * 5), f = Math.max(far, far - d * 5)
    return [ext(s, plate[0], plate[1], 0.8), tub([[RO, lo], [RO, hi]], [[RI, lo], [RI, hi]]), tub(up ? [[RO, e], [RO - 1, f], [53, f + 5]] : [[53, e - 5], [RO - 1, e], [RO, f]], up ? [[RI, e], [RI, f], [48, f + 5]] : [[48, e - 5], [RI, e], [RI, f]]), ...around(24, a => wedge(RI, RO, a, 0.098, 0.098, Math.min(hi, f) - 1, Math.max(lo, e) + 1, 1))]
  }
  const ear = ([x, y]: V2, z0: number, z1: number, r = 10) => ext(link(x * 0.78, y * 0.78, 13, x, y, r, [[x, y, 4.4]]), z0, z1, 1)
  const [sx, sy] = SOCKET.alternator.at, [tx, ty, tz] = TERMINAL.alternatorB.at
  const bolts = around(4, a => [55 * Math.cos(a), 55 * Math.sin(a)] as V2, 0.35)
  const wave = (z: number, d: number, ph: number) => { // end turns of one phase
    const p: V3[] = around(96, (a, i) => { const w = Math.sin((i / 96) * Math.PI * 2 * 12 + ph); return [(49 + w * 1.6) * Math.cos(a), (49 + w * 1.6) * Math.sin(a), z + d * (6 + 5 * w)] })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), true), 144, 1.7, 3, true)
  }
  const arc = (z: number, r0: number, r1: number) => { const s = new THREE.Shape(), a = -2.75, b = -0.3; s.absarc(0, 0, r1, a, b, false); s.absarc(0, 0, r0, b, a, true); s.closePath(); return ext(s, z, z + 2.2) }
  const claws = (side: 1 | -1) => { const z = 151 + side * 23, e = 151 - side * 20; return [turnDisc(z, side), ...around(6, a => wedge(34, CLAW, a, 0.37, 0.12, z, e, 6), side > 0 ? 0 : Math.PI / 6)] }
  const turnDisc = (z: number, side: number) => turn([[36, Math.min(z, z - side * 9)], [36, Math.max(z, z - side * 9)]])
  const fan = (z: number, d: 1 | -1) => [turn([[41, Math.min(z, z + d * 1.4)], [41, Math.max(z, z + d * 1.4)]]), ...around(11, (a, i) => box(15, 1.4, 8, [32, 0, z + d * 5]).rotateZ(0.0001).applyMatrix4(new THREE.Matrix4().makeRotationZ(a + (i % 3) * 0.05)).translate(-5 * Math.sin(a), 5 * Math.cos(a), 0))]
  const brush = (z: number) => box(6, 19, 4.6, [0, 11.5 + 9.5, z])
  return {
    shell: fin([...cage(168, 201, [201, 206], 26), ...cage(97, 134, [92, 97], 15), tub([[31, 186], [31, 206]], [[26, 186], [26, 206]]), tub([[17, 92], [17, 108]], [[13, 92], [13, 108]]),
      ear(EAR, 186, 200), ear(PIVOT, 188, 204), ear(PIVOT, 100, 116), ...bolts.map(([x, y]) => cyl(5, 34, 'z', [x, y, 188])), ...bolts.map(([x, y]) => cyl(5, 34, 'z', [x, y, 114])),
      rbox(58, 32, 12, 4, [4, 26, 87]), rbox(26, 18, 12, 3, [sx - AX, sy - AY, 86]), box(14, 30, 8, [tx - AX, 12, 88])]),
    lam: fin([tub([[56, 134], [56, 168]], [[47, 134], [47, 168]]), ...around(36, a => wedge(CLAW + 0.6, 47.5, a, 0.05, 0.05, 134, 168, 1))]),
    winding: fin([...[0, 2.09, 4.19].flatMap(p => [wave(134, -1, p), wave(168, 1, p)]), ...around(36, a => wedge(44.6, 47, a + Math.PI / 36, 0.032, 0.032, 130, 172, 1))]),
    // seen only once the housing is open
    races: fin([...bearing(10, 26, 188, 203), ...bearing(6, 13, 93, 104)]),
    steel: fin([...bolts.flatMap(([x, y]) => bolt([x, y, 206], 'z', 6)), thread(3, 0, 16, 1).rotateX(-Math.PI / 2).translate(tx - AX, ty - AY, tz + 14), ...bolt([tx - AX, ty - AY, tz + 8], '-z', 6),
      arc(106, 24, 45), arc(114, 24, 45), ...around(6, (_, i) => { const a = -2.5 + i * 0.39; return cyl(4.4, 6, 'z', [36 * Math.cos(a), 36 * Math.sin(a), i % 2 ? 118 : 110]) })]),
    dark: fin([cyl(8, 8, 'z', [tx - AX, ty - AY, 86], 9), ...[111, 119].map(z => brush(z).rotateZ(0.35)), box(12, 30, 18, [0, 34, 115]).rotateZ(0.35)]),
    rotor: fin([...claws(1), ...claws(-1), ...fan(174, 1), ...fan(128, -1), cyl(10, 70, 'z', [0, 0, 187]), cyl(8, 90, 'z', [0, 0, 138]), cyl(6, 16, 'z', [0, 0, 99])]),
    copper: fin([tub([[33, 142], [33, 160]], [[18, 142], [18, 160]]), ...[111, 119].map(z => tub([[11.35, z - 2.6], [11.35, z + 2.6]], [[8, z - 2.6], [8, z + 2.6]]))]),
    // DRAWING: slotted top bracket with a long adjusting bolt, pivot bolt below. Shapes EST
    bracket: fin([ext(link(86, 224, 13, 164, 247, 9, [[86, 224, 4.5]]), 201, 207, 1), box(26, 26, 44, [82, 224, 180]), box(14, 16, 22, [170, 250, 208]), box(46, 20, 34, [82, 126, 158])].map(g => g.translate(-AX, -AY, 0))),
    fixings: fin([...bolt([152, 244, 207], 'z', 8), ...bolt([86, 224, 207], 'z', 8), bar([92, 238, 215], [176, 256, 215], 3.4), bar([170, 254.7, 215], [177, 256.2, 215], 6.5, 6.5, 6), cyl(5, 112, 'z', [104, 122, 150]), ...bolt([104, 122, 205], 'z', 10)].map(g => g.translate(-AX, -AY, 0))),
  }
}
/** DRAWING: plain cupped pulley held by a large locknut. */
export const altPulley = () => fin([tub([[27, -12], [30, -12], [30, -10.6], [27, -10.4], ...[-9, -6, -3, 0, 3, 6].flatMap((z): V2[] => [[25.4, z], [27, z + 1.5]]), [27, 10.4], [30, 10.6], [30, 12]], [[10, -12], [10, 2], [21, 3], [22, 12]]), hex(24, 12, [0, 0, 8]), cyl(8, 24, 'z', [0, 0, 6])])


// ---------------------------------------------------------------- compressor, about its own axis
// MANUAL: scroll type; 0.35-0.65 mm between pulley and pressure plate; four 8 x 1.25 mm mounting bolts, two 6 x 1.0 mm pipe bolts
// DRAWING: bolted front head, four cross tubes for the mounting bolts, ports on top, three-armed pressure plate. Scroll sizes EST
export const BASE = 2.55, WALL = 4, THROW = Math.PI * BASE - WALL
export function compressor() {
  const lugs: [number, number][] = [[62, 172], [62, 92], [-62, 172], [-62, 92]], ring = around(7, a => [53 * Math.cos(a), 53 * Math.sin(a)] as V2, 0.3)
  const [kx, ky] = SOCKET.compressorClutch.at
  return {
    shell: fin([
      tub([[47, 66], [51, 70], [51, 152]], [[0.02, 66], [0.02, 73], [46, 73], [46, 152]]), tub([[56, 152], [56, 162], [44, 176], [30, 186], [17, 188], [15, 190], [15, 238]], [[46, 152], [46, 158], [36, 172], [22, 182], [10.5, 184], [10.5, 238]]),
      ...ring.map(([x, y]) => cyl(8, 18, 'z', [x, y, 154])), ...around(9, a => box(26, 4, 22, [38, 0, 172]).rotateZ(a)), tub([[53, 92], [53, 98]], [[50, 92], [50, 98]]),
      ...lugs.flatMap(([y, z]) => [cyl(9.5, 96, 'x', [-6, y, z]), box(40, 18, 14, [-6, y * 0.82, z])]), rbox(46, 26, 58, 6, [2, 52, 128]), rbox(14, 24, 12, 3, [kx - CX, ky - CY - 20, 178]),
    ]),
    bolts: fin([...ring.flatMap(([x, y]) => bolt([x, y, 163], 'z', 5)), ...lugs.flatMap(([y, z]) => bolt([42, y, z], 'x', 8)), ...[114, 144].flatMap(z => bolt([14, 72, z], 'y', 6)), hex(17, 9, [-30, 0, 62]), cyl(5, 10, 'z', [-30, 0, 55])]),
    blocks: fin([...[112, 142].flatMap(z => [rbox(40, 7, 18, 3, [6, 68, z]), cyl(8, 14, 'y', [-4, 74, z])])]),
    // pipes to the condenser and evaporator leave from the top blocks; routes EST
    steel: fin([cyl(9, 60, 'z', [0, 0, 208]), turn([[16, 164], [16, 180]]), ...bearing(9, 22, 170, 181).slice(0), ...bearing(15, 22, 218, 235), cyl(9, 12, 'z', [THROW, 0, 162])]),
    fixed: fin([scroll(BASE, WALL, 2.4, 16.2, 82, 112), turn([[45, 76], [45, 82]]), box(16, 5, 1.2, [6, 0, 75])]),
    orbit: fin([scroll(BASE, WALL, 2.4, 15.2, 83, 113).rotateZ(Math.PI), turn([[41, 113], [41, 120]]), tub([[18, 120], [18, 134]], [[13, 120], [13, 134]])]),
    coil: fin([tub([[39, 212], [39, 236]], [[27, 212], [27, 236]])]), can: fin([tub([[40.5, 208], [40.5, 212]], [[16, 208], [16, 212]]), ...around(3, a => cyl(2.5, 24, 'z', [21 * Math.cos(a), 21 * Math.sin(a), 198]), 0.5)]),
    // pressure plate and hub: 0.5 mm clear of the pulley face
    plate: fin([ext((() => { const s = new THREE.Shape(); s.absarc(0, 0, 44, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, 24)); return s })(), 244.5, 248, 0.4),
      // three-lobed hub with a rivet in each lobe
      ext(poly(around(72, (a): V2 => { const r = 17 + 21 * ((1 + Math.cos(3 * a)) / 2) ** 2.2; return [r * Math.cos(a), r * Math.sin(a)] })), 248.3, 251, 0.5), ...around(3, a => cyl(3.6, 3, 'z', [33, 0, 252]).rotateZ(a)), cyl(12, 3, 'z', [0, 0, 252]), hex(14, 8, [0, 0, 255])]),
  }
}
/** DRAWING: ribbed clutch pulley with a slotted friction face, on its own bearing. */
export const compPulley = () => {
  const s = new THREE.Shape(); s.absarc(0, 0, 50, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, 22))
  for (const [r, off] of [[32, 0], [39, 0.5]]) for (const a of around(6, a => a, off)) { const p = new THREE.Path(); p.absarc(0, 0, r + 1.2, a - 0.38, a + 0.38, false); p.absarc(0, 0, r - 1.2, a + 0.38, a - 0.38, true); p.closePath(); s.holes.push(p) }
  return fin([ext(s, 8, 12), tub([[52, -12], [55, -12], [55, -10.6], [52, -10.4], ...[-9, -6, -3, 0, 3, 6].flatMap((z): V2[] => [[50.4, z], [52, z + 1.5]]), [52, 10.4], [55, 10.6], [55, 12]], [[41.5, -12], [41.5, 12]]), tub([[25.5, -14], [25.5, 10]], [[22, -14], [22, 10]])])
}

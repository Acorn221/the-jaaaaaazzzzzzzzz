/** Shapes of the parts in ancillaries.tsx. They are worked out on another thread (perf/builders.ts), so nothing imported here may need the page. */
import * as THREE from 'three'
import { ENGINE_AT } from '../../data/layout'
import { bar, box, clamp, circle, cyl, ext, extY, fin, hole, lathe, loop, poly, rbox, ribbon, strut, tube, vtube, type V2, type V3 } from '../../geo/mech'
import { altPulley, compPulley } from './bolton/chargingShape'
import { pumpPulley, pumpPulleyBolts } from './bolton/coolingShape'
import { hose } from './bolton/shapes'
import { dipstick } from './dipstickShape'
import { BELT, CX, CZ, DK, VZ, up } from './dims'
import { badgeGeo as makeBadge, coverGeo, labelGeo, nutPlaces, SIDE } from './intakeCover'
import { shieldGeo, stain } from './shieldShape'

export const PZ = 232
/** Puts a piece of the PCV valve, drawn from the origin along x, on the breather cover's face, which leans back with the block. */
const pcv = (g: THREE.BufferGeometry) => g.rotateZ(Math.atan2(up(1, 0)[1], up(1, 0)[0])).translate(...up(72.5, 155), -136)
export const ring5 = [BELT.crank, BELT.idler, BELT.alt, BELT.pump, BELT.comp] as const, SGN = [1, -1, 1, -1, 1] as const
const beltPath = loop(ring5.map(([x, y, r], i) => ({ x, y, r, s: SGN[i] })))
const REPS = Math.round(beltPath.total / ((4 * Math.PI * BELT.crank[2]) / 40))

function beltGeo() {
  const p: number[] = [], uv: number[] = [], ix: number[] = []
  // stations every 4 degrees round the pulleys and only at the ends of the straight runs
  const st = [0], fine = 4000; let last = beltPath.at(0)[2], prev = last
  const turned = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
  for (let i = 1; i < fine; i++) { const a = beltPath.at((i / fine) * beltPath.total)[2]; if (turned(a, prev) > 1e-6 && turned(prev, last) < 1e-6 && i - 1 > st[st.length - 1] * fine) st.push((i - 1) / fine); else if (turned(a, last) >= 0.07) { st.push(i / fine); last = a } prev = a }
  st.push(1); const n = st.length - 1
  // profile corners: (offset from the pulley surface, z)
  const c: V2[] = [[0, -10], [4, -10], [4, 10], [0, 10], [0, -10]]
  for (let f = 0; f < 4; f++) for (let i = 0; i <= n; i++) {
    const s = st[i] * beltPath.total, [x, y, a] = beltPath.at(i === n ? 0 : s)
    for (const e of [0, 1]) { const [o, z] = c[f + e]; p.push((x - Math.sin(a) * o) * 0.001, (y + Math.cos(a) * o) * 0.001, (PZ + z) * 0.001); uv.push(st[i] * REPS, e) }
    if (i < n) { const b = (f * (n + 1) + i) * 2; ix.push(b, b + 1, b + 2, b + 1, b + 3, b + 2) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Crank pulley: a near-solid torsional damper, concentric rings with small oval windows, on a hexagon boss [Fig. 2, belt drawing]. */
function crankPulley() {
  const r = BELT.crank[2], s = new THREE.Shape(); s.absarc(0, 0, 57, 0, Math.PI * 2, false); s.holes.push(circle(0, 0, 17.4))
  for (let i = 0; i < 4; i++) { const p = new THREE.Path(), a = (i / 4) * Math.PI * 2 + 0.4; p.absellipse(41 * Math.cos(a), 41 * Math.sin(a), 6, 11, 0, Math.PI * 2, true, a); s.holes.push(p) }
  const rim: V2[] = [[62, -12], [r + 3, -12], [r + 3, -10.6], [r, -10.4]]
  for (let i = -9; i < 10; i += 3) rim.push([r - 1.6, i], [r, i + 1.5])
  rim.push([r, 10.4], [r + 3, 10.6], [r + 3, 11], [r + 1, 12], [70, 12], [68, 10.5], [62, 10.5], [62, -12])
  return fin([ext(s, -5, 3, 0.6), lathe(rim, 'z', [0, 0, 0], 72), lathe([[54, -11], [60, -11], [60, 8.5], [58.5, 9.5], [55.5, 9.5], [54, 8.5], [54, -11]], 'z', [0, 0, 0], 72), // inner ring, a dark gap where the rubber sits
    lathe([[24, 0], [30, 0], [29, 7], [25, 7], [24, 0]], 'z'), ext(poly(Array.from({ length: 6 }, (_, i): V2 => [23 * Math.sin((i * Math.PI) / 3), 23 * Math.cos((i * Math.PI) / 3)]), [circle(0, 0, 17.4)]), 1.5, 12.5, 0.8), lathe([[0.01, 14.5], [18, 14.5], [19, 13.5], [19, 12], [0.01, 12]], 'z'), cyl(10.5, 9, 'z', [0, 0, 18], 10, 6)])
}
/** Smooth closed idler roller with its dished cap and bolt [belt drawing]. */
const idlerPulley = () => { const r = BELT.idler[2]; return fin([lathe([[14, -11], [r - 2, -12], [r, -10], [r, 10], [r - 2, 12], [r - 11, 12], [r - 13, 10], [r - 13, 7], [19, 6], [14, 6]], 'z', [0, 0, 0], 64), lathe([[19, 7], [21.5, 9.5], [20.5, 10.5], [10, 7.5], [0.01, 7.5]], 'z'), cyl(9.5, 1.6, 'z', [0, 0, 8.5]), cyl(7, 7, 'z', [0, 0, 12], 6.7, 6)]) }

const [PINX, PINY] = up(CX + 98, DK + 42.5), [PEXX, PEXY] = up(CX - 98, DK + 37)
const PLEN: V2 = [4, 467] // plenum axis [P2]

/** Car position in metres to powertrain millimetres, so joints with the chassis hold if the engine moves. */
const car = (x: number, y: number, z: number): V3 => [(x - ENGINE_AT[0]) * 1000, (y - ENGINE_AT[1]) * 1000, (z - ENGINE_AT[2]) * 1000]

export function buildAncillaries() {
  const TOP: V3[] = [[...up(66, DK + 52), -192], [...up(68, DK + 52), -212], [82, 256, -250], [68, 240, -340], car(1.44, 0.6, -0.31), car(1.52, 0.603, -0.334), car(1.585, 0.62, -0.342)]
  const LOW: V3[] = [[108, 36, 136], [121, 27, 100], [136, 20, 62], [158, -2, 24], [202, -20, 16], car(1.62, 0.335, 0.16)]
  const [ox, oy] = up(66, DK + 52), PIPE: V3[] = [[ox, oy - 17, -190], [ox + 5, oy - 36, -190], [76, 216, -185], [97, 209, -150], [98, 204, -60], [92, 168, 20], [90, 122, 74], [104, 92, 140]] // coolant connecting pipe across the front [P1, M]
  // intake pipes, webs and lips are one black plastic moulding [cover photo, bay photo]; outermost point 198 mm ahead of the crank [P2]
  // From the ports they lean towards the gearbox until the front bend and stay upright from there [SIDE, photos]; where exactly they lean is EST
  const RUN = (z: number): V3[] => { const q = z - VZ + SIDE; return [[PINX, PINY, z - VZ], [PINX + 32, PINY + 5, z - VZ + SIDE * 0.3], [158, 284, z - VZ + SIDE * 0.82], [177, 322, q], [168, 358, q], [147, 378, q], [122, 387, q], [84, 406, q - 3], [30, 440, q - 6]] }
  const sm = (a: number, b: number, t: number) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k) }
  const runner = (z: number) => vtube(RUN(z), t => 15.5 + sm(0.04, 0.2, t) - sm(0.6, 0.66, t), 80, 26)
  const lipAt = (g: THREE.BufferGeometry, z: number) => g.rotateZ(0.87).translate(155.5, 372.5, z)
  const lip = (z: number) => lipAt(lathe([[14, 0], [29.4, 0], [30.2, 1.2], [29, 13], [28.4, 13.4], [28.4, 14.4], [28.9, 15], [28.6, 19], [27.4, 20], [21, 20], [21, 26], [14, 26], [14, 0]], 'y', [0, 0, 0], 56), z - VZ + SIDE)
  const cuff = (z: number) => lipAt(lathe([[20.8, 20], [27.6, 20], [25.4, 27], [20.5, 38], [17, 40]], 'y', [0, 0, 0], 28), z - VZ + SIDE) // dark rubber that closes the gap under the engine cover's arch [photo]; its shape behind the edge is EST
  const ZL = CZ[3] - VZ + SIDE, ZR = CZ[0] - VZ, gaps = [0, 1, 2].map(i => (CZ[i] + CZ[i + 1]) / 2 - VZ + SIDE)
  const plenum = lathe([[0.01, 88], [29, 88], [29, -150], [25, -165], [25, -205], [31, -205], [31, -182], [33, -172], [33, 92], [22, 122], [0.01, 126]], 'z', [PLEN[0], PLEN[1], 0]) // hollow, with an open neck for the throttle body
  // exhaust: catalyst runs back and down from the head [P2], reaching into the pocket in the bulkhead
  // Under the shield there are only pipes and the collector: Honda's Fig. 24 has the catalyst under the floor.
  const ca: V3 = [-206, 236, 0], cb: V3 = [-253, 116, -95] // collector, then its lower flange at (-273, 69, -110), where chassis/Exhaust.tsx starts [side view: Fig. 24, 0.777 mm per pixel on the rod length; its lean to the car's left is INFERRED, to pass the steering motor]
  const exR = (z: number) => tube([[PEXX, PEXY, z + VZ], [PEXX - 16, PEXY - 1, z + VZ], [-158, 246, z * 0.62 + 6], [-190, 246, z * 0.24 + 6], [ca[0] - 6, ca[1] - 14, z * 0.1 + 6]], 14.5, 40, 18)
  const mid = (t: number): V3 => [ca[0] + (cb[0] - ca[0]) * t, ca[1] + (cb[1] - ca[1]) * t, ca[2] + (cb[2] - ca[2]) * t]
  // air cleaner as in the photos of a fitting sheet for the 1.4 i-DSI of 2007 to 10/2008, and the bay photo: ribbed chamber beside the throttle, bellows neck, then the filter box ahead of it with two
  // spring clips and a ribbed wedge on the engine side. Sizes scaled on the 370 mm cover, good to about 1.5 cm; heights set by the bonnet.
  const RZ: V2 = [-412, -306], BZ: V2 = [-424, -288], WZ: V2 = [-276, -210], NZ = -360
  const AF = car(1.706, 0, 0)[0] // front edge, just behind the slam panel and the parked bonnet stay
  const split = (x: number) => 356 - 0.17 * (x - 96), top = (x: number) => (x < 225 ? 452 - 0.495 * (x - 120) : 400 - 0.64 * (x - 225)), INLET = car(1.592, 0.68, -0.345) // open end of the inlet stub, facing outboard [M, air cleaner page]; the bellows in bay/ slip over it
  const bellows: V2[] = [[33, 0], [41.5, 0.5], [43, 2], [43, 11], [41.5, 12.5], [35, 13]]; for (let i = 0; i < 4; i++) bellows.push([39.5, 15 + i * 7], [39.5, 17.5 + i * 7], [35, 19 + i * 7], [35, 20.5 + i * 7]); bellows.push([35, 44]) // broad collar, then the ribs [fitting sheet for the 2007 to 10/2008 car]
  const neck = (g: THREE.BufferGeometry) => g.rotateZ(-Math.PI / 2 - 0.48).translate(44, 455, NZ)
  const wedge = (() => { // plan is a triangle with its long side against the box; the top falls with the box lid
    const g = extY(poly([[128, WZ[0]], [AF - 9, WZ[0]], [AF - 9, WZ[1]], [AF - 66, WZ[1]]]), 288, 330), p = g.attributes.position
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 300) p.setY(i, top(p.getX(i)) - 34)
    g.computeVertexNormals(); return g
  })()
  const T: V2 = PLEN, T0 = PLEN
  return {
    manifold: fin([...CZ.map(runner), plenum, ...CZ.map(lip), ...CZ.map(z => rbox(40, 42, 8, 8).rotateY(Math.PI / 2).rotateZ(5 * Math.PI / 180).translate(PINX + 6, PINY + 0.5, z - VZ)), box(9, 14, 280, [PINX + 6, PINY + 1, -VZ]),
      ribbon(RUN(0), 0.05, 0.4, ZL - 24, ZR + 24, 4), ...CZ.map(z => ribbon(RUN(0), 0.39, 0.56, z - VZ + SIDE - 24, z - VZ + SIDE + 24, 4)), ...gaps.flatMap(z => [-13, 13].map(o => ribbon(RUN(0), 0.39, 0.43, z + o - 5, z + o + 5, 4))),
      ...CZ.flatMap(z => [-24, 22].map(o => ribbon(RUN(0), 0.2, 0.56, z - VZ + SIDE + o, z - VZ + SIDE + o + 2, 10))), ...gaps.map(z => ribbon(RUN(0), 0.385, 0.395, z - 17, z + 17, 10))]), // slim pipes with a rimmed web on each side, joined across the gaps [2008 photo]
    fillers: fin(gaps.map(z => lipAt(rbox(17, 52, 21, 3).translate(-3, -8, 0), z))),
    clips: fin([-318, -394].flatMap(z => [box(2, 34, 11, [AF + 0.7, split(AF) + 4, z]), box(12, 2, 11, [AF - 5, split(AF) + 21, z]), box(8, 2, 11, [AF - 2.5, split(AF) - 12, z]), cyl(1.5, 14, 'z', [AF + 0.4, split(AF) - 12, z])])), cover: coverGeo(), badge: makeBadge(), label: labelGeo(), coverCaps: fin(nutPlaces().flatMap(c => [lathe([[11, 0], [11, 1.6], [4, 1.8], [4, 13], [3.2, 14], [0.01, 14]], 'y', [0, 0, 0], 28), lathe([[7.4, 1.6], [7.4, 3], [0.01, 3.2]], 'y', [0, 0, 0], 28), cyl(5.6, 7, 'y', [0, 6, 0], 5.6, 6)].map(g => g.rotateZ(c.tilt).translate(c.x, c.y, c.z)))),
    airbox: fin([
      ext(poly([[-64, 416], [-64, 486], [-46, 501], [30, 501], [45, 488], [45, 420], [34, 408], [-52, 408]]), RZ[0], RZ[1], 8), ...[-386, -359, -332].flatMap(z => [bar([-50, 500, z], [30, 500, z], 5, 5, 12), bar([30, 500, z], [45, 487, z], 5, 5, 12), bar([45, 487, z], [45, 474, z], 5, 4, 12)]), box(60, 40, 50, [-10, 392, NZ]), lathe([[31.6, -308], [36, -308], [36, -288], [34.5, -286], [31.6, -286], [31.6, -308]], 'z', [T0[0], T0[1], 0], 40), // chamber
      neck(lathe([[36, 42], [40, 44], [40, 50], [37, 52], [43, 72], [42, 84], [34, 92], [0.01, 95]], 'y', [0, 0, 0], 40)),
      ext(poly([[96, split(96)], [96, 440], [104, 452], [120, 452], [225, 400], [AF - 31, top(AF - 31)], [AF - 14, top(AF - 14)], [AF - 8, top(AF - 14) - 7], [AF - 8, split(AF - 8)]]), BZ[0], BZ[1], 7), // lid
      ext(poly([[88, split(88) - 9], [88, split(88)], [AF, split(AF)], [AF, split(AF) - 9]]), BZ[0] - 9, BZ[1] + 9, 2), ext(poly([[98, 300], [98, split(98) - 6], [AF - 12, split(AF - 12) - 6], [AF - 12, 306], [AF - 20, 296], [110, 292]]), BZ[0] + 4, BZ[1] - 4, 5), // joint and tray
      ...[-400, -378, -356, -334, -312].flatMap(z => [bar([134, 445, z], [225, 400, z], 5, 5, 12), bar([225, 400, z], [AF - 25, top(AF - 25), z], 5, 5, 12), ...([[134, 445], [AF - 25, top(AF - 25)]] as V2[]).map(([x, y]) => new THREE.SphereGeometry(5, 12, 8).translate(x, y, z))]),
      wedge, ...[-264, -244, -224].map((z, i) => { const x0 = 156 + i * 46; return bar([x0, top(x0) - 34, z], [AF - 17, top(AF - 17) - 34, z], 4.5, 4.5, 12) }), box(AF - 136, 30, 24, [(AF + 112) / 2, 304, -282]),
      cyl(9.5, 3, 'x', [-65, 446, -330]), cyl(7.5, 6, 'x', [-69, 446, -330]), // cap in the hole for the automatic's air temperature sensor [PARTS LIST: 17214-PWE-G00]; place EST
      lathe([[27, 0], [30, 0], [30, BZ[0] + 8 - INLET[2]], [27, BZ[0] + 8 - INLET[2]], [27, 0]], 'z', INLET, 40)]),
    neck: fin([neck(lathe(bellows, 'y', [0, 0, 0], 40))]),
    ducts: fin([lathe([[28.6, -267], [31.5, -267], [31.5, -292], [28.6, -292], [28.6, -267]], 'z', [T[0], T[1], 0], 40), ...[0, 1, 2, 3].map(i => lathe([[31, -2.5], [35, 0], [31, 2.5]], 'z', [T[0], T[1], -271 - i * 5], 28))]),
    exMan: stain(fin([...CZ.map(exR), ...CZ.map(z => rbox(40, 40, 9, 8).rotateY(Math.PI / 2).rotateZ(5 * Math.PI / 180).translate(PEXX - 5, PEXY, z + VZ)),
      bar(mid(-0.02), mid(0.3), 33, 33, 36), bar(mid(0.3), mid(0.8), 33, 22, 36),
      tube([mid(0.78), cb, [-262, 95, -104], [-272, 71, -109.8]], 21, 40, 22)])),
    shieldBits: fin([bar([-238, 104, -98], [-216, 88, -84], 5, 5, 12), bar([-216, 88, -84], [-196, 72, 26], 5, 5, 12), bar([-196, 72, 26], [-150, 70, 26], 7, 7, 12)]), // stay from the collector's flange to the block [Fig. 24]
    shield: shieldGeo(),
    // EGR valve on the chain end of the head [M]; position [P2]
    pumpBolts: pumpPulleyBolts(),
    // both end where the radiator hoses in Chassis.tsx begin
    hoses: fin([hose(TOP, 16, 20), hose(LOW, 15, 20)]), pipe: fin([hose(PIPE, 10.5)]),
    // PCV valve. PHOTO: bare L13A1 from 2007, a yellow plastic valve in a black grommet, high on the breather cover of the block's front, at its gearbox end. UK parts list: valve 17130-PWA-003, grommet 11855-P72-000, two tubes.
    // That its hose goes to the intake manifold is from our manual; the hose's path, its end low at the manifold's gearbox end and its clips are EST
    pcvValve: fin([cyl(7.6, 9, 'x', [9.5, 0, 0], 7.6, 24), cyl(6, 12, 'x', [19, 0, 0], 6, 20), cyl(4.4, 12, 'x', [30, 0, 0], 4.4, 16)].map(pcv)),
    pcvGrommet: fin([pcv(lathe([[6, 0], [12.5, 0], [12.5, 3.5], [10.5, 5.5], [7.9, 5.5], [6, 0]], 'x', [0, 0, 0], 28))]),
    pcvHose: fin([hose([[...up(98, 155), -136], [...up(108, 155), -136], [102, 172, -134], [95, 184, -130], [84, 198, -127], [81.5, 212, -126], [90, 224, -128], [102, 236, -130]], 6.2, 12)]),
    breather: fin([hose([[...up(CX + 30, DK + 170.6), -178], [...up(CX + 30, DK + 170.6), -192], [9, 384, -207], [6, 410, -210], [4, 442, -197]], 8.6, 14), ...CZ.map(cuff)]), // from the valve cover's outlet at the gearbox end [photo] to the plenum's neck; its path is EST
    clamps: fin([...clamp(TOP, 0.055, 16), ...clamp(LOW, 0.04, 15)]), pipeClamps: fin([...clamp(PIPE, 0.075, 10.5), ...clamp(PIPE, 0.95, 10.5)]),
    // starter on the front of the engine, meshing with the flywheel ring gear [P1]
    dip: dipstick(),
    belt: beltGeo(), pulleys: [crankPulley(), idlerPulley(), altPulley(), pumpPulley(), compPulley()],
  }
}


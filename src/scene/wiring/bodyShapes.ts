/**
 * Fuse boxes, battery cables, control unit and the front harness, fixed to the body. Car axes, millimetres until packed.
 * Under the bonnet: fuse numbers, ratings, layout and relay names MANUAL ("Fuse to Components Index", "Relay and Control Unit Locations"); the block sizes agree with
 * Honda's parts list for this car. Inside: see underDash and controlUnit, both LIKELY only.
 * Sizes are DRAWING, scaled on the 10.9 mm mini blade fuse. Heights, cable routes and earth points are EST after the harness drawings.
 * Runs on the building thread (perf/builders.ts), so nothing here may need the page.
 */
import * as THREE from 'three'
import { cyl, type V2, type V3 } from '../../geo/mech'
import { ENGINE_AT } from '../../data/layout'
import { BAY } from '../bay/layout'
import { SOCKET, TERMINAL, type Socket } from '../engine/bolton/sockets'
import { BATTERY, DASHBOX, ECU, FUSEBOX, GROMMET } from './anchors'
import { band, blade, conduit, FUSE, note, pack, plug, ring, slab, socket, stand, taped, tint, ways, wire } from './kit'

type G = THREE.BufferGeometry
const mm = (v: V3): V3 => [v[0] * 1000, v[1] * 1000, v[2] * 1000], add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const BOX = '#1f2225', TRAY = '#33373c', RELAY = '#2a2c30', prism = (p: V2[], y0: number, y1: number, holes: V2[][] = []) => {
  const s = new THREE.Shape(p.map(q => new THREE.Vector2(q[0], -q[1]))); holes.forEach(h => s.holes.push(new THREE.Path(h.map(q => new THREE.Vector2(q[0], -q[1])))))
  return new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, y0, 0)
}

/** Under-bonnet box. Local x, z follow the drawing (right, down), y up; the open top is at y 0. */
function underHood() {
  const K = 0.19, X = (p: number) => (p - 722) * K, Y = (p: number) => (p - 288) * K, at = (p: V2[]): V2[] => p.map(([x, y]) => [X(x), Y(y)])
  const outer = at([[306, 205], [330, 190], [1058, 50], [1130, 54], [1141, 72], [1141, 505], [1128, 522], [1058, 527], [330, 385], [306, 370]])
  const inner = at([[338, 212], [350, 200], [1062, 62], [1120, 62], [1130, 72], [1130, 500], [1120, 514], [1040, 514], [350, 375], [338, 366]])
  const p: G[] = [], m: G[] = [], c = (g: G, h: string) => p.push(tint(g, h))
  c(prism(outer, -52, -4, [inner]), BOX); c(prism(outer, -54, -52), BOX); c(prism(inner, -26, -22), TRAY)
  const block = (x: number, y: number, w: number, h: number, top: number, hex: string) => c(slab(w * K, h * K, -22, top, 1, X(x), Y(y)), hex)
  // relays: headlamp, compressor clutch, condenser fan, horn, radiator fan; then the load detector
  for (const [x, y] of [[606, 227], [505, 334], [599, 349], [693, 371], [785, 389]]) { block(x, y, 84, 116, -1, RELAY); c(slab(9, 5, -1.2, -0.7, 1, X(x), Y(y)), '#c9ccca') }
  block(973, 180, 117, 160, -4, '#3b4046')
  for (const [n, a, x, y] of [[7, 30, 419, 222], [10, 20, 419, 257], [9, 10, 419, 290], [8, 15, 419, 324], [11, 30, 419, 358], [16, 15, 957, 384], [15, 30, 957, 418], [14, 10, 957, 452]]) { void n; p.push(...blade(a, X(x), Y(y), 'x').map(g => g.translate(0, -19, 0))) }
  for (const x of [487, 520]) p.push(...blade(20, X(x), Y(238), 'z').map(g => g.translate(0, -19, 0))) // 12 and 13, headlamps
  for (const [x, y] of [[703, 268], [777, 268], [996, 315]]) { c(slab(12, 13, -22, -5, 1, X(x), Y(y)), FUSE[40]); c(slab(8.5, 9.5, -5.2, -4.6, 1, X(x), Y(y)), '#cfe6d2') } // 5, 6, 4: 40 A cartridges
  // bolted main fuses: 3 (50 A), 2 (40 A), 1 (80 A), and the three output studs
  for (const [a, x, y, v] of [[50, 783, 181, 0], [40, 875, 345, 1], [80, 1081, 255, 1]] as const) {
    c(v ? slab(14, 20.5, -20, -3, 1.4, X(x), Y(y)) : slab(20.5, 14, -20, -3, 1.4, X(x), Y(y)), FUSE[a])
    for (const s of [-1, 1]) { const u = X(x) + (v ? 0 : s * 17), w = Y(y) + (v ? s * 17 : 0); m.push(tint(slab(11.5, 11.5, -19, -17.5, 1, u, w), '#c2a86a'), tint(cyl(4.2, 4, 'y', [u, -15.5, w], 4.2, 18), '#c9cdd0'), tint(new THREE.BoxGeometry(5, 0.6, 1).translate(u, -13.4, w), '#30343a')) }
  }
  for (const y of [97, 410, 478]) { m.push(tint(slab(11.5, 11, -19, -17.5, 1, X(1086), Y(y)), '#c2a86a'), tint(cyl(4.2, 4, 'y', [X(1086), -15.5, Y(y)], 4.2, 18), '#c9cdd0')) }
  // lid: plain black with a small blue-green sticker [PHOTO, Gd3engine.jpg], and its latches
  const lid = [tint(prism(outer.map(([x, y]): V2 => [x * 1.025, y * 1.04]), -6, 12, [outer.map(([x, y]): V2 => [x * 1.004, y * 1.006])]), BOX), tint(prism(outer.map(([x, y]): V2 => [x * 1.025, y * 1.04]), 12, 14), BOX),
    tint(prism(outer.map(([x, y]): V2 => [x * 0.86 + 1, y * 0.8]), 14, 15.4), BOX), tint(slab(26, 7, 15.4, 15.6, 1, 48, 26), '#79cfd6'), ...[-1, 1].map(s => tint(slab(3, 14, -14, 9, 1, s * 83, 0), BOX))]
  return { p, m, lid }
}
/**
 * Under-dash box: same local axes, y towards the driver. LIKELY, not proven for a UK 2008 car (research/docs-ecu.md, section 5): the 29-way layout is
 * from two fuse-diagram sites, and its ratings fit Honda's parts list for this car if no. 6 is 20 A. Lid or manual page of a UK car not found.
 * Outline and places are scaled from that diagram, colours from a photo of a two-row box in an unknown car. Size EST: 7.5 mm fuse pitch.
 */
const INTERIOR: Record<number, number> = { 1: 10, 2: 15, 3: 7.5, 4: 10, 5: 7.5, 6: 20, 9: 20, 10: 7.5, 11: 15, 12: 10, 13: 10, 14: 15, 15: 20, 16: 20, 17: 20, 18: 10, 19: 20, 21: 20, 24: 15, 25: 7.5, 26: 7.5, 27: 15, 28: 20, 29: 20 } // 7, 8, 20, 22 and 23 have no rating or are not used
function underDash() {
  const K = 0.31, X = (p: number) => (p - 359) * K, Y = (p: number) => (p - 245) * K, at = (p: V2[]): V2[] => p.map(([x, y]) => [X(x), Y(y)]), p: G[] = [], c = (g: G, h: string) => p.push(tint(g, h))
  const block = (x: number, y: number, w: number, h: number, y0: number, y1: number, hex: string) => c(slab(w * K, h * K, y0, y1, 0.8, X(x), Y(y)), hex)
  block(359, 245, 523, 326, -30, 0, BOX)
  c(prism(at([[97, 118], [78, 142], [38, 144], [21, 162], [21, 226], [52, 226], [52, 176], [72, 176], [72, 218], [97, 242]]), -18, -14), BOX); c(prism(at([[620, 118], [640, 142], [680, 148], [680, 176], [636, 180], [636, 190], [680, 194], [680, 216], [640, 222], [620, 246]]), -18, -14), BOX)
  // relays: fitted where the diagram names one; no. 12, the starter inhibitor, belongs to automatics [INFERRED]; the rest are empty sockets
  block(152, 40, 108, 68, -26, 0, BOX)
  for (const [n, x, y] of [[1, 127, 41], [2, 178, 41], ...[130, 181, 231, 282, 382, 433, 483, 534, 585].map((q, i) => [i + 3, q, 129]), [12, 172, 196], [13, 240, 196], [14, 475, 196], [15, 560, 196]]) {
    const wide = n > 11, on = [1, 2, 5, 7, 13, 14, 15].includes(n); block(x, y, wide ? 53 : 36, wide ? 36 : 53, 0, on ? (wide ? 20 : 16) : 1, on ? (n === 14 ? '#2f9c8d' : '#2f3237') : '#0c0d0e')
  }
  block(359, 318, 508, 104, 0, 1.2, '#141517')
  for (const [n, a] of Object.entries(INTERIOR)) p.push(...(+n < 22 ? blade(a, X(602 - (+n - 1) * 24.25), Y(296), 'z') : blade(a, X(584 - (+n - 22) * 59.6), Y(341), 'x')))
  for (const x of [263, 479]) block(x, 66, 97, 36, -22, -6, '#d6d5cc')
  for (const [x, w] of [[133, 56], [206, 62], [292, 76], [374, 62], [456, 78], [530, 34], [580, 40]]) block(x, 386, w, 34, 0, 9, '#5fae86') // harness connectors along the bottom
  return p
}

/**
 * Engine control unit: Bosch ME7.9.3, 0 261 201 253 (Honda 37820-PWE-G07, replaced by G08), from Honda's parts list for the car.
 * PHOTO (three sellers' units): plain pressed case, corner posts, ridge, label, slotted bracket at one end and two studs at the other, one black
 * header with five bays; the second bay is empty and four plugs are in use. Case 168 x 110 scaled from those photos, within 10%. Thickness EST.
 * Terminals: 9, (empty), 52, 40, 9; the 40 is inferred. PLACE LIKELY, not proven: far left of the dash. Which end is up is EST.
 * Wire colours: only those one owner's copy of the diagram gives. All others are grey on purpose: nobody publishes them.
 */
const BAYS: [number, number, number, Record<number, string>][] = [ // from, to, wires drawn, known colours
  [-71, -48.6, 9, {}], [-48.6, -28, 0, {}], [-27, 12.2, 18, { 1: 'YEL/GRN', 4: 'YEL/BLU', 6: 'GRN/BLK', 8: 'GRN', 10: 'BLU', 13: 'GRN/BLK', 14: 'YEL', 16: 'RED' }], [13.2, 43, 14, {}], [44, 71, 9, { 1: 'RED', 2: 'GRN' }],
]
function controlUnit() {
  // local x along the header, y out of the lid, z towards the plugs
  const M = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 0, 1)).setPosition(...mm(ECU.at)), out = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(M).toArray() as V3
  const caseM: G[] = [], head: G[] = [], lead: G[] = [], B = (l: G[], w: number, h: number, d: number, x: number, y: number, z: number, hex: string) => l.push(tint(new THREE.BoxGeometry(w, h, d).translate(x, y, z), hex)), ALU = '#a3a7a9', ZINC = '#7d8583', INK = '#26282b'
  caseM.push(...[slab(168, 110, -18, -14, 8), slab(150, 66, -14, 17, 9, 0, -19), slab(150, 30, -14, 9, 6, 0, 24)].map(g => tint(g, ALU)))
  for (const x of [-77, 77]) for (const z of [-47, 47]) caseM.push(tint(cyl(4.4, 9, 'y', [x, -9.5, z], 4.4, 14), ALU))
  caseM.push(tint(prism([[-80, -34], [-101, -34], [-101, -20], [-92, -20], [-92, -12], [-101, -12], [-101, 14], [-92, 14], [-92, 22], [-101, 22], [-101, 36], [-80, 36]], -20, -18), ZINC), tint(prism([[80, -48], [97, -30], [97, 30], [80, 46]], -20, -18), ZINC))
  B(caseM, 2, 22, 64, 97, -9, 0, ZINC); for (const z of [-20, 16]) caseM.push(tint(cyl(3, 17, 'x', [106, -8, z], 3, 12), '#8d9296'), tint(cyl(6, 4, 'x', [94, -8, z], 6, 12), '#8d9296'))
  // label
  head.push(tint(slab(78, 44, 17, 17.3, 1, 2, -22), '#e6e6e0')); for (let i = 0; i < 22; i++) B(head, 0.7 + ((i * 7) % 3) * 0.45, 0.2, 11, -33 + i * 2.7, 17.4, -20, INK)
  for (const [x, z, w, h] of [[-24, -37, 22, 5], [24, -38, 28, 2], [26, -33, 24, 1.8], [-18, -30, 34, 2.4], [-20, -10, 32, 2.4], [-32, -5, 8, 2], [18, -7, 8, 8], [33, -7, 11, 7]]) B(head, w, 0.2, h, x, 17.4, z, INK)
  // header: roof, floor and the walls between the bays
  B(head, 146, 3, 30, 0, 12.5, 47, BOX); B(head, 146, 3, 30, 0, -15, 47, BOX); B(head, 146, 25, 3, 0, -1, 37, BOX)
  for (const x of [-72, -48.6, -27.5, 12.7, 43.5, 72]) B(head, 1.6, 25, 30, x, -1, 47, BOX)
  BAYS.forEach(([a, b], i) => { const big = i === 0 || i === 4, nx = big ? 3 : i === 2 ? 13 : 10, ny = big ? 3 : 4, w = b - a - 5; if (i !== 1) for (let u = 0; u < nx; u++) for (let v = 0; v < ny; v++) B(caseM, big ? 2.6 : 0.7, big ? 0.8 : 0.7, 12, a + 2.5 + (w * (u + 0.5)) / nx, -9 + (16 * v) / (ny - 1), 44, '#c6b98a') })
  // plugs, each with its own taped branch into the trunk that runs inboard to the bulkhead
  const o = mm(ECU.at), TR: V3[] = [[o[0] + 32, o[1] + 16, o[2] + 103], [o[0] + 67, o[1] + 35, o[2] + 96], [940, 790, -482], [1030, 797, -478], [1070, 797, -456], [1084, 796, -415], [1085, 795, -300], [1085, 797, -185], [1096, GROMMET[1] * 1000 - 1, GROMMET[2] * 1000 - 24], [GROMMET[0] * 1000 + 6, GROMMET[1] * 1000, GROMMET[2] * 1000]] // EST: along the bulkhead, behind the heater blower's place
  note('control unit', TR, out(0, -1, 60))
  BAYS.forEach(([a, b, n, known], i) => {
    if (!n) return
    const x = (a + b) / 2, w = b - a - 2, r = 2 + Math.sqrt(n) * 1.05, put = (g: G, hex: string) => lead.push(tint(g, hex).applyMatrix4(M))
    put(new THREE.BoxGeometry(w, 21, 26).translate(x, -1, 53), '#1a1c1e'); put(slab(w + 1, 9, -12, 12, 1.4, x, 70).translate(0, -1, 0), '#1a1c1e'); put(slab(w * 0.5, 14, 0, 3, 1, x, 66).translate(0, 13.5, 0), '#2d3034')
    const c = out(x + (16 - x) * 0.12, -4, 98), rows = n > 9 ? 3 : 3, per = Math.ceil(n / rows)
    for (let q = 0; q < n; q++) { const px = x + ((q % per) - (per - 1) / 2) * (w * 0.8 / per), py = -1 + (Math.floor(q / per) - 1) * 5, t = q * 2.4, s = r * 0.55 * Math.sqrt((q + 0.5) / n); lead.push(wire([out(px, py, 73), out(px, py, 83), [c[0] + Math.cos(t) * s, c[1] + Math.sin(t) * s, c[2]]], known[q + 1] ?? 'NEUTRAL', 0.85, 6)) }
    lead.push(taped([c, out(x + (16 - x) * 0.45, -12 - i, 104), [TR[0][0] - 10, TR[0][1] + (i - 2) * 4, TR[0][2] - 1], [TR[0][0] + 14, TR[0][1] + 3, TR[0][2]]], r))
  })
  lead.push(conduit(TR, 12), band(TR, 0.02, 14, 30), tint(cyl(26, 5, 'x', [GROMMET[0] * 1000 - 9, GROMMET[1] * 1000, GROMMET[2] * 1000], 26, 28), '#141518'), tint(cyl(19, 22, 'x', [GROMMET[0] * 1000 + 14, GROMMET[1] * 1000, GROMMET[2] * 1000], 15, 28), '#141518'))
  return { caseM: caseM.map(g => g.applyMatrix4(M)), head: head.map(g => g.applyMatrix4(M)), lead }
}

export function buildBodyElectrics() {
  const hood = underHood(), f = mm(FUSEBOX.at), HM = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(1, 0, 0)).setPosition(f[0], f[1] + 20, f[2])
  const DM = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, -1, 0)).setPosition(...mm(DASHBOX.at))
  const put = (l: G[], M: THREE.Matrix4) => l.map(g => g.applyMatrix4(M))
  // ---- battery clamps and cables [route: MANUAL drawing "Starter Cable, and Battery ... Ground Cables (RHD)"]
  const b = mm(BATTERY.at), P = add(b, mm(BATTERY.pos)), N = add(b, mm(BATTERY.neg)), cab: G[] = [], cm: G[] = []
  for (const [p, s] of [[P, 1], [N, -1]] as [V3, number][]) {
    cm.push(...[cyl(14.5, 13, 'y', [p[0], p[1], p[2]], 14, 26), new THREE.BoxGeometry(24, 11, 13).translate(p[0] + 17, p[1], p[2]), cyl(3, 22, 'z', [p[0] + 22, p[1], p[2]], 3, 12), cyl(5.4, 5, 'z', [p[0] + 22, p[1], p[2] + 11], 5.4, 6), cyl(5.4, 4, 'z', [p[0] + 22, p[1], p[2] - 10], 5.4, 6), new THREE.BoxGeometry(22, 8, 12).translate(p[0] - 19, p[1] + 1, p[2])].map(g => tint(g, s > 0 ? '#8d7440' : '#83888c')))
  }
  cab.push(tint(slab(62, 38, -9, 16, 5, P[0] + 1, 0).translate(0, P[1], P[2]), '#a81f1a')) // red cover, shut: over the whole positive clamp, down to the battery [PHOTO, Gd3engine.jpg; size by eye]
  const run = (p: V3[], r: number, hex: string) => { cab.push(tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'centripetal'), 40, r, 8), hex)) }
  const studIn: V3 = [f[0] - 36, f[1] + 2, f[2] - 70], t1 = ring(studIn, [0, 1, 0], [-0.8, 0, -0.6], 6, '#a81f1a')
  const toBox: V3[] = [[P[0] - 28, P[1] + 1, P[2]], [1268, 870, -350], [1196, 868, -240], [1172, 862, -60], [1186, 858, 90], [1236, 850, 190], [1270, 806, 240], [1287, 779, 275], [1302, 766, 320], [1318, 779, 370], [1335, 812, 400], t1.end] // low behind the oil filler, clear of its cap. EST
  run(toBox, 5.4, '#17181a'); cab.push(conduit(toBox.slice(2, 10), 8.5, 6))
  const under = (t: Socket): V3 => t.at.map((v, i) => v - t.dir[i] * 7.5 + ENGINE_AT[i] * 1000) as V3 // the lug sits beneath the nut
  const t2 = ring(under(TERMINAL.starterB), TERMINAL.starterB.dir, [-0.5, 0.86, 0], 6, '#1b1c1f', false), toStart: V3[] = [[P[0] - 28, P[1] - 3, P[2]], [1284, 838, -338], [1284, 700, -314], [1330, 606, -280], [1468, 566, -200], [1533, 566, -90], [1530, 556, 20], t2.end]
  run(toStart, 6, '#17181a'); cab.push(conduit(toStart.slice(2, 7), 9, 6))
  // alternator output to the fuse box's main fuse
  const a1 = ring(under(TERMINAL.alternatorB), TERMINAL.alternatorB.dir, [-0.4, 0.9, 0], 5, '#1b1c1f', false), a2 = ring([f[0] + 23, f[1] + 2, f[2] - 70], [0, 1, 0], [0.5, 0, -0.85], 5, '#1b1c1f')
  const toAlt: V3[] = [a1.end, [1582, 538, 160], [1622, 578, 180], [1637, 618, 255], [1630, 651, 306], [1604, 680, 337], [1558, 714, 361], [1510, 737, 372], [1455, 745, 376], [1420, 758, 398], [1402, 782, 425], a2.end] // in front of the alternator, then below the A/C hose and pipe union, between the EGR valve and the ABS pipes. EST
  run(toAlt, 4, '#17181a'); cab.push(conduit(toAlt.slice(1, 11), 6.5, 6))
  const g1 = ring([1306, 752, -604], [0, 0, 1], [0, 1, 0], 6), g3a = ring([1468.1, 433.6, -319], [0.653, 0.757, 0], [0.38, -0.33, -0.87], 8) /* top front of the gearbox (MANUAL drawing), on the casing's tapped pad there (gearbox/housing.ts); that this pad is the one is EST */, g3b = ring([1600, (BAY.rail.y0 + 0.074) * 1000, -428], [0, 0, 1], [-1, -0.4, 0], 6), g2a = ring([1346, 640, 345], [0, 0, 1], [-0.3, 1, 0], 6), g2b = ring([1296.6, 690, 478], [0.815, 0.024, -0.579], [0.02, -1, -0.02], 6) /* flat on the inner wing beside the engine mount, EST */
  const RG1: V3[] = [[N[0] - 28, N[1] + 1, N[2]], [N[0] - 44, N[1] + 2, N[2] - 30], g1.end], RG3: V3[] = [g3a.end, [1498, 428, -374], [1530, 452, -400], [1558, 474, -415], g3b.end], RG2: V3[] = [g2a.end, [1345, 668, 390], [1330, 662, 430], [1310, 654, 465], g2b.end] /* above the bonnet cable. EST */
  note('G1', RG1, g1.end); note('G3', RG3, g3b.end); note('G2', RG2, g2b.end)
  run(RG1, 5.4, '#17181a')
  run(RG3, 4.6, '#17181a'); run(RG2, 4.6, '#17181a')
  for (const t of [t1, t2, a1, a2, g1, g3a, g3b, g2a, g2b]) { cm.push(...t.m); cab.push(...t.s) }
  note('battery to box', toBox, P); note('battery to starter', toStart, t2.end); note('alternator cable', [...toAlt, a2.end], a1.end)
  // ---- front harness: fuse box, across the slam panel, to both headlamps and the radiator fan
  const fr: G[] = [], fm: G[] = [], sp: G[] = [] /* front sensors' plug halves: shown only together with the sensors */, half = (s: number): V3[] => [[1722, 628, 424.5 * s], [1729, 628, 404 * s], [1752, 637, 377 * s], [1768, 656, 345 * s], [1774, 670, 300 * s]],
    // under the washer bottle's neck on the right, through the 31 mm hole in each side of the radiator frame, then under the front panel's ledge, behind the centre stay (bay/nose.ts). Heights and bends EST
    TR: V3[] = [[f[0] + 6, f[1] - 24, f[2] + 30] /* ends inside the box */, [f[0] + 11, f[1] - 48, f[2] + 34], [1430, 700, 594], [1472, 658, 584], [1510, 626, 582], [1596, 612, 538], [1620, 612, 512], [1646, 613, 482], [1668, 615, 458], [1690, 619, 446], [1708, 624, 437], ...half(1), [1774, 672, 200], [1774, 672, -200], ...half(-1).reverse(), [1694, 628, -456], [1650, 622, -494], [1604, 612, -548], [1510, 626, -582], [1472, 658, -584], [1430, 700, -596]]
  note('front run bay', TR)
  fr.push(tint(new THREE.SphereGeometry(8.6, 16, 10).scale(1, 0.8, 1).translate(...TR[TR.length - 1]), '#141518')) // the run ends at the left lamp: end taped over
  fr.push(conduit(TR, 7.5, 8), ...[0.003, 0.03, 0.5, 0.97].map(t => band(TR, t, 8.4, 14))) // the first closes the end inside the fuse box
  for (const z of [240, 110, -110, -240]) fr.push(tint(slab(18, 18, -5, 5, 2).applyMatrix4(stand([1774, 672, z], [0, 0, 1], [0, 1, 0])), '#d8d8d0'), tint(cyl(3, 8, 'y', [1774, 684, z], 3, 12), '#d8d8d0')) // clips into the ledge, EST
  const lead = (id: string, at: V3, dir: V3, lock: V3, w: string[], via: V3[], body: string, own = true, size = 1, to = fr) => { // own: false where the part itself draws the socket
    note(id, [at, ...via], at, w)
    const M = stand(at, dir, lock).multiply(new THREE.Matrix4().makeScale(size, size, size)), n = w.length, [p, m] = socket(n, body), [c, ...rest] = via, r = 1.1 + Math.sqrt(n)
    to.push(...put(plug(n, body), M), taped([c, ...rest], r)); if (own) { fr.push(...put(p, M)); fm.push(...put(m, M)) }
    ways(n).forEach(([x, z], i) => to.push(wire([new THREE.Vector3(x, 15, z).applyMatrix4(M).toArray() as V3, new THREE.Vector3(x * 0.8, 22, z).applyMatrix4(M).toArray() as V3, [c[0], c[1] + i - 1, c[2]]], w[i], 1.1, 8)))
  }
  // H4 bulb plugs, high and low beam with a shared feed [MANUAL]. Place: on the main reflector's axis behind the housing (body/lamps/geo.ts; axis from photos, good to about 8 mm, housing's back judged)
  lead('headlamp right', [1494, 724, 600], [-1, 0, 0], [0, 1, 0], ['RED', 'RED/WHT', 'RED/BLU'], [[1458, 715, 600], [1447, 700, 598], [1444, 686, 594]], '#d9d6ca')
  lead('headlamp left', [1494, 724, -600], [-1, 0, 0], [0, 1, 0], ['RED/YEL', 'RED/WHT', 'RED/BLU'], [[1458, 715, -600], [1447, 700, -598], [1444, 686, -594]], '#d9d6ca')
  // Indicator and sidelight, a lead and a two-pin plug each. MANUAL drawing "Headlight Replacement": of the four plugs at a lamp one is by its tip and one behind its upper outer part, all on leads from this run.
  // PHOTO (sellers' pictures of the facelift lamp, Stanley P4944): round holders, pale for the indicator and black for the sidelight, each with a two-pin socket facing back. Sidelight's place EST, to about 3 cm; ways of the leads EST. Colours at the indicator's plug not published
  for (const k of [1, -1]) {
    const side = k > 0 ? 'right' : 'left', at = (...p: V3[]) => p.map(([x, y, z]): V3 => [x, y, k * z]), S = 0.7
    const bulb = (id: string, p: V3, dir: V3, lock: V3, w: string[], via: V3[], hex: string, r: number) => {
      lead(id + ' ' + side, at(p)[0], dir, at(lock)[0], w, at(...via), hex, true, S); fr.push(tint(cyl(r, 12, 'y', [0, -15 * S - 3, 0], r, 18), hex).applyMatrix4(stand(at(p)[0], dir, at(lock)[0])))
    }
    bulb('front indicator', [1601.5, 679, 503], [-1, 0, 0], [0, 0, 1], ['NEUTRAL', 'NEUTRAL'], k > 0 ? [[1579, 672, 506], [1580, 654, 510], [1590, 632, 516], [1606, 613, 526]] : [[1579, 672, 506], [1580, 654, 511], [1594, 633, 521], [1618, 615, 531]], '#d9d6ca', 13.5)
    bulb('sidelight', [1478, 815, 622], [-0.95, -0.3, 0], [0, -1, 0], ['RED/BLK', 'BLK'], [[1455, 805, 622], [1445, 788, 621], [1441, 760, 617], [1438, 730, 606], [1432, 701, 595]], '#26282b', 11.5)
  }
  // the two fans [colours MANUAL, European A/C diagram], plugged in on top of their shrouds (places EST, bay/radiator.ts); the leads join behind the radiator's top tank
  lead('condenser fan', [1690, 612, 120], [0, 1, 0], [-1, 0, 0], ['BLU/YEL', 'BLK'], [[1682, 641, 134], [1684, 636, 200], [1692, 626, 250], [1690, 628, 300], [1696, 632, 352], [1712, 634, 388], [1728, 629, 404]], '#26292d') // condenser fan, under the A/C hose's bend
  lead('radiator fan', [1690, 612, -30], [0, 1, 0], [-1, 0, 0], ['BLU/BLK', 'BLK'], [[1682, 640, -16], [1674, 643, 40], [1674, 645, 110], [1676, 645, 160]], '#26292d') // radiator fan
  // A/C pressure switch, plugged in from above; pin 1 BLU to the A/C switch, pin 2 BLU/WHT to the ECM [MANUAL, European A/C diagram]. The switch and its socket belong to the A/C pipes; route EST
  lead('ac pressure switch', [1748, 379, 360], [0, 1, 0], [-1, 0, 0], ['BLU', 'BLU/WHT'], [[1748, 412, 360], [1746, 440, 350], [1746, 520, 352], [1748, 600, 360], [1752, 634, 376]], '#26292d', false)
  // A/C compressor clutch. DRAWING (right-hand drive car): this harness, not the engine's, sends a long lead past the right end of the radiator down to one plug; that it is the compressor's is RELATED (Honda 2008 US manual, picture G05456552).
  // Colour MANUAL. Way EST: down between the radiator's end and the side rail, then back under the alternator and inboard of the A/C pipes. The compressor brings its own socket (loomShapes.ts)
  lead('compressor clutch', SOCKET.compressorClutch.at.map((v, i) => v + ENGINE_AT[i] * 1000) as V3, SOCKET.compressorClutch.dir, [0, 1, 0], ['BLU/RED'], [[1537, 367, 262], [1537, 374, 240], [1546, 394, 220], [1565, 401, 213], [1586, 396, 213], [1610, 392, 225], [1645, 400, 285], [1690, 415, 355], [1700, 460, 370], [1700, 570, 370], [1706, 605, 383], [1720, 622, 402], [1729, 628, 404]], '#26282b', false)
  // ABS. MANUAL drawing: a large plug on a branch of its own, which rises from the front run beside G201 to where the unit stands; and on each side a small lead to a plug on the inner wing ahead of the strut tower.
  // The drawing names none of the three: that they are the unit's and the front sensors' is EST. The unit's plug belongs to it (bay/abs.ts), so only the sleeve over its tail is drawn here
  const ABS: V3[] = [[1583, 659.5, 417], [1581.4, 659.5, 408], [1579, 656, 395], [1584, 645, 388], [1597, 632, 392], [1614, 621, 408], [1632, 614, 432], [1646, 613, 456], [1660, 614.5, 464]]
  note('abs unit', ABS, [1583, 659.5, 417]); fr.push(conduit(ABS, 7.6, 8), band(ABS, 0.97, 9.2, 12))
  // harness halves for the front sensors' plugs (chassis/corner/sensors.ts, orange in PHOTO kolesa m_12). Colours MANUAL, from the list of the unit's plug: pins 19, 20 and 1, 2
  for (const [k, id, w] of [[1, 'right', ['BLU', 'GRN/BLK']], [-1, 'left', ['BRN/WHT', 'BLU/ORN']]] as const) lead('front wheel sensor ' + id, [1400.5, 653.5, k * 540.7], [0.938, -0.064, k * 0.341], [-0.342, -0.341, k * 0.876] /* the catch faces its slot */, [...w], [[1429, 651.6, k * 551], [1446, 651, k * 560], [1460, 653, k * 571], [1474, 656, k * 583]], '#cf5a24', false, 0.8, sp)
  // G201 on the front end of the wheel housing's shelf, below the washer bottle's neck. Place EST, from the drawing's "right front, near the headlamp"
  const G201: V3 = [1650, 600, 509]; note('G201', [G201, [1650, 607, 490], [1649, 612, 480]], G201)
  const ge = ring(G201, [0, 1, 0], [0, 0, -1], 6); fr.push(...ge.s, wire([ge.end, [1650, 607, 490], [1649, 612, 480]], 'BLK', 1.8)); fm.push(...ge.m)
  const cu = controlUnit()
  return {
    hood: pack(put(hood.p, HM)), hoodM: pack(put(hood.m, HM)), lid: pack(put(hood.lid, HM)), dash: pack(put(underDash(), DM)), cab: pack(cab), cabM: pack(cm), fr: pack(fr), frM: pack(fm), sp: pack(sp),
    ecu: pack(cu.caseM), ecuHead: pack(cu.head), ecuLead: pack(cu.lead),
  }
}


/** Timing chain, its two sprockets, the tensioner and the fixed guide. Millimetres, engine axes, seen from the chain end (+z). */
import * as THREE from 'three'
import { bar, circle, cyl, ext, fin, hole, lathe, loop, poly, type V2 } from '../../geo/mech'
import { DEG, VG, mod } from '../../sim/kinematics'
import { CHAIN, CX, DK } from './dims'

const PI = Math.PI, CAMY = DK + VG.cam[1] * 1000
/** Bow of the tensioner's rubbing face [E], from the curve drawn in the manual */
const BOW = 1200
/** Back of a link plate, outside the pitch line */
const BACK = 3
/** Angles from the manual, clockwise from the bore axis. The pages show the engine leaning 3.2 degrees, which is taken out here. */
const LEAN = 3.2, cw = (page: number) => (90 - page - LEAN) * DEG
const POINTER = cw(8.5), CRANK_MARK = cw(173.3)

function route(p: number) {
  const rC = p / (2 * Math.sin(PI / CHAIN.crank)), rS = p / (2 * Math.sin(PI / CHAIN.cam))
  // the slack run, on the left, is pushed in by the tensioner, which the path treats as a very large wheel
  const na = PI - Math.atan2(CX, CAMY) + Math.asin((rS - rC) / Math.hypot(CX, CAMY)), m = 0.5
  const mid: V2 = [CX * m - (rC + (rS - rC) * m), CAMY * m], k = BOW - 5.5
  const T = { x: mid[0] + k * Math.cos(na), y: mid[1] + k * Math.sin(na), r: BOW, s: -1 as const }
  const path = loop([{ x: 0, y: 0, r: rC, s: 1 }, T, { x: CX, y: CAMY, r: rS, s: 1 }])
  return { p, rC, rS, T, path }
}
/** Whole links must fit the loop, and a guide plate spans every second link, so the count is even. With the listed 6.35 mm chain that gives its listed 126 links. */
const LINKS = Math.round(route(CHAIN.pitch).path.total / CHAIN.pitch / 2) * 2
const R = (() => { let p: number = CHAIN.pitch; for (let i = 0; i < 12; i++) p = route(p).path.total / LINKS; return route(p) })()
const { p: P, rC, rS, T, path } = R
const onArc = (wheel: 0 | 2, angle: number) => path.arcStart[wheel] + mod(path.arcAngle(wheel) - angle, 2 * PI) * (wheel ? rS : rC)
/** Step 4 of the manual: the pointer on the cam sprocket sits between the two coloured pieces, at cylinder 1 top dead centre. */
const K0 = 1, S0 = onArc(2, POINTER) - (K0 + 0.5) * P
/** Step 3: one coloured piece sits on the crank sprocket's mark. This is the guide plate nearest to it. */
const KC = mod(Math.round(((onArc(0, CRANK_MARK) - S0) / P - 0.5) / 2) * 2, LINKS)
const markAngle = path.arcAngle(0) - (mod(S0 + (KC + 0.5) * P, path.total) - path.arcStart[0]) / rC
export const CHAINING = {
  pitch: P, links: LINKS, rC, rS, camY: CAMY, start: S0,
  /** Guide links (even numbers) painted at assembly */
  painted: [mod(K0 - 1, LINKS) / 2, mod(K0 + 1, LINKS) / 2, KC / 2],
  /** How far our crank mark is from the drawn one, degrees */
  markError: mod((markAngle - CRANK_MARK) / DEG + 180, 360) - 180,
}
/** Position and heading of chain pin k after the crank has turned `travel` teeth. */
export const pinAt = (k: number, travel: number) => path.at(S0 + (k + travel) * P)

/**
 * Follows the crank angle, which restarts every two turns, and returns how far the chain has moved in links. The chain is longer
 * than two crank turns, so its painted links come back to the marks only after 136 turns, as on the real engine.
 */
export function chainCounter() {
  const full = 4 * PI; let last = 0, laps = 0
  return (crank: number) => { laps = mod(laps + Math.round((last - crank) / full), LINKS / 2); last = crank; return ((crank + laps * full) / (2 * PI)) * CHAIN.crank }
}

/** Toothed wheel for an inverted tooth chain: the tips stop short of the pitch line. One tooth is centred on `at`. */
function wheel(teeth: number, r: number, at: number, w: number, holes: THREE.Path[]) {
  const st = (2 * PI) / teeth, o: V2[] = []
  for (let i = 0; i < teeth; i++) for (const [f, d] of [[-0.5, 4.5], [-0.36, 4.3], [-0.27, 3.5], [-0.13, 1.6], [-0.09, 1.35], [0.09, 1.35], [0.13, 1.6], [0.27, 3.5], [0.36, 4.3]]) { const a = at + (i + f) * st; o.push([(r - d) * Math.cos(a), (r - d) * Math.sin(a)]) }
  return ext(poly(o, holes), -w / 2, w / 2)
}
const polar = (r: number, a: number, x = 0, y = 0): V2 => [x + r * Math.cos(a), y + r * Math.sin(a)]
const FACE = 3.7
/** Lettering and lines on the outer face of the cam sprocket, as drawn: 0.395 mm per pixel of the manual's page. */
function camMarks() {
  const c = document.createElement('canvas'), n = 1024; c.width = c.height = n
  const x = c.getContext('2d')!, k = n / 84; x.translate(n / 2, n / 2); x.scale(k, k); x.strokeStyle = x.fillStyle = '#10151a'; x.lineWidth = 0.75; x.rotate(LEAN * DEG)
  x.font = '600 5.4px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'
  for (const [t, a] of [['UP', 0.6], ['2', 86.6], ['4', 167.5], ['3', -86.5]] as const) { x.save(); x.rotate(a * DEG); x.translate(0, -29.7); x.fillText(t, 0, 0); x.restore() }
  // top dead centre grooves of each cylinder: a pair in line with the top of the head, a quarter turn apart
  for (const q of [0, 1, 2, 3]) { x.save(); x.rotate((q * PI) / 2); x.beginPath(); for (const s of [-1, 1]) { x.moveTo(s * 13, -33.2); x.lineTo(s * 18.6, -33.2) } x.stroke(); x.restore() }
  // pointer, and the second radial line drawn a little further round
  x.lineWidth = 0.9; for (const a of [8.5, 47.7]) { x.save(); x.rotate(a * DEG); x.beginPath(); x.moveTo(0, -34.6); x.lineTo(0, -38.4); x.stroke(); x.restore() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
export function sprockets() {
  const holes = Array.from({ length: 9 }, (_, i) => circle(...polar(24.1, cw(180.9 + i * 40)), 4.6))
  const mk = polar(rC - 6.4, markAngle)
  // keyway on the crank sprocket, opposite the mark, at the crank pin's side
  const key = hole([[-2.5, 15.4], [-2.5, 18.6], [2.5, 18.6], [2.5, 15.4]].map(([x, y]) => { const a = -LEAN * DEG; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)] as V2 }))
  return {
    cam: fin([wheel(CHAIN.cam, rS, POINTER, 7.4, [circle(0, 0, 12.4), ...holes]), lathe([[12.4, FACE], [16, FACE], [16, FACE + 0.9], [12.4, FACE + 0.9], [12.4, FACE]], 'z')]),
    crank: fin([wheel(CHAIN.crank, rC, markAngle, 7.4, [circle(0, 0, 15.6), key])]),
    crankMark: fin([cyl(0.9, 0.3, 'z', [mk[0], mk[1], FACE + 0.05], 0.9, 16)]), camMarks: camMarks(), camFace: FACE * 0.001 + 0.00006,
  }
}
/** Inverted tooth link: pins at 0 and P, two toes that drop into neighbouring tooth gaps, and an arch over the tooth between. */
const leaf = () => poly([[-2.25, 0.4], [-1.7, 2.1], [-0.6, BACK], [P + 0.6, BACK], [P + 1.7, 2.1], [P + 2.25, 0.4], [P + 1.1, -2.6], [P + 0.4, -3], [P - 1.1, -3], [P - 1.6, -2.6], [P / 2 + 0.75, -0.9], [P / 2 - 0.75, -0.9], [1.6, -2.6], [1.1, -3], [-0.4, -3], [-1.1, -2.6]])
/** Guide plate: runs outside the teeth and keeps the chain on. The waisted ends are as drawn. */
const guidePlate = () => poly([[-2.45, 0.9], [-2.1, 3.1], [-1.2, 3.4], [P + 1.2, 3.4], [P + 2.1, 3.1], [P + 2.45, 0.9], [P + 1.95, -1.9], [P / 2 + 1.6, -3.1], [P / 2 - 1.6, -3.1], [-1.95, -1.9]])
export function links() {
  const plate = (z: number) => ext(leaf(), z - 0.66, z + 0.66)
  const pins = [0, P].flatMap(x => [cyl(1.15, 11.4, 'z', [x, 0, 0], 1.15, 14), ...[-1, 1].map(s => cyl(0.75, 0.24, 'z', [x, 0, s * 5.75], 0.75, 10))])
  return { odd: fin([-3, 0, 3].map(plate)), even: fin([...[-1.5, 1.5].map(plate), ...pins]), guide: fin([-1, 1].map(s => ext(guidePlate(), s > 0 ? 4.05 : -5.05, s > 0 ? 5.05 : -4.05))) }
}

/** Arc parallel to the tensioner's face, between two heights, `d` mm behind the back of the chain. */
function arc(y0: number, y1: number, d: number, n = 40): V2[] {
  const r = BOW - BACK - d; return Array.from({ length: n + 1 }, (_, i) => { const y = y0 + ((y1 - y0) * i) / n; return [T.x + Math.sqrt(r * r - (y - T.y) ** 2), y] })
}
const strip = (y0: number, y1: number, d0: number, d1: number) => poly([...arc(y0, y1, d0), ...arc(y0, y1, d1).reverse()])
const eye = (x: number, y: number, r: number, i: number) => { const s = new THREE.Shape(); s.absarc(x, y, r, 0, 2 * PI, false); s.holes.push(circle(x, y, i)); return s }
const face = (y: number, d: number) => arc(y, y + 1, d, 1)[0][0]
/** Blade tensioner. The paper gives five blade layers; the wide curved shoe, pivot, tab and top eye follow the manual's drawing. */
export function tensioner() {
  const y0 = 42, y1 = 236, py = 64, px = face(py, 13.5), ty = 220, tx = face(ty, 12)
  const web = (y: number, w: number, d: number, z0: number, z1: number) => ext(poly([[face(y - w, 5.6) + 0.4, y - w], [face(y + w, 5.6) + 0.4, y + w], [face(y, d), y + w * 0.55], [face(y, d), y - w * 0.55]]), z0, z1)
  // the ends hook away from the chain so that it runs on and off cleanly
  const hook = (y: number, s: 1 | -1) => ext(poly([[face(y, 0), y], [face(y, 1.2), y + s * 4], [face(y, 4), y + s * 7], [face(y, 8), y + s * 8], [face(y, 8), y + s * 6], [face(y, 5), y + s * 4.6], [face(y, 2.6), y]]), -6, 6)
  return {
    // layers shorten towards the back, so each edge shows
    blades: fin([0, 1, 2, 3, 4].map(k => ext(strip(y0 + k * 4, y1 - k * 4, k * 1.14, k * 1.14 + 0.96), -5.6 + k * 0.12, 5.6 - k * 0.12)).concat([hook(y0, -1), hook(y1, 1)])),
    frame: fin([ext(eye(px, py, 8, 5), -5.5, -1.5), web(py, 14, 12, -5.5, -3), ext(eye(tx, ty, 6.5, 3.6), -5.5, -3), web(ty, 14, 10, -5.5, -3), ext(strip(118, 160, 5.5, 6.7), -5.5, 5.5), ext(poly([[face(140, 6.5), 134], [face(140, 6.5), 146], [face(140, 15), 146], [face(140, 15), 134]], [circle(face(140, 11), 140, 1.8)]), -3, -1.2)]),
    pivot: fin([cyl(4.9, 7, 'z', [px, py, -2.5], 4.9, 28), cyl(7.6, 3, 'z', [px, py, 1.8], 7.6, 28), ext(poly(Array.from({ length: 6 }, (_, i) => polar(4.4, i * PI / 3, px, py))), 3.3, 3.5), cyl(3, 8, 'z', [px, py, -9], 3, 16)]),
    slider: fin([cyl(3.4, 8, 'z', [tx, ty, -4], 3.4, 20), cyl(6, 2.4, 'z', [tx, ty, 1], 6, 6)]),
  }
}
/** Fixed guide on the tight side: a channel with two bolt ears. */
export function fixedGuide() {
  const run = (y: number) => CX * (y / CAMY) + (rC + (rS - rC) * (y / CAMY)) + BACK + 0.25, y0 = 42, y1 = 246
  const bandOf = (a: number, b: number, z0: number, z1: number) => ext(poly([[run(y0) + a, y0], [run(y0) + b, y0], [run(y1) + b, y1], [run(y1) + a, y1]]), z0, z1)
  const ear = (y: number) => { const x = run(y) + 14; return [ext(eye(x, y, 7, 3.4), -5.5, -1.5), ext(poly([[run(y - 16) + 5, y - 16], [x - 1, y - 6.9], [x - 4, y], [x - 1, y + 6.9], [run(y + 16) + 5, y + 16]]), -5.5, -2.5)] }
  const flare = (y: number, s: 1 | -1) => ext(poly([[run(y), y], [run(y) + 2, y + s * 5], [run(y) + 5.5, y + s * 6], [run(y) + 5.5, y]]), -6, 6)
  const boltAt = (y: number) => { const x = run(y) + 14; return [cyl(6.4, 1.6, 'z', [x, y, -0.6], 6.4, 24), cyl(4.9, 4.4, 'z', [x, y, 2.4], 4.7, 6), bar([x, y, -13], [x, y, -1], 2.9, 2.9, 14)] }
  return { rail: fin([bandOf(0, 2.6, -5.8, 5.8), bandOf(2.6, 6.4, -5.8, -3.6), bandOf(2.6, 5.6, 3.8, 5.8), bandOf(5.2, 6.4, -3.6, 2), flare(y0, -1), flare(y1, 1), ...ear(52), ...ear(222)]), bolts: fin([...boltAt(52), ...boltAt(222)]) }
}

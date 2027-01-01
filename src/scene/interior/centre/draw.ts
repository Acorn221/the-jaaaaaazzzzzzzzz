import * as THREE from 'three'
import { latheZ } from '../../chassis/geo'
/** Turned shape facing +z; points run from the middle outwards as [radius, z]. */
export const turned = (pts: [number, number][], seg = 64) => latheZ([...pts].reverse(), seg)

type G = CanvasRenderingContext2D
export function canvas(w: number, h: number, draw: (g: G) => void, aniso = 16) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t
}

/** 14-segment characters, as on the audio and trip displays. Coordinates on a 1 x 1 cell, y down. */
const SEG: Record<string, [number, number, number, number]> = {
  a: [0, 0, 1, 0], b: [1, 0, 1, 0.5], c: [1, 0.5, 1, 1], d: [0, 1, 1, 1], e: [0, 0.5, 0, 1], f: [0, 0, 0, 0.5], g: [0, 0.5, 0.5, 0.5], h: [0.5, 0.5, 1, 0.5],
  i: [0, 0, 0.5, 0.5], j: [0.5, 0, 0.5, 0.5], k: [1, 0, 0.5, 0.5], l: [0, 1, 0.5, 0.5], m: [0.5, 0.5, 0.5, 1], n: [0.5, 0.5, 1, 1],
}
const CH: Record<string, string> = {
  0: 'abcdef', 1: 'bc', 2: 'abghed', 3: 'abghcd', 4: 'fghbc', 5: 'afghcd', 6: 'afghcde', 7: 'abc', 8: 'abcdefgh', 9: 'abcdfgh',
  J: 'bcde', A: 'abcefgh', Z: 'akld', F: 'aefg', M: 'efbcik', '-': 'gh', '+': 'ghjm', N: 'efbcin', O: 'abcdef', D: 'abcdjm', I: 'jm', S: 'afghcd', C: 'adef', V: 'eflk', L: 'def', U: 'bcdef', X: 'ikln', E: 'adefg', T: 'ajm', R: 'abefghn', B: 'abcdjmh', P: 'abefgh',
}
export function segText(g: G, text: string, x: number, y: number, w: number, h: number, pitch: number, lw: number) {
  g.save(); g.lineWidth = lw; g.lineCap = 'butt'
  for (const ch of text) {
    if (ch === '.') { g.fillRect(x - (pitch - w) / 2 - lw * 0.6, y + h - lw * 0.5, lw * 1.2, lw * 1.2); continue }
    if (ch === ':') { g.fillRect(x + 1, y + h * 0.28, lw * 1.2, lw * 1.2); g.fillRect(x, y + h * 0.68, lw * 1.2, lw * 1.2); x += pitch * 0.45; continue }
    for (const s of CH[ch] ?? '') {
      const [x0, y0, x1, y1] = SEG[s], n = Math.hypot((x1 - x0) * w, (y1 - y0) * h), k = (lw * 0.16) / n
      const X = (t: number) => x + (x0 + (x1 - x0) * t) * w + (1 - (y0 + (y1 - y0) * t)) * h * 0.1
      g.beginPath(); g.moveTo(X(k), y + (y0 + (y1 - y0) * k) * h); g.lineTo(X(1 - k), y + (y0 + (y1 - y0) * (1 - k)) * h); g.stroke()
    }
    x += pitch
  }
  g.restore()
}

/** The squarish slanted numerals printed on the dials (PHOTO: 2005 brochure p.10, 2006 catalogue p.23). Centred on x, y. */
const NUM: Record<string, (g: G) => void> = {
  0: g => g.roundRect(0, 0, 1, 1.3, 0.3), 1: g => { g.moveTo(0.28, 0.14); g.lineTo(0.62, 0); g.lineTo(0.62, 1.3) },
  2: g => { g.moveTo(0, 0.3); g.arcTo(0, 0, 0.5, 0, 0.28); g.arcTo(1, 0, 1, 0.5, 0.28); g.arcTo(1, 0.6, 0.5, 0.7, 0.28); g.arcTo(0, 0.8, 0, 1.3, 0.3); g.lineTo(0, 1.3); g.lineTo(1, 1.3) },
  3: g => { g.moveTo(0, 0); g.arcTo(1, 0, 1, 0.4, 0.28); g.arcTo(1, 0.62, 0.5, 0.62, 0.22); g.lineTo(0.3, 0.62); g.moveTo(0.6, 0.62); g.arcTo(1, 0.62, 1, 1, 0.25); g.arcTo(1, 1.3, 0.5, 1.3, 0.3); g.lineTo(0, 1.3) },
  4: g => { g.moveTo(0.72, 1.3); g.lineTo(0.72, 0); g.lineTo(0, 0.95); g.lineTo(1.05, 0.95) },
  5: g => { g.moveTo(1, 0); g.lineTo(0.08, 0); g.lineTo(0.02, 0.58); g.lineTo(0.6, 0.55); g.arcTo(1, 0.55, 1, 0.95, 0.3); g.arcTo(1, 1.3, 0.5, 1.3, 0.3); g.lineTo(0, 1.3) },
  6: g => { g.moveTo(0.9, 0); g.lineTo(0.5, 0); g.arcTo(0, 0, 0, 0.6, 0.35); g.lineTo(0, 0.95); g.moveTo(0.3, 0.55); g.roundRect(0, 0.55, 1, 0.75, 0.28) },
  7: g => { g.moveTo(0, 0); g.lineTo(1, 0); g.lineTo(0.4, 1.3) },
  8: g => { g.roundRect(0.05, 0, 0.9, 0.6, 0.24); g.roundRect(0, 0.6, 1, 0.7, 0.26) },
}
export function dialNumber(g: G, text: string, cx: number, cy: number, h: number, weight = 0.2) {
  const s = h / 1.3, adv = 1.34, w = text.length * adv - 0.34
  g.save(); g.transform(s, 0, -0.17 * s, s, cx - (w * s) / 2 + 0.11 * s, cy - h / 2); g.lineWidth = weight; g.lineJoin = 'round'
  for (const ch of text) { g.beginPath(); NUM[ch](g); g.stroke(); g.translate(adv, 0) }
  g.restore()
}

/** Pictograms on a 100 x 100 cell, drawn in the current colours. */
export const ICON: Record<string, (g: G) => void> = {
  pump: g => { g.fillRect(14, 84, 58, 8); g.beginPath(); g.roundRect(20, 12, 44, 72, 6); g.fill(); g.clearRect(28, 20, 28, 24); g.lineWidth = 6; g.beginPath(); g.moveTo(64, 50); g.lineTo(70, 50); g.quadraticCurveTo(74, 52, 74, 70); g.quadraticCurveTo(82, 82, 88, 68); g.lineTo(84, 36); g.lineTo(68, 16); g.stroke() },
  arrow: g => { g.beginPath(); g.moveTo(8, 50); g.lineTo(50, 14); g.lineTo(50, 34); g.lineTo(90, 34); g.lineTo(90, 66); g.lineTo(50, 66); g.lineTo(50, 86); g.fill() },
  battery: g => { g.lineWidth = 7; g.strokeRect(12, 32, 76, 48); g.fillRect(20, 20, 16, 12); g.fillRect(64, 20, 16, 12); g.fillRect(22, 52, 18, 6); g.fillRect(60, 52, 18, 6); g.fillRect(66, 46, 6, 18) },
  oil: g => { g.lineWidth = 7; g.beginPath(); g.moveTo(10, 40); g.lineTo(24, 48); g.lineTo(24, 74); g.lineTo(66, 74); g.lineTo(88, 40); g.lineTo(62, 50); g.lineTo(24, 48); g.moveTo(42, 48); g.lineTo(42, 36); g.moveTo(32, 34); g.lineTo(52, 34); g.stroke(); g.beginPath(); g.arc(91, 62, 5, 0, 7); g.fill() },
  brake: g => { g.lineWidth = 7; g.beginPath(); g.arc(50, 50, 28, 0, 7); g.moveTo(22, 14); g.arc(50, 50, 44, 3.9, 2.38, true); g.moveTo(80, 18); g.arc(50, 50, 44, -0.76, 0.76); g.stroke(); g.fillRect(46, 32, 8, 22); g.fillRect(46, 60, 8, 8) },
  engine: g => { g.lineWidth = 7; g.beginPath(); g.moveTo(24, 40); g.lineTo(36, 40); g.lineTo(42, 30); g.lineTo(68, 30); g.lineTo(68, 40); g.lineTo(78, 46); g.lineTo(78, 40); g.lineTo(90, 40); g.lineTo(90, 74); g.lineTo(78, 74); g.lineTo(78, 66); g.lineTo(68, 78); g.lineTo(38, 78); g.lineTo(24, 64); g.closePath(); g.moveTo(10, 40); g.lineTo(10, 66); g.moveTo(10, 53); g.lineTo(24, 53); g.moveTo(42, 18); g.lineTo(68, 18); g.moveTo(55, 18); g.lineTo(55, 30); g.stroke() },
  side: g => { g.lineWidth = 7; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(50 + d * 8, 30); g.quadraticCurveTo(50 + d * 32, 34, 50 + d * 32, 50); g.quadraticCurveTo(50 + d * 32, 66, 50 + d * 8, 70); g.closePath(); g.moveTo(50 + d * 38, 34); g.lineTo(50 + d * 48, 28); g.moveTo(50 + d * 38, 50); g.lineTo(50 + d * 50, 50); g.moveTo(50 + d * 38, 66); g.lineTo(50 + d * 48, 72); g.stroke() } },
  belt: g => { g.lineWidth = 8; g.beginPath(); g.arc(50, 20, 11, 0, 7); g.fill(); g.beginPath(); g.moveTo(28, 90); g.lineTo(32, 46); g.quadraticCurveTo(50, 32, 68, 46); g.lineTo(72, 90); g.moveTo(68, 44); g.lineTo(30, 82); g.stroke() },
  beam: g => { g.lineWidth = 7; g.beginPath(); g.moveTo(52, 20); g.quadraticCurveTo(96, 24, 96, 50); g.quadraticCurveTo(96, 76, 52, 80); g.closePath(); for (const y of [26, 42, 58, 74]) { g.moveTo(8, y); g.lineTo(42, y) } g.stroke() },
  temp: g => { g.lineWidth = 7; g.beginPath(); g.arc(50, 58, 9, 0, 7); g.fill(); g.fillRect(46, 10, 8, 44); g.beginPath(); g.moveTo(54, 18); g.lineTo(68, 18); g.moveTo(54, 32); g.lineTo(68, 32); g.moveTo(10, 72); for (let i = 0; i < 4; i++) g.quadraticCurveTo(20 + i * 20, i % 2 ? 60 : 88, 30 + i * 20, 74); g.stroke() },
  door: g => { g.lineWidth = 7; g.beginPath(); g.roundRect(34, 12, 32, 76, 12); g.moveTo(34, 40); g.lineTo(12, 58); g.moveTo(66, 40); g.lineTo(88, 58); g.stroke(); g.fillRect(38, 32, 24, 8) },
  key: g => { g.lineWidth = 8; g.beginPath(); g.arc(28, 50, 16, 0, 7); g.moveTo(44, 50); g.lineTo(92, 50); g.moveTo(78, 50); g.lineTo(78, 66); g.moveTo(90, 50); g.lineTo(90, 64); g.stroke() },
  fan: g => { for (let i = 0; i < 4; i++) { g.save(); g.translate(50, 50); g.rotate((i * Math.PI) / 2); g.beginPath(); g.ellipse(9, -24, 13, 20, 0.3, 0, 7); g.fill(); g.restore() } },
  demist: g => { g.lineWidth = 7; g.strokeRect(10, 18, 80, 54); for (const x of [30, 50, 70]) { g.beginPath(); g.moveTo(x, 90); g.bezierCurveTo(x - 14, 72, x + 14, 58, x, 34); g.stroke() } },
  screen: g => { g.lineWidth = 7; g.beginPath(); g.moveTo(8, 30); g.quadraticCurveTo(50, 8, 92, 30); g.lineTo(80, 62); g.quadraticCurveTo(50, 50, 20, 62); g.closePath(); g.stroke(); for (const x of [34, 50, 66]) { g.beginPath(); g.moveTo(x, 94); g.bezierCurveTo(x - 12, 78, x + 12, 66, x, 42); g.stroke() } },
  // seated figure facing left with down arrows, as printed on the air-direction ring
  face: g => { g.beginPath(); g.arc(84, 16, 9, 0, 7); g.fill(); g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(80, 34); g.lineTo(66, 62); g.lineTo(42, 52); g.lineTo(24, 84); g.lineTo(12, 84); g.stroke() },
  toFeet: g => { g.lineWidth = 6; g.beginPath(); g.moveTo(9, 24); g.lineTo(9, 52); g.stroke(); g.beginPath(); g.moveTo(0, 48); g.lineTo(18, 48); g.lineTo(9, 66); g.fill() },
  toFace: g => { g.lineWidth = 6; g.beginPath(); g.moveTo(50, 2); g.lineTo(50, 22); g.stroke(); g.beginPath(); g.moveTo(41, 18); g.lineTo(59, 18); g.lineTo(50, 36); g.fill() },
  blowFace: g => { ICON.face(g); ICON.toFace(g) },
  blowFoot: g => { ICON.face(g); ICON.toFeet(g) },
  blowBoth: g => { ICON.face(g); ICON.toFace(g); ICON.toFeet(g) },
  blowScreen: g => { g.save(); g.translate(10, 14); g.scale(0.88, 0.88); ICON.face(g); g.restore(); ICON.toFeet(g); g.save(); g.translate(16, -4); g.scale(0.52, 0.52); ICON.screen(g); g.restore() },
  mirrorDemist: g => { // heated door mirror above the heated rear screen
    g.lineWidth = 4; g.beginPath(); g.moveTo(16, 4); g.lineTo(24, 46); g.lineTo(32, 46); g.lineTo(32, 38); g.lineTo(84, 38); g.quadraticCurveTo(82, 12, 28, 8); g.closePath(); g.stroke(); g.strokeRect(24, 54, 60, 32)
    for (const y of [48, 96]) for (const x of [44, 56, 68]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 8, y - 11, x + 8, y - 19, x, y - 32); g.stroke() }
  },
  carBody: g => { g.beginPath(); g.moveTo(3, 64); g.lineTo(5, 52); g.lineTo(24, 47); g.quadraticCurveTo(38, 34, 54, 34); g.quadraticCurveTo(76, 34, 88, 48); g.lineTo(97, 53); g.lineTo(96, 64); g.lineTo(84, 64); g.arc(77, 64, 7, 0, Math.PI, true); g.lineTo(31, 64); g.arc(24, 64, 7, 0, Math.PI, true); g.closePath() },
  carLoop: g => { ICON.carBody(g); g.fill(); g.save(); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 4; g.beginPath(); g.moveTo(68, 45); g.lineTo(46, 45); g.arc(46, 50, 5, -Math.PI / 2, Math.PI / 2, true); g.lineTo(60, 55); g.stroke(); g.beginPath(); g.moveTo(58, 49); g.lineTo(70, 55); g.lineTo(58, 61); g.fill(); g.restore() },
  carFresh: g => { g.lineWidth = 3.5; ICON.carBody(g); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(16, 30); g.quadraticCurveTo(36, 50, 54, 52); g.stroke(); g.beginPath(); g.moveTo(52, 45); g.lineTo(68, 53); g.lineTo(51, 59); g.fill() },
}
export function icon(g: G, name: string, cx: number, cy: number, s: number, colour = '#fff') {
  // drawn on its own layer because some icons erase
  const c = document.createElement('canvas'); c.width = c.height = Math.ceil(s); const q = c.getContext('2d')!
  q.scale(s / 100, s / 100); q.fillStyle = q.strokeStyle = colour; ICON[name](q); g.drawImage(c, cx - s / 2, cy - s / 2)
}
/** Bends the normals of a flat moulding as if it were gently domed (`k` radians per metre from the middle), so satin silver shades across it as in the photos. */
export function crown(g: THREE.BufferGeometry, cx: number, cy: number, k: number, ky = k) {
  const p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3()
  for (let i = 0; i < p.count; i++) { v.set(n.getX(i) + (p.getX(i) - cx) * k, n.getY(i) + (p.getY(i) - cy) * ky, n.getZ(i)).normalize(); n.setXYZ(i, v.x, v.y, v.z) }
  return g
}
/** Plane patch whose texture coordinates come from its own x and y, so prints on different levels share one canvas. */
export function patch(x0: number, y0: number, x1: number, y1: number, z: number, box: [number, number, number, number]) {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, z); planar(g, box); return g
}
export function planar(g: THREE.BufferGeometry, [x0, y0, x1, y1]: [number, number, number, number]) {
  const p = g.attributes.position, uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) - x0) / (x1 - x0), (p.getY(i) - y0) / (y1 - y0))
}

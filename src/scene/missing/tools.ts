/**
 * Wheel wrench in its cloth bag, lying in the spare wheel. Metres, car axes.
 * PHOTO: boot of a 2008 UK 1.4 i-DSI SE (sold second-hand, automatic): a black cloth bag lies slantwise across the wheel, just in front of the hold-down,
 * from the front left to the rear right, and the wrench's bright socket looks out of its end.
 * DRAWING: US catalogue, tools page, for the wrench: a round bar bent square to a long hexagon socket. Sizes are EST; the wheel nuts are 19 mm.
 * The jack is not drawn: no picture or list shows what this car had or where it lay.
 */
import * as THREE from 'three'
import { PRESS } from '../chassis/geo'
import { done, type V3 } from './shapes'
import { tube } from '../../geo/mech'
type G = THREE.BufferGeometry

const D = [-0.46, 0.888], N = [0.888, 0.46], OFF = 0.049, X = PRESS.well.x - 0.006, Z = PRESS.well.z, HUB = 0.3815
/** `s` along the bag towards the rear right, `o` across it towards the front, y above the wheel's middle disc */
const at = (s: number, o: number, y: number): V3 => [X + D[0] * s + N[0] * (OFF + o), HUB + y, Z + D[1] * s + N[1] * (OFF + o)]

/** Cloth: a flat sleeve, gathered in the middle, with lengthwise folds. */
function bag(): G {
  const ring = 54, rows = 48, pos: number[] = [], ix: number[] = [], W: [number, number, number][] = [[-0.138, 0.03, 0.006], [-0.125, 0.038, 0.011], [-0.08, 0.035, 0.014], [-0.03, 0.022, 0.0155], [0.02, 0.0185, 0.016], [0.06, 0.031, 0.0165], [0.095, 0.04, 0.0175], [0.112, 0.036, 0.0165]]
  const size = (s: number, k: 1 | 2) => { let i = 1; while (i < W.length - 1 && s > W[i][0]) i++; const a = W[i - 1], b = W[i], t = (s - a[0]) / (b[0] - a[0]), q = t * t * (3 - 2 * t); return a[k] + (b[k] - a[k]) * q }
  for (let i = 0; i <= rows; i++) {
    const s = -0.138 + (0.25 * i) / rows, w = size(s, 1), h = size(s, 2), tight = 1 - Math.min(1, (w - 0.018) / 0.02)
    for (let j = 0; j < ring; j++) {
      const a = (j / ring) * 2 * Math.PI, c = Math.cos(a), n = Math.sin(a), up = n > 0 ? 1 : 0.15
      // folds run from the gathered middle out to the ends; the shallow cross creases sit where the cloth turns
      const crease = (q: number) => 1 - 2 * Math.abs(Math.sin(q)) ** 0.7
      const f = up * (0.0026 * crease(c * (3.1 + 3 * tight) + 15 * s + 0.6) + 0.0017 * crease(c * 5.2 - 24 * s + 1.4 * Math.sin(19 * s)) + 0.0012 * crease(33 * s + 2.4 * c + 0.8) - 0.0012), sag = s < -0.095 ? (s + 0.095) * 0.13 : 0
      const y = 0.0157 + sag + Math.sign(n) * Math.abs(n) ** 0.8 * h + f * Math.abs(n), o = Math.sign(c) * Math.abs(c) ** 0.85 * w + 0.0016 * Math.sin(70 * s + c)
      pos.push(...at(s + (i === rows ? 0.004 * Math.sin(5 * a) : 0), o, Math.max(0.0006, y)))
      if (i) { const A = (i - 1) * ring + j, B = (i - 1) * ring + ((j + 1) % ring); ix.push(A, B, A + ring, B, B + ring, A + ring) }
    }
  }
  // sewn end at the left; at the right the cloth closes round the bar
  for (const [r, q] of [[0, 1], [rows, 0]]) { const m = pos.length / 3, c = [0, 0, 0]; for (let j = 0; j < ring; j++) for (let k = 0; k < 3; k++) c[k] += pos[(r * ring + j) * 3 + k] / ring; pos.push(...c); for (let j = 0; j < ring; j++) { const A = r * ring + j, B = r * ring + ((j + 1) % ring); q ? ix.push(m, B, A) : ix.push(m, A, B) } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** The bar's end and its socket: outside round, inside a 19 mm hexagon. */
function wrench(): G[] {
  const r = 0.0137, hexR = 0.0195 / Math.sqrt(3), L = 0.036, deep = 0.02, round = Array.from({ length: 48 }, (_, i) => (i / 48) * 2 * Math.PI), hex = round.map(a => { const k = ((a % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3) - Math.PI / 6; return (hexR * Math.cos(Math.PI / 6)) / Math.cos(k) })
  const prof: [(i: number) => number, number][] = [[() => 0, 0], [() => 0.0085, 0], [() => r - 0.0008, 0.005], [() => r, 0.0065], [() => r, L - 0.001], [() => r - 0.001, L], [i => hex[i] + 0.0008, L], [i => hex[i], L - 0.0014], [i => hex[i], L - deep], [() => 0, L - deep - 0.002]]
  const faces: G[] = prof.slice(1).map((b, k) => { const a = prof[k], p: number[] = [], ix: number[] = []; for (const [f, y] of [a, b]) round.forEach((t, i) => p.push(f(i) * Math.cos(t), y, f(i) * Math.sin(t))); for (let i = 0; i < 48; i++) { const j = (i + 1) % 48; ix.push(i, i + 48, j, j, i + 48, j + 48) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g })
  const from = new THREE.Vector3(...at(0.1, -0.034, 0.0165)), dir = new THREE.Vector3(-N[0], 0.42, -N[1]).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
  for (const f of faces) f.applyQuaternion(q).translate(from.x, from.y, from.z)
  const e = from.clone().addScaledVector(dir, 0.002)
  return [...faces, tube([at(0.05, 0.002, 0.0152), at(0.082, 0, 0.015), at(0.096, -0.012, 0.0145), [from.x - dir.x * 0.006, from.y - dir.y * 0.006, from.z - dir.z * 0.006], [e.x, e.y, e.z]], 0.0078, 40, 18)]
}
export const buildTools = () => ({ bag: done([bag()]), wrench: done(wrench()) })

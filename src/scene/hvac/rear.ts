/**
 * Ducts that take warm air to the rear footwells. Metres, car axes.
 * PARTS LIST (85202): 83333-SAA-G01 rear heater duct, upper; 83331-SAA-003 right; 83332-SAA-003 left lower; their clips.
 * DRAWING: American catalogue, "Duct": the upper piece plugs on to the heater's low middle outlet and splits in two, and a long flat duct with clips runs on from each half, back along the floor.
 * EST: every size and the route. This model's carpet lies only 12 mm above the floor, so the long ducts are drawn 7 mm high there, flatter than real ones must be.
 */
import * as THREE from 'three'
import { floorTop } from '../chassis/geo'
import { chip, done, duct, round, side, type Station, type V3 } from './shapes'
import { cyl } from '../../geo/mech'
type G = THREE.BufferGeometry
/** Flat duct lying on the floor, following it: middle line [x, z], width and height, from front to back. `s` is the side of the car. */
function flat(path: [number, number, number, number, number?][], s: number, step = 0.05): G { // finer where the floor bends
  const c = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal'), at = path.slice(1).flatMap((b, i) => { const a = path[i], fine = (a[0] > 0.2 && b[0] < 0.42) || a[0] > 0.73, m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (fine ? 0.011 : step)); return Array.from({ length: m }, (_, k) => (i + k / m) / (path.length - 1)) }).concat(1), n = at.length - 1, K = 8, pos: number[] = [], ix: number[] = [], R = K * 2
  for (let i = 0; i <= n; i++) {
    const t = at[i], q = c.getPoint(t), d = c.getTangent(t), u = t * (path.length - 1), k = Math.min(path.length - 2, Math.floor(u)), e = u - k, m = (j: number) => (path[k][j] ?? 0) + ((path[k + 1][j] ?? 0) - (path[k][j] ?? 0)) * e, w = m(2), h = m(3), up = m(4)
    for (let j = 0; j < R; j++) { const top = j < K, f = top ? j / (K - 1) : (R - 1 - j) / (K - 1), v = f * 2 - 1, a = v * (w / 2), x = q.x - d.z * a, z = q.z + d.x * a, round = Math.abs(v) > 0.99 ? 0.3 : 0; pos.push(x, floorTop(x, z * s) + 0.002 + up + (top ? h * (1 - round) : h * round), z * s) }
    if (i) for (let j = 0; j < R; j++) { const A = (i - 1) * R + j, B = (i - 1) * R + ((j + 1) % R); s > 0 ? ix.push(A, B, A + R, B, B + R, A + R) : ix.push(A, A + R, B, B, A + R, B + R) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
const Z: V3 = [0, 0, 1], X: V3 = [1, 0, 0]
export function buildRear() {
  const mouth: Station[] = [{ p: [0.8255, 0.5545, -0.013], u: Z, w: 0.0365, h: 0.0215, sq: 7 }, { p: [0.813, 0.551, -0.013], u: Z, w: 0.038, h: 0.0215, sq: 7 }, { p: [0.795, 0.533, -0.01], u: Z, w: 0.046, h: 0.0175 }, { p: [0.787, 0.508, -0.004], u: Z, w: 0.06, h: 0.016 }]
  const up: G[] = [duct(mouth, 5, 24), side(round([[0.768, 0.476], [0.806, 0.476], [0.806, 0.506], [0.8, 0.514], [0.774, 0.514], [0.768, 0.506]], 0.006), -0.088, 0.088, 0.003)], legs: Record<number, G[]> = { [-1]: [], 1: [] }, clips: G[] = []
  for (const s of [-1, 1]) {
    up.push(duct([{ p: [0.787, 0.482, s * 0.074], u: X, w: 0.0185, h: 0.0125 }, { p: [0.786, 0.455, s * 0.076], u: X, w: 0.019, h: 0.0115 }, { p: [0.784, 0.42, s * 0.08], u: X, w: 0.021, h: 0.0105 }], 4, 20))
    legs[s].push(duct([{ p: [0.784, 0.428, s * 0.08], u: X, w: 0.0225, h: 0.012 }, { p: [0.783, 0.38, s * 0.085], u: X, w: 0.024, h: 0.0105 }, { p: [0.781, 0.33, s * 0.093], u: X, w: 0.028, h: 0.0075 }, { p: [0.7785, 0.279, s * 0.1065], u: X, w: 0.031, h: 0.0035 }], 4, 20))
    // under the carpet beside the tunnel, over the lead of the front airbags' side sensor, between the seat's feet, then up through the carpet to its mouth
    legs[s].push(flat([[0.7785, 0.094, 0.064, 0.007], [0.768, 0.14, 0.075, 0.007], [0.735, 0.165, 0.085, 0.007], [0.7, 0.175, 0.088, 0.0042, 0.0055], [0.61, 0.2, 0.09, 0.0042, 0.0055], [0.55, 0.225, 0.09, 0.007], [0.42, 0.256, 0.09, 0.007], [0.21, 0.258, 0.09, 0.007], [0.06, 0.258, 0.092, 0.007], [0.01, 0.258, 0.098, 0.014, 0.006], [-0.03, 0.258, 0.104, 0.018, 0.013]], s))
    for (const [x, w] of [[0.5, 0.238], [0.13, 0.258]]) { const z = s * w, y = floorTop(x, z); clips.push(chip(0.02, 0.0012, 0.018, 0.0004, [x, y + 0.0096, z]), cyl(0.0045, 0.0012, 'y', [x, y + 0.0106, z], 0.0045, 14)) }
  }
  return { upper: done(up), left: done(legs[-1]), right: done(legs[1]), clips: done(clips) }
}

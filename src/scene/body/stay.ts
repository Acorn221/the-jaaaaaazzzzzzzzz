/**
 * Bonnet stay: a thin rod whose foot turns in a rubber bush in the left inner wing, beside the strut tower. Metres, car axes.
 * SOLVED = foot, both bends and the black grip from two photos with solved cameras (an Australian i-DSI and a Japanese GD1), good to about 12 mm. The holder on the strap beside the
 *          lamp from the same Australian car and a 2006 1.4, to about 27 mm. None is a UK 2008 car. DRAWING: Honda lists the stay, its bush, its grip and a rod holder.
 * PHOTO (r54; a white Japanese car): the top turns at a right angle and goes inwards through the side wall of the bonnet's frame, close to the hinge's front bolt. The place of that hook in r54 and the
 *          bonnet's angle there (about 85 degrees) agree to about 15 mm. EST: thickness, the hook's length, how it lies when the bonnet is shut (turned about its bush, no clash).
 */
import * as THREE from 'three'
import { topY } from '../../geo/body'
import { lathe } from '../../geo/mech'
import { merge } from './geom'
import { AXIS, OPEN } from './hinges'

const V = (a: number, b: number, c: number) => new THREE.Vector3(a, b, c), R = 0.0036
/** The foot's axis, square to the wing there, pointing to the engine. */
export const TURN = V(-0.49, 0, 0.8717).normalize()
export const FOOT = V(1.379, 0.834, -0.599), WALL = FOOT.clone().addScaledVector(TURN, -0.0085)
/** Middle line with the bonnet open, from inside the wing to the hook's end inside the bonnet's frame. */
export const LINE = [FOOT.clone().addScaledVector(TURN, -0.02), FOOT, V(1.35, 0.89, -0.597), V(1.317, 1.02, -0.622), V(1.303, 1.055, -0.624), V(1.271, 1.127, -0.625), V(1.237, 1.18, -0.632), V(1.2375, 1.179, -0.597)]
/** Hole in the side wall of the bonnet's frame, place with the bonnet shut; h: how far under the skin. */
export const HOLE = { x: 1.377, z: -0.6165, h: 0.0125 }
/** How far it turns down to lie along the wing and over the corner of the front panel. */
export const DOWN = (-122.5 * Math.PI) / 180

const Z = V(0, 0, 1), HINGE = V(...(AXIS.bonnet as unknown as [number, number, number]))
/** Depth of a point under the bonnet's skin when the bonnet stands at angle w. */
export function depth(p: THREE.Vector3, w: number) { const l = p.clone().sub(HINGE).applyAxisAngle(Z, -w).add(HINGE); try { return topY(l.x, Math.abs(l.z)) - l.y } catch { return 1 } }
export const at = (p: THREE.Vector3, turn: number) => p.clone().sub(FOOT).applyAxisAngle(TURN, turn).add(FOOT)
const STEPS = 32
/** Angle of the rod for even steps of the bonnet, from shut to open: it follows the bonnet up and never reaches through it. */
export function follow(): number[] {
  const tip = [LINE[5], LINE[5].clone().lerp(LINE[6], 0.5), LINE[6], LINE[7]], out: number[] = []
  for (let i = 0; i <= STEPS; i++) {
    const k = i / STEPS, late = Math.max(0, (k - 0.88) / 0.12), need = 0.036 - 0.0245 * late, free = (t: number) => tip.every((p, j) => depth(at(p, DOWN * (1 - t)), k * OPEN.bonnet) > (j >= 2 ? need : 0.036))
    let lo = 0, hi = Math.min(1, Math.max(0, (k - 0.3) / 0.65)); if (k === 1) lo = 1; else if (hi > 0 && free(hi)) lo = hi; else for (let n = 0; n < 9; n++) { const t = (lo + hi) / 2; free(t) ? (lo = t) : (hi = t) }
    out.push(DOWN * (1 - Math.max(lo, 0)))
  }
  return out
}
/** Reads the table at a bonnet angle. */
export const turnAt = (table: number[], w: number) => { const s = Math.min(STEPS, Math.max(0, (w / OPEN.bonnet) * STEPS)), i = Math.min(STEPS - 1, Math.floor(s)); return table[i] + (table[i + 1] - table[i]) * (s - i) }

/** Rod and grip, drawn with the foot at the origin and the bonnet open; the holder and bush in car axes. */
export function stayShapes() {
  const P = LINE.map(p => p.clone().sub(FOOT)), path = new THREE.CurvePath<THREE.Vector3>(), r = [0, 0.007, 0.022, 0.012, 0.004, 0.004, 0.006, 0]
  let from = P[0]
  for (let i = 1; i < P.length - 1; i++) { if (!r[i]) continue; const a = P[i].clone().add(P[i - 1].clone().sub(P[i]).setLength(r[i])), b = P[i].clone().add(P[i + 1].clone().sub(P[i]).setLength(r[i])); path.add(new THREE.LineCurve3(from, a)); path.add(new THREE.QuadraticBezierCurve3(a, P[i], b)); from = b }
  path.add(new THREE.LineCurve3(from, P[P.length - 1]))
  const pts = path.curves.flatMap((c, i) => { const n = c instanceof THREE.LineCurve3 ? 1 : 6; return Array.from({ length: n + (i === path.curves.length - 1 ? 1 : 0) }, (_, k) => c.getPoint(k / n)) })
  const rod = tubeOn(pts, R, 10)
  const G = [P[4], P[5]], axis = G[1].clone().sub(G[0]), grip = lathe([[R, 0], [0.0072, 0], [0.0076, 0.001], [0.0076, axis.length() - 0.001], [0.0072, axis.length()], [R, axis.length()]], 'y', [0, 0, 0], 20).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), axis.normalize())).translate(...G[0].toArray())
  // holder: an open plastic hook round the lying rod, on a short foot against the strap's inner edge
  const lie = at(LINE[3].clone().lerp(LINE[4], 0.5), DOWN), dir = at(LINE[4], DOWN).sub(at(LINE[3], DOWN)).normalize(), out = V(0, 1, 0).cross(dir).normalize() /* across the rod, level */
  const side = out.z < 0 ? out : out.negate(), up = side.clone().cross(dir).normalize(); if (up.y < 0) up.negate()
  const ring = Array.from({ length: 15 }, (_, k) => { const a = -0.8 - (k / 14) * 4.0 + Math.PI / 2; return lie.clone().addScaledVector(side, Math.cos(a) * 0.0056).addScaledVector(up, Math.sin(a) * 0.0056) })
  const band = [-0.0045, -0.0015, 0.0015, 0.0045].map(d => tubeOn(ring.map(p => p.clone().addScaledVector(dir, d)), 0.0017, 6))
  const holder = merge([...band, tubeOn([lie.clone().addScaledVector(up, -0.0056), lie.clone().addScaledVector(up, -0.009).addScaledVector(side, 0.004), lie.clone().addScaledVector(up, -0.01).addScaledVector(side, 0.012)], 0.0032, 8)])
  return { rod, grip, holder, table: follow() }
}
/** A closed tube through given points, without the extra points a smooth curve would need along the straights. */
function tubeOn(pts: THREE.Vector3[], r: number, n: number) {
  const pos: number[] = [], nor: number[] = [], ix: number[] = [], N = pts.length; let u = V(0.3, 0.2, 0.93)
  pts.forEach((p, i) => { const t = pts[Math.min(N - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize(); u = u.sub(t.clone().multiplyScalar(u.dot(t))).normalize(); const w = t.clone().cross(u); for (let k = 0; k <= n; k++) { const a = (k / n) * Math.PI * 2, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); nor.push(...d.toArray()); pos.push(...p.clone().addScaledVector(d, r).toArray()) } })
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) { const a = i * (n + 1) + k, b = a + n + 1; ix.push(a, a + 1, b, b, a + 1, b + 1) }
  for (const [i, s] of [[0, -1], [N - 1, 1]] as const) { const t = pts[i ? N - 1 : 1].clone().sub(pts[i ? N - 2 : 0]).normalize().multiplyScalar(s), c = pos.length / 3; pos.push(...pts[i].toArray()); nor.push(...t.toArray()); for (let k = 0; k <= n; k++) { pos.push(...pos.slice((i * (n + 1) + k) * 3, (i * (n + 1) + k) * 3 + 3)); nor.push(...t.toArray()) } for (let k = 0; k < n; k++) s > 0 ? ix.push(c, c + 1 + k, c + 2 + k) : ix.push(c, c + 2 + k, c + 1 + k) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); g.setIndex(ix); return g
}

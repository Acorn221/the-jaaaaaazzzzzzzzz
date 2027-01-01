/**
 * Air ducts behind the dash. Metres, car axes.
 * This car's list: one moulding from the heater to every vent (77400-SAA-013), and a foot outlet each side (79891 driver, 79892 passenger).
 * DRAWING: American catalogue page for the same moulding: windscreen duct in front with two long slots, box behind the centre vents, and a pipe curving out to each end vent.
 * It is laid between the heater's outlet and the model's own vents. Sections are EST.
 */
import * as THREE from 'three'
import { ANCHORS } from '../interior/dash/anchors'
import { chip, bolt, done, duct, plan, rect, round, type Station, type V3 } from './shapes'
import { box, cyl } from '../../geo/mech'
import { FOOT, SIDE, TOP } from './casing'
type G = THREE.BufferGeometry
const A: V3 = [1, 0, 0], Z: V3 = [0, 0, 1]
const along = (u: V3, l: [number, number, number, number, number, number?][]): Station[] => l.map(([x, y, z, w, h, sq]) => ({ p: [x, y, z], u, w, h, sq: sq ?? 5 }))

/** A duct with a wall you can see into: `ends` stations at its far end get an inside as well. */
function hollow(st: Station[], per: number, around: number, ends = 3, t = 0.0018): G[] {
  const last = st.slice(-ends).map(q => ({ ...q, w: q.w - t, h: q.h - t })), i = duct(last, per, around), ix = i.index!; for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k); ix.setX(k, ix.getX(k + 1)); ix.setX(k + 1, a) } i.computeVertexNormals()
  // rim between the outside and the inside
  const o = duct(st, per, around), P = o.attributes.position, Q = i.attributes.position, A = P.count - around, B = Q.count - around, v: number[] = [], c = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute, k: number) => v.push(a.getX(k), a.getY(k), a.getZ(k))
  for (let j = 0; j < around; j++) { const n = (j + 1) % around; c(P, A + j); c(P, A + n); c(Q, B + j); c(P, A + n); c(Q, B + n); c(Q, B + j) }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); r.computeVertexNormals()
  return [o, i, r]
}
/** Raised band round a duct at a station */
const band = (q: Station, d: V3, l = 0.012, o = 0.0028): G => { const s = (k: number, w: number): Station => ({ ...q, p: [q.p[0] + d[0] * k, q.p[1] + d[1] * k, q.p[2] + d[2] * k], w: q.w + w, h: q.h + w }); return duct([s(-l / 2, 0), s(-l / 2 + 0.001, o), s(l / 2 - 0.001, o), s(l / 2, 0)], 1, 22) }

export function buildDucts() {
  const g: G[] = [], y = TOP.y + 0.0006, s: G[] = []
  // box on the heater's foam seal: rear part to the face, front part to the windscreen, with a waist between
  g.push(plan(round(rect(0.838, -0.146, 0.94, 0.134), 0.014), y + 0.005, 0.991, 0.005), plan(round(rect(0.94, -0.13, 1.024, 0.118), 0.02), y + 0.005, 0.982, 0.005))
  for (const z of [-0.09, -0.03, 0.03, 0.09]) g.push(chip(0.075, 0.004, 0.008, 0.001, [0.888, 0.9905, z]))
  // centre vents: two mouths side by side in one frame, flat where they pass over the cross-car beam
  const [vx, vy, vz] = ANCHORS.vents.at, n = [Math.cos(ANCHORS.vents.tilt), -Math.sin(ANCHORS.vents.tilt)], v = (d: number): [number, number] => [vx + n[0] * d, vy + n[1] * d + 0.004]
  const a = v(0.034), b = v(0.05)
  for (const q of [-1, 1]) { const st = along(Z, [[0.862, 0.981, q * 0.06, 0.058, 0.0095], [0.82, 0.981, q * 0.058, 0.057, 0.0105], [0.775, 0.977, vz * 0.6 + q * 0.056, 0.055, 0.016], [b[0], b[1], vz + q * 0.0545, 0.0525, 0.021, 9], [a[0], a[1], vz + q * 0.0545, 0.0525, 0.022, 10]]); g.push(...hollow(st, 3, 20)) }
  g.push(duct(along(Z, [[b[0], b[1], vz, 0.1095, 0.0225, 12], [b[0] - n[0] * 0.006, b[1] - n[1] * 0.006, vz, 0.1105, 0.0245, 12], [a[0] + n[0] * 0.004, a[1] + n[1] * 0.004, vz, 0.1105, 0.0245, 12], [a[0], a[1], vz, 0.1085, 0.0225, 12]]), 1, 32))
  for (const q of [-0.075, 0.075]) g.push(chip(0.022, 0.005, 0.016, 0.002, [0.8, 0.9905, q])), s.push(...bolt([0.8, 0.993, q], [0, 1, 0], 0.0035, 0.003, 1.9))
  for (const q of [-1, 1]) {
    // windscreen: a channel that leaves the box and runs right under its slot, joined to it all along
    g.push(duct(along(A, [[0.985, 0.968, q * 0.085, 0.036, 0.0135], [1.008, 0.978, q * 0.135, 0.03, 0.013], [1.026, 0.9875, q * 0.2, 0.0215, 0.011], [1.032, 0.988, q * 0.31, 0.0185, 0.011], [1.035, 0.986, q * 0.426, 0.0165, 0.0115]]), 5, 20))
    // it carries on past the slot and comes back into the end branch
    g.push(duct([{ p: [1.035, 0.986, q * 0.424], u: A, w: 0.0165, h: 0.0115 }, { p: [1.022, 0.98, q * 0.47], u: [0.9, 0, q * 0.42], w: 0.017, h: 0.0125 }, { p: [0.985, 0.971, q * 0.512], u: [0.5, 0, q * 0.86], w: 0.018, h: 0.014 }, { p: [0.93, 0.961, q * 0.522], u: [0.1, 0, q], w: 0.02, h: 0.016 }], 4, 20))
    g.push(chip(0.021, 0.021, 0.36, 0.002, [1.0405, 0.9975, q * 0.245])); for (const e of [-0.0095, 0.0095]) g.push(box(0.002, 0.004, 0.36, [1.0405 + e, 1.0095, q * 0.245])); for (let i = 0; i <= 12; i++) g.push(box(0.019, 0.003, 0.002, [1.0405, 1.0092, q * (0.066 + i * 0.0298)]))
    for (const z of [0.09, 0.235, 0.4]) g.push(chip(0.012, 0.005, 0.02, 0.001, [1.026, 1.0035, q * z]))
    // end vents: a broad flat branch from the box, a joint, then the shaped outlet with its ring
    const E = ANCHORS.endVent, m = [Math.cos(E.tilt), -Math.sin(E.tilt)], e = (d: number): [number, number] => [E.at[0] + m[0] * d, E.at[1] + m[1] * d]
    const e1 = e(0.034), e2 = e(0.055), k = q > 0 ? 0.918 : 0.905
    const run: Station[] = [
      { p: [0.889, 0.971, q * 0.112], u: A, w: 0.046, h: 0.0175 }, { p: [0.896, 0.971, q * 0.155], u: A, w: 0.041, h: 0.0185 }, { p: [k - 0.004, 0.97, q * 0.22], u: A, w: 0.034, h: 0.019 }, { p: [k, 0.967, q * 0.33], u: A, w: 0.031, h: 0.0205 }, { p: [k, 0.963, q * 0.45], u: A, w: 0.029, h: 0.021 },
      { p: [k - 0.012, 0.958, q * 0.535], u: [0.9, 0, q * 0.42], w: 0.026, h: 0.022 }, { p: [0.845, 0.95, q * 0.591], u: [0.35, 0, q * 0.94], w: 0.022, h: 0.0225 }, { p: [0.775, 0.932, q * 0.6015], u: [0, 0, q], w: 0.0215, h: 0.026 }, { p: [0.71, 0.901, q * 0.608], u: [0, 0, q], w: 0.0235, h: 0.034 },
      { p: [e2[0], e2[1], q * 0.6135], u: [0, 0, q], w: 0.0285, h: 0.044, sq: 6 }, { p: [e1[0], e1[1], q * 0.6155], u: [0, 0, q], w: 0.0315, h: 0.049, sq: 8 }]
    g.push(...hollow(run, 4, 22), band(run[4], [0, 0, 1], 0.014), band(run[7], [0.96, 0.27, 0]), band({ ...run[10], p: [e1[0] + m[0] * 0.007, e1[1] + m[1] * 0.007, run[10].p[2]] }, [m[0], m[1], 0], 0.009, 0.0022))
    // fixing tabs
    for (const t of [[k + 0.034, 0.971, 0.29], [k + 0.032, 0.967, 0.45]] as V3[]) g.push(chip(0.018, 0.004, 0.022, 0.0015, [t[0], t[1] + 0.012, q * t[2]]), box(0.004, 0.014, 0.016, [t[0] - 0.006, t[1] + 0.004, q * t[2]])), s.push(...bolt([t[0] + 0.002, t[1] + 0.014, q * t[2]], [0, 1, 0], 0.0035, 0.003, 1.9))
  }
  return { duct: done(g), screws: done(s) }
}
/** Foot outlets: short flared elbows pushed on to the mouths low on each side of the heater. EST shape after the catalogue drawing.
    The driver's one points almost straight down, clear of the clutch pedal. */
export function buildFeet() {
  const y = 0.538, l = SIDE.l - 0.008, r = SIDE.r + 0.008
  const L = duct(along(A, [[0.862, y, l, 0.029, 0.02, 7], [0.861, y - 0.002, l - 0.02, 0.029, 0.02], [0.856, y - 0.02, l - 0.042, 0.031, 0.0185], [0.85, y - 0.05, l - 0.054, 0.034, 0.0165], [0.846, y - 0.074, l - 0.06, 0.038, 0.0155, 7]]), 6, 24, [false, false])
  const R = duct(along(A, [[FOOT.r - 0.001, y, r, 0.029, 0.02, 7], [FOOT.r - 0.002, y - 0.004, r + 0.01, 0.029, 0.0185], [FOOT.r - 0.006, y - 0.022, r + 0.0215, 0.031, 0.0155], [FOOT.r - 0.012, y - 0.055, r + 0.024, 0.034, 0.0145], [FOOT.r - 0.017, y - 0.08, r + 0.024, 0.038, 0.014, 7]]), 6, 24, [false, false])
  return { left: done([L, box(0.014, 0.003, 0.012, [0.862, y + 0.0215, l - 0.006])]), right: done([R, box(0.014, 0.003, 0.012, [FOOT.r, y + 0.0205, r + 0.006])]), clip: done([cyl(0.0055, 0.003, 'y', [0.862, y + 0.024, l - 0.006], 0.0045, 18)]) }
}

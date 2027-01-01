/**
 * Hubs, sleeves, rings, friction dampers and the hollow noses of the free gears: the forms that show which way round a part goes.
 * Forms follow Honda's drawings. SECTION = the cut gears and collars on the clearance pages (SAA2E01E34150200000MAAD01 to 05, SAA2E01E34150400000MAAD01 to 08),
 * scaled on the printed bore and thickness; INSET = the small pictures in SAA2E01E34150200000LDAD01 and SAA2E01E34150400000LDAD01, in both of which up is away from the engine.
 * Lengths that follow from Honda's printed sizes are marked CLOSES. Radii and tooth counts of the synchros are EST.
 */
import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { dogs, gearOutline, merge, plate, ring, sector, type V2 } from '../../geo/gears'
import * as L from './layout'

type G = THREE.BufferGeometry
type Sync = { z: number; hub: number; r: number; body: number; half: number }
export type Key = 'a' | 'b' | 'c'
const PI = Math.PI, TAU = PI * 2
export const SPLINE = 39 // EST tooth count; odd and a multiple of three, so that a pair of teeth can sit exactly between two lug slots, as Honda draws them
const PITCH = TAU / SPLINE
const polar = (r: number, a: number): V2 => [r * Math.cos(a), r * Math.sin(a)]
const three = [0, 1, 2].map(k => (k * TAU) / 3), near = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
/** Middle of the slots for the rings' lugs, and of the three marked places between them (S3YYE10E34171157331MGAD01: 60 degrees apart). */
export const SLOT = three.map(a => a + PITCH / 2), MARK = SLOT.map(a => a + PI / 3)
/** The stops of the 3rd/4th set take one tooth space beside each marked place. */
const STOP = MARK.map(a => a + PITCH / 2)
const GAP = 0.15 // half angle of a lug slot

/** Annular block, evenly divided. */
const block = (ro: number, ri: number, a0: number, a1: number, z0: number, z1: number, n = 8) => plate([...Array.from({ length: n + 1 }, (_, i) => polar(ro, a0 + ((a1 - a0) * i) / n)), ...Array.from({ length: n + 1 }, (_, i) => polar(ri, a1 - ((a1 - a0) * i) / n))], z0, z1)
/** Tube with radial holes, each { z, a, r }. The wall round every hole is a square patch; the rest is plain. */
export function drilled(ri: number, ro: number, z0: number, z1: number, holes: { z: number; a: number; r: number }[], solid = false) {
  const pos: number[] = [], P = (r: number, a: number, z: number) => [r * Math.cos(a), r * Math.sin(a), z]
  const quad = (a: number[], b: number[], c: number[], d: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...d)
  const face = (r: number, out: boolean, a0: number, a1: number, lo: number, hi: number, n: number) => { for (let i = 0; i < n; i++) { const a = a0 + ((a1 - a0) * i) / n, b = a0 + ((a1 - a0) * (i + 1)) / n; if (out) quad(P(r, a, lo), P(r, b, lo), P(r, b, hi), P(r, a, hi)); else quad(P(r, b, lo), P(r, a, lo), P(r, a, hi), P(r, b, hi)) } }
  const N = 40, S = TAU / N, w = 4 // whole steps either side of a hole stay free for its patch
  const angles = [...new Set(holes.map(h => Math.round(h.a / S)))], at = (h: { a: number }) => Math.round(h.a / S)
  const patchOf = (k: number) => angles.find(a => ((k - a + w) % N + N) % N < 2 * w)
  for (const [r, out] of (solid ? [[ro, true]] : [[ro, true], [ri, false]]) as [number, boolean][]) {
    for (let k = 0; k < N; k++) if (patchOf(k) === undefined) face(r, out, k * S, (k + 1) * S, z0, z1, 1)
    for (const c of angles) {
      const mine = holes.filter(h => at(h) === c).sort((p, q) => p.z - q.z), A = (c - w) * S, B = (c + w) * S; let from = z0
      for (const h of mine) {
        const m = Math.min(h.r * 1.7, h.z - from, z1 - h.z), lo = h.z - m, hi = h.z + m; face(r, out, A, B, from, lo, 2 * w); from = hi
        // rings of points from the hole to the edge of the patch, eight steps a side so that they meet the plain wall's own corners
        const M = 32, side = (j: number) => { const k = Math.floor(j / 8) % 4, u = (j % 8) / 4 - 1; return ([[u, -1], [1, u], [-u, 1], [-1, -u]] as V2[])[k] }
        const pt = (i: number, q: number) => { const [ex, ey] = side(i % M), t = ((i % M) / M) * TAU - 0.75 * PI, x = Math.cos(t) * h.r, y = Math.sin(t) * h.r, e = q / 5; return P(r, c * S + (x / ro) * (1 - e) + ex * w * S * e, h.z + y * (1 - e) + ey * m * e) }
        for (let i = 0; i < M; i++) for (let q = 0; q < 5; q++) if (out) quad(pt(i, q), pt(i, q + 1), pt(i + 1, q + 1), pt(i + 1, q)); else quad(pt(i, q + 1), pt(i, q), pt(i + 1, q), pt(i + 1, q + 1))
      }
      face(r, out, A, B, from, z1, 2 * w)
    }
  }
  for (const h of holes) for (let i = 0; i < 32; i++) { const q = (j: number, r: number) => { const t = (j / 32) * TAU; return P(r, at(h) * S + (Math.cos(t) * h.r) / ro, h.z + Math.sin(t) * h.r) }; quad(q(i + 1, ro), q(i, ro), q(i, ri), q(i + 1, ri)) }
  if (!solid) for (let k = 0; k < N; k++) { const a = k * S, b = a + S; quad(P(ri, a, z1), P(ro, a, z1), P(ro, b, z1), P(ri, b, z1)); quad(P(ro, a, z0), P(ri, a, z0), P(ri, b, z0), P(ro, b, z0)) }
  else for (const h of holes) { const q = (t: number) => P(ri, at(h) * S + (Math.cos(t) * h.r) / ro, h.z + Math.sin(t) * h.r); for (let i = 0; i < 32; i++) pos.push(...P(ri, at(h) * S, h.z), ...q((i / 32) * TAU), ...q(((i + 1) / 32) * TAU)) } // a blind hole's floor
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); return toCreasedNormals(g, 0.5)
}

/** Rim of each hub, along z from its middle. INSET: as long as the boss on the 1st/2nd hub, shorter than it at both ends on the 5th. The 3rd/4th hub is drawn without a section: EST like the 1st/2nd. */
export const RIM = { a: [-L.BOSS_A, L.BOSS_A], b: [-L.BOSS, L.BOSS], c: [-0.0036, 0.007] } as Record<Key, [number, number]>
/** CLOSES: 4th gear is 27.05 mm long and its half of the collar 24.05, so a 3 mm step of the hub's boss reaches to the collar's end, as drawn. */
export const STEP_34 = L.THICK[3] - 0.02405
/** CLOSES: 5th gear is 28.94 mm long and its half of the collar 24.05, so the boss stands 4.9 mm into the gear's nose. SECTION: the nose is 6 mm deep there. */
export const STEP_5 = L.THICK[4] - 0.02405
/** Circle with radial notches in it. */
const notched = (r: number, floor: number, half: number, at: number[]): V2[] => {
  const out: V2[] = []; const s = [...at].map(a => ((a % TAU) + TAU) % TAU).sort((p, q) => p - q)
  s.forEach((a, i) => { const h = half / r, k = half / floor, b = s[(i + 1) % s.length] + (i === s.length - 1 ? TAU : 0); out.push(polar(r, a - h), polar(floor, a - k), polar(floor, a + k)); for (let j = 0; j <= 14; j++) out.push(polar(r, a + h + ((b - h - a - h) * j) / 14.5)) }); return out
}
/** Splined rim in three pieces between the lug slots. `deep` = extra depth of the grooves at the given angles, `fill` = closes them. */
function rim(r: number, z0: number, z1: number, at: number[], how: 'deep' | 'fill') {
  const R = r - 0.0006, all = gearOutline(SPLINE, R).map(([x, y]) => [Math.hypot(x, y), Math.atan2(y, x)] as V2)
  return SLOT.map(s => {
    const mid = s + PI / 3, half = PI / 3 - GAP, teeth = all.map(([q, a]): V2 => [q, mid + Math.atan2(Math.sin(a - mid), Math.cos(a - mid))]).filter(([, a]) => Math.abs(a - mid) < half).sort((p, q) => p[1] - q[1])
    const out = teeth.map(([q, a]): V2 => { const hit = at.some(m => near(a, m) < PITCH * 0.34); return polar(hit ? (how === 'fill' ? r - 0.0009 : q < R - 0.0012 ? q - 0.0007 : q) : q, a) })
    return plate([polar(r - 0.005, mid - half), polar(R - 0.0008, mid - half), ...out, polar(R - 0.0008, mid + half), polar(r - 0.005, mid + half), ...Array.from({ length: 11 }, (_, i) => polar(r - 0.005, mid + half - ((i + 0.5) * 2 * half) / 11))], z0, z1)
  })
}
/** Synchro hub in place on its shaft. */
export function hub(k: Key, bore: number) {
  const s = L.SYNC[k], Z = (d: number) => s.z + d, spl = gearOutline(24, bore + 0.0004), [r0, r1] = RIM[k], B = k === 'a' ? L.BOSS_A : L.BOSS, ri = s.r - 0.0048, pair = MARK.flatMap(m => [m - PITCH / 2, m + PITCH / 2])
  if (k === 'a') { // INSET and SAA2E01E34150200000LDAD03/04: three grooves in each end of the boss. Towards 1st gear they run into the splines; towards 2nd gear they stop short of them
    const face = (z0: number, z1: number, floor: number) => plate(notched(0.0238, floor, 0.0013, MARK), Z(z0), Z(z1), [], spl)
    return merge([...rim(s.r, Z(r0), Z(r1), pair, 'deep'), ring(ri, bore + 0.003, Z(-0.0015), Z(0.0015)), plate(notched(0.0238, 0.0235, 0.0013, MARK), Z(-0.0015), Z(0.0015), [], spl), face(0.0015, B, bore + 0.0016), face(-B, -0.0015, 0.0191)])
  }
  if (k === 'b') { // SAA2E01E34150400000LDAD03: three stops. Each slot is open towards 4th gear and closed towards 3rd
    const shut = r0 + (r1 - r0) * 0.75
    return merge([...rim(s.r, Z(r0), Z(shut), STOP, 'deep'), ...rim(s.r, Z(shut), Z(r1), STOP, 'fill'), ring(ri, 0.0195, Z(-0.0026), Z(0.0026)), plate(notched(0.0215, 0.0213, 0.001, MARK), Z(-B), Z(B), [], spl), plate(notched(0.0188, 0.0187, 0.001, MARK), Z(-B - STEP_34 + 0.00003), Z(-B), [], spl)])
  }
  // INSET: web beside the 5th gear's nose, sloped shoulder towards the ball bearing, square boss towards 5th gear
  return merge([...rim(s.r, Z(r0), Z(r1), pair, 'deep'), sector([[Z(0), ri], [Z(B - 0.0001), ri], [Z(B - 0.0001), 0.0165], [Z(-B + 0.0004), 0.0165], [Z(-B + 0.0004), 0.0172], [Z(-0.0012), 0.0194], [Z(0), 0.0212]], 0, TAU, 48), plate(notched(0.0189, 0.0188, 0.001, MARK), Z(B - 0.0002), Z(B + STEP_5 - 0.00003), [], spl), plate(notched(0.0172, 0.0171, 0.001, MARK), Z(-B), Z(B), [], spl)])
}
/** Sleeve: internal splines and the fork groove. The 1st/2nd and 5th sleeves have three pairs of longer teeth, the 3rd/4th three short stop teeth at its 4th gear end. */
export function sleeve(k: Key, groove: number, w: number, hi = L.SYNC[k].half) {
  const s = L.SYNC[k], R = s.r + 0.0001, m = (2 * R) / SPLINE, lo = -s.half, g0 = groove - w / 2 - 0.0004, g1 = groove + w / 2 + 0.0004, B = s.body, round = (r: number) => Array.from({ length: 56 }, (_, i) => polar(r, (i * TAU) / 56)), pair = MARK.flatMap(x => [x - PITCH / 2, x + PITCH / 2])
  const bore = gearOutline(SPLINE, R).map(([x, y]): V2 => { const q = Math.hypot(x, y), a = Math.atan2(y, x); if (k === 'b') return STOP.some(p => near(a, p) < PITCH * 0.34) ? polar(R + 0.9 * m, a) : [x, y]; return q < R - 0.6 * m && pair.some(p => near(a, p) < PITCH * 0.3) ? polar(q - 0.0005, a) : [x, y] })
  const parts = [plate(round(B - 0.0045), g0, g1, [], bore), plate(round(B), g1, hi, [], bore)]
  if (k === 'c') parts.push(plate(round(B - 0.0052), lo, g0, [], bore), sector([[lo, B - 0.0054], [lo, B - 0.005], [g0 - 0.0013, B], [g0, B], [g0, B - 0.0054]], 0, TAU, 48), ring(0.0348, 0.0324, hi - 0.0001, hi + 0.0009)) // INSET: long chamfer towards the ball bearing, low ridge towards 5th gear
  else parts.push(plate(round(B), lo, g0, [], bore))
  if (k === 'b') parts.push(...STOP.map(a => block(R + 0.95 * m, R - 1.2 * m, a - 0.042, a + 0.042, lo, lo + 0.0045, 2)))
  return merge(parts)
}
/** End of each ring's collar and lugs, from the hub's middle. */
const REACH: Record<Key, [number, number]> = { a: [0.0116, 0.0116], b: [0.0055, 0.0055], c: [0.0038, 0.0072] }
/** Synchro ring: pointed teeth, a stepped collar behind them, a bore divided by oil grooves, three lugs for the hub's slots. dir = side of the hub it sits on. */
export function synchroRing(k: Key, dir: 1 | -1) {
  const s = L.SYNC[k], r = s.r - 0.0008, bore = s.r - 0.0052, w = 0.0032, face = s.hub / 2 + 0.0003, long = w + face - REACH[k][dir > 0 ? 1 : 0], tip = w + face - (k === 'a' ? 0.0079 : k === 'c' && dir > 0 ? 0.0056 : 0.0018), n = 12
  const flip = (a: number) => (dir > 0 ? PI - a + PITCH / 2 : a) // built with its points and lugs towards +z, that is towards the hub
  const g = merge([dogs(SPLINE, r, bore + 0.0003, w), ring(s.r - 0.0038, bore + 0.0003, w - 0.0001, long), ...SLOT.map(a => block(s.r - 0.0038, bore + 0.0006, flip(a) - 0.11, flip(a) + 0.11, w, tip, 5)), ...Array.from({ length: n }, (_, i) => block(bore + 0.0004, bore, (i * TAU) / n + 0.05, ((i + 1) * TAU) / n - 0.05, 0.0001, long, 5))])
  if (dir > 0) g.rotateY(PI).rotateZ(PITCH / 2) // an odd tooth count, so half a turn over lands between teeth
  return g.translate(0, 0, s.z + dir * (face + w))
}
/** Round wire spring on the ring's collar, open at one point. */
export function synchroSpring(k: Key, dir: 1 | -1) {
  const s = L.SYNC[k], R = s.r - 0.0032, z = s.z + dir * (s.hub / 2 - 0.0004), p = Array.from({ length: 37 }, (_, i) => new THREE.Vector3(...polar(R, 0.12 + (i / 36) * (TAU - 0.24)), z))
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 44, 0.0006, 5)
}
/**
 * Friction damper of 1st and 2nd gear, between the hub's boss and the cup in the gear's nose. INSET SAA2E01E34150200000LDAD02, traced point by point: a finger bent inwards at the
 * hub's end, a straight wall, a foot at the gear's end and a wedge of lining over the gear's half, thickest in the middle. The section is drawn 1.36 times as high as it is broad.
 * EST scale: the lining fills the 27 mm cup and the fingers reach into the boss. dir = side of the hub.
 */
export const DAMPER_H = 0.0063
export function damper(dir: 1 | -1) {
  const s = L.SYNC.a, hub = L.BOSS_A - 0.0002 - DAMPER_H, f = (p: V2[], a = 0, len = TAU, n = 56) => sector(p.map(([h, r]): V2 => [s.z + dir * (hub + h), r]), a, len, n)
  return merge([
    f([[0, 0.02395], [0, 0.02455], [0.0015, 0.0247], [0.0015, 0.02505], [0.0033, 0.0251], [0.0036, 0.0255], [0.0032, 0.0258], [0.0031, 0.027], [0.0063, 0.0262], [0.0063, 0.0246], [0.0058, 0.02415]]),
    ...MARK.map(a => f([[0, 0.0226], [0, 0.0241], [0.0007, 0.0241], [0.0007, 0.0226]], a - 0.045, 0.09, 3)),
  ])
}
/**
 * Body of a free gear inside its teeth, local z from the middle of the teeth. SECTION: a hollow cone reaches into the hub, a recess lies in the back.
 * i = gear, bore, dir = side of the hub. Returns the radius inside which the toothed rim is filled.
 */
export function nose(i: number, bore: number) {
  const k: Key = i < 2 ? 'a' : i < 4 ? 'b' : 'c', s = L.SYNC[k], [z0, z1] = L.SPAN[i], c = L.PLANE[i], hubSide = Math.abs(z0 - s.z) < Math.abs(z1 - s.z) ? z0 : z1, dir = Math.sign(hubSide - c), F = L.FACE / 2
  const T = Math.abs(hubSide - c), dog = Math.abs(s.z + -dir * (s.hub / 2 + 0.0069) - c) // thrust face and root of the dog teeth
  const base = s.r - 0.0054
  // back: [outer, inner radius, depth] of the recess
  const back = ([[0.0445, 0.0256, 0.0068], [0.0364, 0.0254, 0.0061], null, [0.0304, 0.0226, 0.0037], [0.031, 0.0225, 0.007]] as const)[i], notch = i === 1 || i === 3
  const front: V2[] = i < 2 ? [[T, bore], [T, 0.0268], [T + 0.0034, 0.0272], [T + 0.0034, 0.0293]] : i < 4 ? [[T - (i === 3 ? 0.004 : 0.002), bore], [T, 0.0207], [T, 0.022], [T - 0.0019, 0.0222], [T - 0.0019, 0.0229], [T + 0.0021, 0.0232], [T + 0.0021, 0.0248]] : [[T - 0.0061, bore], [T - 0.0061, 0.0211], [T - 0.0021, 0.0211], [T, 0.022], [T, 0.0238]]
  const outer = back ? back[0] : 0.0255, foot = notch ? 0.0012 : 0
  const p: V2[] = [...front, [dog + 0.0001, base], [dog + 0.0001, s.r - 0.0024], [F, s.r - 0.0024], [F, Math.max(outer, s.r - 0.0024) + 0.0003], [F - 0.0002, outer + 0.0002]]
  if (back) p.push([-F, outer + 0.0002], [-F, outer], [-F + back[2] * 0.7, outer - 0.0012], [-F + back[2], outer - 0.0035], [-F + back[2], back[1] + 0.003], [-F + back[2] * 0.6, back[1] + 0.0008], [-F + foot, back[1]], [-F + foot, bore]); else p.push([-F, outer + 0.0002], [-F, bore])
  const parts: G[] = [sector(p.map(([z, r]): V2 => [z * dir, r]), 0, TAU, 56)]
  if (back && notch) parts.push(...three.map(a => { const z = [-F * dir, (-F + foot + 0.0001) * dir].sort((x, y) => x - y); return block(back[1], bore, a + 0.08, a + TAU / 3 - 0.08, z[0], z[1], 12) })) // SAHEM0400/0500: three oil grooves across the thrust face
  return { rim: outer, body: merge(parts), dir }
}

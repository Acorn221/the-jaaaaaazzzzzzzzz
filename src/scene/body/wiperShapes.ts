import * as THREE from 'three'
import { FIELDS, normalAt, topY, trace, warp } from '../../geo/body'
import { COWL, MARK } from './marks'
import { lerp, merge, strip, type V3 } from './geom'

/* Pivots, arm lengths and blade ends were read off the 2007 SE and 2006 S photos: both wipers turn at the driver's end and park
   towards the passenger side, blades lying along the foot of the glass. Every position is found on the glass itself, so the
   rubber bends to the screen. */
export const STEPS = 40, PLAN = (x: number, z: number) => warp(x, 0, z)[0]
/** Pieces of one wiper. s runs along the blade from -1 to 1 (or along the arm 0 to 1); height is above the glass; half-width scale at the top. */
type Piece = { n: number; arm?: boolean; s: [number, number]; w: (t: number) => number; h: (t: number) => [number, number]; top: number }
const bowed = (a: number, b: number) => (t: number): [number, number] => { const k = 1 - (2 * t - 1) ** 2; return [a + b * k - 0.0045 * k, a + b * k + 0.0055] }
const PIECES: Piece[] = [
  // cast head from the pivot to the bend, then the slim arm
  { n: 5, arm: true, s: [0, 0.3], w: t => lerp(0.028, 0.02, t), h: t => [lerp(0.002, 0.012, t), lerp(0.013, 0.023, t)], top: 0.6 },
  { n: 7, arm: true, s: [0.27, 1], w: t => lerp(0.013, 0.01, t), h: t => [lerp(0.015, 0.024, t), lerp(0.022, 0.03, t)], top: 0.8 },
  { n: 13, s: [-1, 1], w: () => 0.0075, h: () => [0.0008, 0.011], top: 0.5 }, // rubber in its backing strip
  { n: 13, s: [-0.62, 0.62], w: t => lerp(0.013, 0.02, 1 - Math.abs(2 * t - 1)), h: bowed(0.0165, 0.009), top: 0.75 }, // main bridge
  { n: 7, s: [-0.95, -0.36], w: () => 0.0115, h: bowed(0.0105, 0.009), top: 0.7 }, { n: 7, s: [0.36, 0.95], w: () => 0.0115, h: bowed(0.0105, 0.009), top: 0.7 },
  { n: 3, s: [-0.085, 0.085], w: () => 0.023, h: () => [0.017, 0.033], top: 0.7 }, // clip
]
const N = PIECES.reduce((a, p) => a + p.n, 0)

function track([plan, pz]: readonly [number, number], arm: number, blade: number) {
  const o = new THREE.Vector3(...onTop(plan, pz)), mid = MARK.glassFoot - 0.26
  const n = new THREE.Vector3(...normalAt(mid, topY(mid, pz * 0.5), pz * 0.5)), e1 = new THREE.Vector3(0, 0, -1), e2 = new THREE.Vector3()
  e1.addScaledVector(n, -e1.dot(n)).normalize(); e2.crossVectors(e1, n).normalize(); if (e2.y < 0) e2.negate()
  const at = (c: number, s: number): V3 => {
    const x = o.x + e1.x * c + e2.x * s + n.x * 0.1, y = o.y + e1.y * c + e2.y * s + n.y * 0.1, z = o.z + e1.z * c + e2.z * s + n.z * 0.1
    return trace(x, y, z, -n.x, -n.y, -n.z) ?? [x, y, z]
  }
  const onArm = (a: number, t: number) => at(Math.cos(a) * arm * t, Math.sin(a) * arm * t)
  const onBlade = (a: number, d: number, s: number) => at(Math.cos(a) * arm + (Math.cos(a + d) * s * blade) / 2, Math.sin(a) * arm + (Math.sin(a + d) * s * blade) / 2)
  // at rest both ends of the blade sit at the foot of the glass; its angle to the arm is then fixed
  const REST = MARK.glassFoot + 0.006, p = (q: V3) => warp(...q)[0]
  let a0 = 0, skew = 0
  for (let k = 0; k < 8; k++) {
    for (let lo = -0.3, hi = 0.8, i = 0; i < 18; i++) { a0 = (lo + hi) / 2; if (Math.max(p(onBlade(a0, skew, -1)), p(onBlade(a0, skew, 1))) > REST) lo = a0; else hi = a0 }
    for (let lo = -0.9, hi = 0.5, i = 0; i < 18; i++) { skew = (lo + hi) / 2; if (p(onBlade(a0, skew, -1)) > p(onBlade(a0, skew, 1))) hi = skew; else lo = skew }
  }
  return { o, arm: onArm, blade: onBlade, a0, skew }
}
type Track = ReturnType<typeof track>
/** Largest swing that keeps the driver's blade 35 mm clear of the edge of the glass. The linkage swings both arms alike. */
function swing(t: Track) { let a = 1; for (; a < 1.75; a += 0.02) if ([-1, 0, 1].some(s => FIELDS.windscreen(...t.blade(t.a0 + a, t.skew, s)) > -0.035)) break; return a }

const onTop = (plan: number, z: number): V3 => { let x = plan; for (let k = 0; k < 20; k++) x += plan - warp(x, 0, z)[0]; return [x, topY(x, z), z] }
/** Corners of one wiper at every step of its stroke, one step after the other. */
function swept(t: Track, sweep: number, steps = STEPS) {
  const table = new Float32Array((steps + 1) * N * 12), P = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), W = new THREE.Vector3()
  for (let i = 0; i <= steps; i++) {
    const a = t.a0 + (sweep * i) / STEPS; let j = 0
    for (const q of PIECES) {
      const pts = Array.from({ length: q.n }, (_, k) => { const s = lerp(q.s[0], q.s[1], k / (q.n - 1)); return q.arm ? t.arm(a, s) : t.blade(a, t.skew, s) })
      for (let k = 0; k < q.n; k++, j++) {
        const u = k / (q.n - 1), w = q.w(u), [h0, h1] = q.h(u)
        P.set(...pts[k]); T.set(...pts[Math.min(q.n - 1, k + 1)]).sub(S.set(...pts[Math.max(0, k - 1)])).normalize(); S.set(...normalAt(...pts[k])); W.crossVectors(T, S).normalize()
        ;[[-1, h0, 1], [1, h0, 1], [1, h1, q.top], [-1, h1, q.top]].forEach(([s, h, m], c) => {
          const r = ((i * N + j) * 4 + c) * 3, b = (s * m * w) / 2
          table[r] = P.x + W.x * b + S.x * h; table[r + 1] = P.y + W.y * b + S.y * h; table[r + 2] = P.z + W.z * b + S.z * h
        })
      }
    }
  }
  return table
}
/** Triangles between the corners of a step. */
function faces() {
  const idx: number[] = []
  let lo = 0
  for (const { n } of PIECES) {
    const hi = lo + n - 1
    for (let j = lo; j < hi; j++) for (let c = 0; c < 4; c++) { const a = j * 4 + c, b = j * 4 + ((c + 1) % 4); idx.push(a, b, b + 4, a, b + 4, a + 4) }
    idx.push(lo * 4, lo * 4 + 2, lo * 4 + 1, lo * 4, lo * 4 + 3, lo * 4 + 2, hi * 4, hi * 4 + 1, hi * 4 + 2, hi * 4, hi * 4 + 2, hi * 4 + 3)
    lo = hi + 1
  }
  return idx
}
/** Turn that lays a cap flat on the skin at a point. */
const facing = (p: V3) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...normalAt(...p))).toArray() as [number, number, number, number]
const tracks = () => [track(COWL.pivots[0], 0.53, 0.53), track(COWL.pivots[1], 0.535, 0.355)]
/** The parked wipers. `sweep` is how far the arms swing in all. */
export function buildWipers() {
  const T = tracks(), sweep = swing(T[0]), idx = Uint16Array.from(faces())
  return { sweep, idx, front: T.map(t => { const at = t.o.toArray() as V3; return { parked: swept(t, sweep, 0), at, q: facing(at) } }), rear: rearWiper() }
}
/** Both front wipers through the whole stroke, on the grid of the shape files (1/65536 m). Each corner's places follow one another, which packs small. Only fetched once they are switched on. */
export function buildWiperSweep() {
  const T = tracks(), a = swing(T[0]), size = N * 12, S = STEPS + 1
  return T.map(t => { const v = swept(t, a), o = new Float32Array(v.length); for (let c = 0; c < size / 3; c++) for (let i = 0; i < S; i++) for (let x = 0; x < 3; x++) o[(c * S + i) * 3 + x] = Math.round(v[i * size + c * 3 + x] * 65536) / 65536; return o })
}
function rearWiper() {
  const foot = MARK.rearGlass[0], spin = MARK.bodyLine + 0.055, up = foot + 0.032
  const on = (y: number, z: number): V3 => trace(-2.2, y, z, 1, 0, 0)!, path = (n: number, f: (t: number) => [number, number]) => Array.from({ length: n }, (_, i) => on(...f(i / (n - 1))))
  // spindle, up to the elbow, then along the glass towards the passenger side
  const arm = path(16, t => t < 0.45 ? [lerp(spin, up, t / 0.45), lerp(0.185, 0.115, t / 0.45)] : [up + 0.02 * Math.sin(((t - 0.45) / 0.55) * 1.6), lerp(0.115, -0.09, (t - 0.45) / 0.55)])
  const blade = path(14, t => [up + 0.023 - 0.02 * t, lerp(0.045, -0.255, t)]), n = (p: V3[]) => p.map(q => normalAt(...q)), sp = on(spin, 0.185)
  return { arm: merge([strip(arm, n(arm), t => lerp(0.026, 0.011, t), () => 0.012, t => lerp(0.034, 0.026, t)), strip(blade, n(blade), () => 0.009, () => 0.001, t => lerp(0.019, 0.008, Math.abs(2 * t - 1) ** 2), 0.4)]), sp, q: facing(sp) }
}

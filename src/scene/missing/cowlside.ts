/**
 * Rubber seal under the bonnet's rear edge, the two bonnet hinge covers, and the grommet of the bonnet stay. Metres, car axes.
 * PHOTO (seal): right-hand-drive 1.3 i-DSI, close view of the right corner: one fat round bulb along the front of the scuttle panel; about 19 mm, against the 17 mm nut on the strut below it.
 * DRAWING (seal): Honda workshop manual, cowl cover page: hollow bulb on a clip that grips the edge of the panel.
 * PHOTO (covers): a UK car in the rain: at the passenger's end a smooth plate, darker than the grained panel, next to the wing, its inner edge slanting; about 110 mm by 55 mm. The driver's one is narrower, beyond the wiper pivot.
 * UK list: 74144-SAA-000, 74212 and 74222-SAA-E00, 91604-S5A-003.
 */
import * as THREE from 'three'
import { FIELDS, normalAt, topY, warp } from '../../geo/body'
import { COWL } from '../body/marks'
import { done, type V3 } from './shapes'
import { lathe } from '../../geo/mech'
type G = THREE.BufferGeometry
const onTop = (plan: number, z: number): V3 => { let x = plan; for (let k = 0; k < 20; k++) x += plan - warp(x, 0, z)[0]; return [x, topY(x, z), z] }
/** Place on the skin where the bonnet's rear edge begins, as bay/panels.ts finds it for the ledge. */
function ledge(z: number): V3 { let x = COWL.step - 0.4 * z * z; while (x < 1.4 && FIELDS.bonnet(x, topY(x, z), z) > 0.0035) x += 0.002; return [x, topY(x, z), z] }
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }

/** Bulb radii: across the car's length, and upright, where the shut bonnet presses on it */
const RX = 0.0092, RY = 0.0086
function seal(): { bulb: G; clip: G } {
  const n = 72, around = 16, end = 0.607 /* PHOTO (white car, close view): it ends at the inner edge of the bonnet hinge */, line = Array.from({ length: n + 1 }, (_, i) => { const z = -end + (2 * end * i) / n, [x, y] = ledge(z); return new THREE.Vector3(x + 0.0165 /* PHOTO r54, camera solved: 6 mm further forward than first drawn */, y - 0.0365, z) }), C = new THREE.CatmullRomCurve3(line)
  const sweep = (sec: [number, number][], closed: boolean) => {
    const p: number[] = [], ix: number[] = [], m = sec.length, t = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Vector3()
    for (let i = 0; i <= n; i++) { C.getPointAt(i / n, c); C.getTangentAt(i / n, t); s.set(t.z, 0, -t.x).normalize(); for (const [a, b] of sec) p.push(c.x + s.x * a, c.y + b, c.z + s.z * a); if (i) for (let j = 0; j < (closed ? m : m - 1); j++) { const A = (i - 1) * m + j, B = (i - 1) * m + ((j + 1) % m); ix.push(A, B, A + m, B, B + m, A + m) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
  }
  const ring = (k: number): [number, number][] => Array.from({ length: around }, (_, j) => { const a = (j / around) * 2 * Math.PI; return [RX * k * Math.cos(a), RY * k * Math.sin(a)] })
  // cut ends show the hollow
  const ends = [0, n].map(i => { const p = C.getPointAt(i / n), t = C.getTangentAt(i / n), s = new THREE.Vector3(t.z, 0, -t.x).normalize(), v: number[] = [], ix: number[] = []; for (const k of [1, 0.72, 0.72]) for (const [a, b] of ring(k)) v.push(p.x + s.x * a, p.y + b, p.z); const d = (i ? -1 : 1) * 0.012; for (let j = 0; j < around; j++) v[(2 * around + j) * 3 + 2] += d; const e = v.length / 3; v.push(p.x, p.y, p.z + d); for (let j = 0; j < around; j++) { const q = (j + 1) % around; for (const r of [0, 1]) { const A = r * around + j, B = r * around + q; i ? ix.push(A, B, A + around, B, B + around, A + around) : ix.push(A, A + around, B, B, A + around, B + around) } i ? ix.push(2 * around + j, 2 * around + q, e) : ix.push(2 * around + q, 2 * around + j, e) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals(); return g })
  // grip: a channel over the panel's turned-down edge, behind the bulb
  const x = -0.0165
  return { bulb: done([sweep(ring(1), true), ...ends]), clip: done([sweep([[x + 0.0024, -0.006], [x + 0.0024, 0.0062], [x + 0.0014, 0.0072]], false), sweep([[-RX * 0.94, 0.003], [x + 0.0024, 0.005], [x + 0.0024, -0.004], [-RX * 0.94, -0.003]], false)]) }
}

/** One cover: a thin plate on top of the panel, following it, with its edges rounded over. `a` and `b`: inner and outer edge at the front, then at the back. */
function cover(front: [number, number], rear: [number, number], v0: number): G {
  const nu = 20, nv = 14, p: number[] = [], ix: number[] = [], tight = (t: number) => t < 0.12 ? (t / 0.12) ** 2 * 0.06 : t > 0.88 ? 1 - ((1 - t) / 0.12) ** 2 * 0.06 : 0.06 + ((t - 0.12) / 0.76) * 0.88
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
    const u = tight(i / nu), v = tight(j / nv); let z = 0; const f = front[0] + (front[1] - front[0]) * u, r = rear[0] + (rear[1] - rear[0]) * u; z = r + (f - r) * v
    let c: number = COWL.step; while (c < 1.4 && FIELDS.bonnet(...onTop(c, z)) > 0.0035) c += 0.002
    // rounded corners: the plate's depth is less at its two ends
    const e = Math.min(u, 1 - u) * Math.abs(front[1] - front[0]), R = 0.007, cut = e < R ? R - Math.sqrt(R * R - (R - e) ** 2) : 0, lo = v0 + cut, hi = c - 0.0025 - cut, q = onTop(lo + (hi - lo) * v, z), m = normalAt(...q)
    const d = Math.min(e, v * (hi - lo), (1 - v) * (hi - lo)), h = 0.0064 + 0.0027 * Math.sqrt(Math.min(1, d / 0.0022))
    p.push(q[0] + m[0] * h, q[1] + m[1] * h, q[2] + m[2] * h)
    if (i && j) { const B = i * (nv + 1) + j, A = B - nv - 1; front[1] > front[0] ? ix.push(A - 1, B - 1, A, A, B - 1, B) : ix.push(A - 1, A, B - 1, A, B, B - 1) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g
}
/** Bush in the inner wing that the stay's bent end turns in. DRAWING; size EST. */
const grommet = () => lathe([[0.0042, -0.007], [0.0066, -0.007], [0.0082, -0.0045], [0.0062, -0.002], [0.0062, 0], [0.0108, 0.0002], [0.0112, 0.0014], [0.0098, 0.0032], [0.0062, 0.0046], [0.0042, 0.0048], [0.0042, -0.007]], 'y', [0, 0, 0], 32)

export const buildCowlSide = () => ({ ...seal(), covers: done([cover([-0.548, -0.651], [-0.563, -0.649], 1.291), cover([0.614, 0.651], [0.618, 0.649], 1.281)]), grommet: done([grommet()]) })

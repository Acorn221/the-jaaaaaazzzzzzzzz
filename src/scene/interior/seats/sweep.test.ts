import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { describe, expect, it } from 'vitest'
import { floorTop } from '../../chassis/geo'
import { buildBoot } from '../boot/geo'
import { buildConsole } from '../console/geo'
import { buildSeats } from './build'
import { ease, type Mode } from './linkage'
import { advance, FRONT, limitNote, restFor, slideOf, still, type Live, type Side } from './motion'
import { frontParts, rearParts, type Placed } from './pose'

/* Runs the seats' real movement, frame by frame, and looks for parts that pass through each other. Door trims, belts and pillars belong to other modules and were checked by hand with the same poses. */
type P = { n: string; g: THREE.BufferGeometry; m: THREE.Matrix4 }
const B = buildSeats() as unknown as Record<string, Record<string, THREE.BufferGeometry>> & { L: { m: number }; R: { m: number } }
const trees = new Map<THREE.BufferGeometry, MeshBVH>(), tree = (g: THREE.BufferGeometry) => { let t = trees.get(g); if (!t) { trees.set(g, t = new MeshBVH(g)); (g as unknown as { boundsTree: MeshBVH }).boundsTree = t } return t }
const box = (p: P) => { if (!p.g.boundingBox) p.g.computeBoundingBox(); return p.g.boundingBox!.clone().applyMatrix4(p.m) }
const hit = (a: P, b: P) => box(a).intersectsBox(box(b)) && !!tree(a.g) && tree(b.g).intersectsGeometry(a.g, b.m.clone().invert().multiply(a.m))
/** Bolted to the floor or to each other on purpose, or a sewing line lying on its own cloth. */
const FIXED = /Seam|hem|pins|brackets|guides|striker|cable|feet|flap/
const list = (n: string, geo: Record<string, unknown>, pl: Placed): P[] => Object.entries(pl).filter(([k]) => geo[k] && !FIXED.test(k)).map(([k, m]) => ({ n: `${n}.${k}`, g: geo[k] as THREE.BufferGeometry, m }))
const rear = (k: Side, s: Live) => list(k, B[k], rearParts(k, B[k].m as number, s)).filter(p => s.off === 0 || !/rest|posts/.test(p.n))
const front = (k: Side, s: Live, recline = 0) => list('front', B.front, frontParts(k === 'L' ? -1 : 1, { slide: slideOf(s), recline }).moving)
const clashes = (a: P[], b: P[]) => a.flatMap(x => b.filter(y => hit(x, y)).map(y => `${x.n} / ${y.n}`))
const v = new THREE.Vector3(), A = new THREE.Vector3(), C = new THREE.Vector3(), CARPET = 0.012
const sunk = (ps: P[]) => ps.flatMap(p => { let low = 1; const a = p.g.attributes.position, ix = p.g.index, n = ix ? ix.count : a.count, at = (i: number) => (ix ? ix.getX(i) : i); if (box(p).min.y > 0.47) return []
  // along every edge as well as at its ends: a long flat panel can touch in the middle
  for (let i = 0; i < n; i += 3) for (let e = 0; e < 3; e++) { A.fromBufferAttribute(a as never, at(i + e)).applyMatrix4(p.m); C.fromBufferAttribute(a as never, at(i + ((e + 1) % 3))).applyMatrix4(p.m); if (Math.min(A.y, C.y) > 0.47) continue; const k = Math.max(1, Math.ceil(A.distanceTo(C) / 0.02)); for (let q = 0; q < k; q++) { v.lerpVectors(A, C, q / k); low = Math.min(low, v.y - floorTop(v.x, v.z, false) - CARPET) } } return low < 0 ? [`${p.n} ${(low * 1000).toFixed(1)} mm in the carpet`] : [] })
const con: P[] = [], boot: P[] = []; const walk = (o: unknown, n: string, to: P[]) => { if (o instanceof THREE.BufferGeometry) to.push({ n, g: o, m: new THREE.Matrix4() }); else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) walk(x, n + '.' + k, to) }
walk(buildConsole(), 'console', con); walk(buildBoot(), 'boot', boot)

/** Runs one side until it is still, looking at every fourth frame while the seat swings and every eighth otherwise. */
function play(k: Side, s: Live, mode: Mode, at: number, fitted: boolean, look: (s: Live) => void) {
  for (let i = 0; i < 900; i++) { const was = JSON.stringify(s); advance(s, mode, at, fitted, 1 / 60); if (i % (s.dive > 0 && s.dive < 1 ? 4 : 8) === 0) look(s); if (JSON.stringify(s) === was) { look(s); return i } }
  throw new Error('never came to rest')
}
describe('folding the rear seats', () => {
  for (const k of ['L', 'R'] as const) for (const at of [FRONT.back, 0, FRONT.fold]) it(`${k}: front seat at ${at * 1000} mm, flat, back up, tall and down, touching nothing`, () => {
    const s = still(), bad = new Set<string>(); s.rest = at
    const look = (q: Live) => { const r = rear(k, q); for (const c of [...clashes(r, front(k, q)), ...sunk(r), ...clashes(r, boot), ...(k === 'L' ? clashes(r, con) : [])]) bad.add(`${c} at dive ${ease(q.dive).toFixed(2)} tip ${ease(q.tip).toFixed(2)} front ${(slideOf(q) * 1000).toFixed(0)}`) }
    play(k, s, 'flat', at, true, look); expect(s.dive).toBe(1); expect(s.up).toBe(0); expect(slideOf(s)).toBeCloseTo(restFor(at, true))
    play(k, s, 'normal', at, true, look); expect(s.up).toBe(1); expect(slideOf(s)).toBeCloseTo(at)
    play(k, s, 'up', at, true, look); play(k, s, 'normal', at, true, look)
    expect([...bad]).toEqual([])
  }, 120000)
  it('needs the front seat moved: without that the head restraint would hit it', () => {
    const s = { ...still(), dive: 0.62, up: 0 }; expect(clashes(rear('R', s), front('R', s)).length).toBeGreaterThan(0)
  })
  it('keeps the two sections apart in any combination', () => {
    const far = (k: Side) => { let lo = 9, hi = -9; for (let i = 0; i <= 10; i++) for (const s of [{ ...still(), dive: i / 10 }, { ...still(), tip: i / 10 }]) for (const p of rear(k, s)) { const b = box(p); lo = Math.min(lo, b.min.z); hi = Math.max(hi, b.max.z) } return [lo, hi] }
    expect(far('L')[1]).toBeLessThanOrEqual(far('R')[0] + 1e-4)
  })
  it('lets the reclined front seat rest on the folded one, not in it', () => {
    const s = { ...still(), dive: 1, up: 0 }; for (const r of [0, 0.25, 0.5, 0.75, 1]) expect(clashes(front('L', s, r), rear('L', s))).toEqual([])
  })
  it('says so when the front seat cannot go back to where it was', () => {
    expect(limitNote({ L: 0, R: 0 }, { L: 'flat', R: 'flat' })).toBe(''); expect(limitNote({ L: 0, R: -0.04 }, { L: 'flat', R: 'flat' })).toMatch(/driver's seat stops 40 mm short/)
  })
  it('takes a head restraint out only while the seat is upright', () => {
    const s = still(); play('R', s, 'flat', 0, true, () => {}); play('R', s, 'flat', 0, false, () => {}); expect(s.off).toBe(0)
    play('R', s, 'normal', 0, false, () => {}); expect(s.off).toBe(1); play('R', s, 'normal', 0, true, () => {}); expect(s.off).toBe(0)
  })
})

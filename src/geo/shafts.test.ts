/** Both gearbox shafts as they are built up on the bench: every part can slide on, nothing floats and nothing cuts into its neighbour. */
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { buildGearbox } from '../scene/gearbox/build'
import * as L from '../scene/gearbox/layout'

type G = THREE.BufferGeometry
const g = buildGearbox(), s = g.s, P = L.PLANE, Y = L.SYNC, at = (x: G, z: number) => x.clone().translate(0, 0, z)
/** Parts in fitting order. `sleeve` = which way the sleeves are pushed. */
const main = (d: number): [string, G][] => [['shaft', s.shaft], ['needle3', s.needle3], ['gear3', at(g.pairs[2].main, P[2])], ['ring3', g.ring3], ['wire3', g.wire3], ['hub34', s.hub34], ['sleeve34', at(g.sleeveB, Y.b.z + d)], ['wire4', g.wire4], ['ring4', g.ring4], ['gear4', at(g.pairs[3].main, P[3])], ['needle4', s.needle4], ['collar45', s.collar45], ['needle5', s.needle5], ['gear5', at(g.pairs[4].main, P[4])], ['ring5', g.ring5], ['wire5', g.wire5], ['hub5', s.hub5], ['sleeve5', at(g.sleeveC, Y.c.z + d)], ['wireR', g.wireR], ['ringR', g.ringR], ['collar5', s.collar5], ['cone', s.cone], ['bearing', s.brg.rear.steel]]
const counter = (d: number): [string, G][] => [['shaft', s.counter], ['needle1', s.needle1], ['gear1', at(g.pairs[0].counter, P[0])], ['damper1', s.damper1], ['ring1', g.ring1], ['wire1', g.wire1], ['hub12', s.hub12], ['sleeve12', at(g.sleeveA, Y.a.z + d)], ['wire2', g.wire2], ['ring2', g.ring2], ['damper2', s.damper2], ['collar2', s.collar2], ['needle2', s.needle2], ['gear2', at(g.pairs[1].counter, P[1])], ['gear3c', at(g.pairs[2].counter, P[2])], ['gear4c', at(g.pairs[3].counter, P[3])], ['gear5c', at(g.pairs[4].counter, P[4])], ['bearingIn', s.brg.inn.steel], ['bearingOut', s.brg.out.steel], ['washer22', s.washer22], ['nut', s.nut]]
const flat = (x: G) => (x.index ? x.toNonIndexed() : x).attributes.position.array as Float32Array
const range = (x: G, r0 = 0, r1 = 1): [number, number] => { const a = flat(x); let lo = 9, hi = -9; for (let i = 0; i < a.length; i += 3) { const r = Math.hypot(a[i], a[i + 1]); if (r >= r0 && r <= r1) { lo = Math.min(lo, a[i + 2]); hi = Math.max(hi, a[i + 2]) } } return [lo, hi] }

/** Pairs whose surfaces cross over more than 0.2 mm both along the shaft and across it. Faces that only touch do not count. */
function cuts(S: [string, G][], fine: RegExp) {
  const out: string[] = [], F = S.map(([n, x]) => [n, flat(x), ...range(x)] as const), C = 0.004, id = (v: number) => Math.floor((v + 0.1) / C)
  const cells = (Q: Float32Array, k: number) => { const c: number[] = [], x = [Q[k], Q[k + 3], Q[k + 6]], y = [Q[k + 1], Q[k + 4], Q[k + 7]]; for (let i = id(Math.min(...x)); i <= id(Math.max(...x)); i++) for (let j = id(Math.min(...y)); j <= id(Math.max(...y)); j++) c.push(i * 1000 + j); return c }
  for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
    const [n, A, a0, a1] = F[i], [m, B, b0, b1] = F[j], lo = Math.max(a0, b0), hi = Math.min(a1, b1); if (hi <= lo || fine.test(`${n}/${m}`)) continue
    const near = (Q: Float32Array) => { const r: number[] = []; for (let k = 0; k < Q.length; k += 9) if (Math.max(Q[k + 2], Q[k + 5], Q[k + 8]) >= lo && Math.min(Q[k + 2], Q[k + 5], Q[k + 8]) <= hi) r.push(k); return r }
    const grid = new Map<number, number[]>(); for (const k of near(B)) for (const c of cells(B, k)) { const l = grid.get(c); if (l) l.push(k); else grid.set(c, [k]) }
    const r = [1, 0], z = [1, -1], o = new THREE.Vector3(), e = new THREE.Vector3(), t = [0, 1, 2].map(() => new THREE.Vector3()), ray = new THREE.Ray(), hit = new THREE.Vector3()
    const edges = (Q: Float32Array, a: number, T: Float32Array, u: number) => { t.forEach((v, q) => v.fromArray(T, u + q * 3)); for (let q = 0; q < 3; q++) { o.fromArray(Q, a + q * 3); e.fromArray(Q, a + ((q + 1) % 3) * 3).sub(o); const len = e.length(); if (len < 1e-9) continue; ray.set(o, e.divideScalar(len)); if (ray.intersectTriangle(t[0], t[1], t[2], false, hit) && hit.distanceTo(o) <= len) { const h = Math.hypot(hit.x, hit.y); r[0] = Math.min(r[0], h); r[1] = Math.max(r[1], h); z[0] = Math.min(z[0], hit.z); z[1] = Math.max(z[1], hit.z) } } }
    for (const a of near(A)) { const seen = new Set<number>(); for (const c of cells(A, a)) for (const u of grid.get(c) ?? []) if (!seen.has(u)) { seen.add(u); edges(A, a, B, u); edges(B, u, A, a) } }
    if (r[1] - r[0] > 0.0002 && z[1] - z[0] > 0.0002) out.push(`${n}/${m} r ${(r[0] * 1000).toFixed(1)}-${(r[1] * 1000).toFixed(1)} z ${(z[0] * 1000).toFixed(1)}..${(z[1] * 1000).toFixed(1)}`)
  }
  return out
}

describe('gearbox shafts on the bench', () => {
  // splines: teeth of both parts share the same flanks. A sleeve in gear also shares them with the gear's own dog teeth
  const SPLINED = /shaft\/(hub|gear[345]c)|hub\w+\/sleeve|sleeve34\/ring4/, IN_GEAR = /gear\d\/sleeve|sleeve\w+\/(gear\d|ring\w)$|ring\w\/sleeve/
  it('no part cuts into another, in neutral', () => { expect(cuts(main(0), SPLINED)).toEqual([]); expect(cuts(counter(0), SPLINED)).toEqual([]) }, 60000)
  it('nor with every sleeve pushed either way', () => { for (const d of [L.TRAVEL, -L.TRAVEL]) for (const S of [main(d), counter(d)]) expect(cuts(S, new RegExp(`${SPLINED.source}|${IN_GEAR.source}`))).toEqual([]) }, 60000)
  it('the parts Honda clamps together touch: nothing floats', () => {
    const gap = (a: G, b: G, r0: number, r1: number, i: number) => { const x = range(a, r0, r1)[0], y = range(b, r0, r1)[1]; expect(x, `points in the band, pair ${i}`).toBeLessThan(1); expect(y, `points in the band, pair ${i}`).toBeGreaterThan(-1); return Math.abs(x - y) }
    for (const [i, [a, b, r0, r1]] of ([[s.hub34, s.collar45, 0.0148, 0.0176], [s.collar45, s.hub5, 0.0141, 0.0192], [s.hub5, s.collar5, 0.013, 0.0176], [s.collar5, s.brg.rear.steel, 0.0129, 0.0135],
      [s.hub12, s.collar2, 0.017, 0.0199], [s.collar2, at(g.pairs[2].counter, P[2]), 0.017, 0.0199], [at(g.pairs[4].counter, P[4]), s.brg.inn.steel, 0.0145, 0.017], [s.brg.inn.steel, s.brg.out.steel, 0.0126, 0.017]] as [G, G, number, number][]).entries()) expect(gap(a, b, r0, r1, i), `pair ${i}`).toBeLessThan(0.0004)
  })
  it('every part passes over what lies beyond its own place on the shaft', () => {
    const tip = (shaft: G, z: number) => { const a = flat(shaft); let r = 0; for (let i = 0; i < a.length; i += 3) if (a[i + 2] < z - 0.0001) r = Math.max(r, Math.hypot(a[i], a[i + 1])); return r }
    const bore = (x: G) => { const a = flat(x); let r = 1; for (let i = 0; i < a.length; i += 3) r = Math.min(r, Math.hypot(a[i], a[i + 1])); return r }
    for (const [shaft, S] of [[s.shaft, main(0)], [s.counter, counter(0)]] as const) for (const [n, x] of S.slice(1)) if (!/hub|gear[345]c|nut/.test(n)) expect(tip(shaft, range(x)[0]) - bore(x), n).toBeLessThan(0.0001)
    // splined parts: the teeth beyond are no taller than the ones they sit on
    const tall = (shaft: G, x: G) => { const [a, b] = range(x, 0, 0.018), p = flat(shaft); let r = 0; for (let i = 0; i < p.length; i += 3) if (p[i + 2] <= b && p[i + 2] >= a) r = Math.max(r, Math.hypot(p[i], p[i + 1])); return tip(shaft, a) - r }
    for (const [shaft, x] of [[s.shaft, s.hub34], [s.shaft, s.hub5], [s.counter, s.hub12]] as const) expect(tall(shaft, x)).toBeLessThan(0.0001)
  })
  it('each sleeve reaches the dog teeth of both its gears', () => {
    for (const [y, x, both] of [[Y.a, g.sleeveA, true], [Y.b, g.sleeveB, true], [Y.c, g.sleeveC, false]] as const) { const [lo, hi] = range(x, 0, y.r), dogs = y.hub / 2 + 0.0039; expect(hi + L.TRAVEL).toBeGreaterThan(dogs + 0.001); if (both) expect(-lo + L.TRAVEL).toBeGreaterThan(dogs + 0.001) }
  })
  it('friction dampers: a tall broad ring, fingers at the hub in its grooves, lining at the gear, clear of the hub\'s web', () => {
    for (const [d, dir] of [[s.damper1, 1], [s.damper2, -1]] as const) {
      const from = (r: [number, number]) => r.map(z => dir * (z - Y.a.z)).sort((p, q) => p - q), all = from(range(d)), finger = from(range(d, 0, 0.0238)), lining = from(range(d, 0.026))
      expect(all[0]).toBeGreaterThan(0.0015); expect(finger[0]).toBeCloseTo(all[0], 5); expect(finger[1]).toBeLessThan(lining[0]); expect(lining[1]).toBeLessThan(L.BOSS_A)
      const a = flat(d); let r0 = 1, r1 = 0; for (let i = 0; i < a.length; i += 3) { const r = Math.hypot(a[i], a[i + 1]); r0 = Math.min(r0, r); r1 = Math.max(r1, r) } expect((all[1] - all[0]) / (r1 - r0)).toBeCloseTo(1.36, 0)
    }
  })
  it('lengths along the shafts agree with Honda\'s side views', () => {
    // [model, drawings' mean, tolerance] in mm. Countershaft views scaled on the 52 mm bearing, mainshaft views on the 72 mm one
    const F = L.FACE / 2, mm = (v: number) => v * 1000, [lo, hi] = range(g.sleeveA)
    for (const [n, v, want, tol] of [
      ['2nd gear\'s outer to 1st gear\'s inner tooth face', mm(P[0] - P[1] - 2 * F + 2 * F), 60.2, 2], ['between the mainshaft\'s 1st and 2nd gears', mm(P[0] - P[1]), 59.8, 2], ['1st/2nd sleeve', mm(hi - lo), 27.9, 1],
      ['1st gear to the bearings\' outer face', mm(P[0] + F - (L.BEARING.counterRear.z - 0.0215)), 195.3, 3], ['straight teeth on the mainshaft', mm(L.REV_SPUR[0] - L.REV_SPUR[1]), 14.7, 1],
    ] as [string, number, number, number][]) expect(Math.abs(v - want), `${n}: ${v.toFixed(1)} against ${want}`).toBeLessThan(tol)
  })
  it('reverse: the idler meets both gears when it is in, and neither when it is parked, even with the sleeve in 2nd', () => {
    const [lo, hi] = [Math.min(...L.REV_SPUR), Math.max(...L.REV_SPUR)], w = L.IDLER_W / 2
    expect(L.REV_Z - w).toBeGreaterThan(lo); expect(L.REV_Z + w).toBeLessThan(hi); expect(L.IDLER_OUT + w).toBeLessThan(lo); expect(L.IDLER_OUT + w).toBeLessThan(L.REV_Z - L.REV_W / 2 - L.TRAVEL)
  })
})

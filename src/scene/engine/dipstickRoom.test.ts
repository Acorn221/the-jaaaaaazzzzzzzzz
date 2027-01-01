import * as THREE from 'three'
import { beforeAll, describe, expect, it } from 'vitest'
import { DEG, TDC, THROW, rodAngle } from '../../sim/kinematics'
import { buildAncillaries } from './ancillaryShapes'
import { buildCastings } from './castingShapes'
import { CZ, TILT } from './dims'
import { BLADE, DIP_FOOT, DIP_OUT, DIP_TOP, DIP_UP, LOOP, MARKS, NECK, PATH, dipstick } from './dipstickShape'
import { movingShapes } from './moving'

/** The dipstick stands clear of what is round it and can be pulled out. Upright powertrain axes, metres. */
type G = THREE.BufferGeometry
let cast: ReturnType<typeof buildCastings>, anc: ReturnType<typeof buildAncillaries>, d: ReturnType<typeof dipstick>
const upright = (g: G) => g.clone().rotateZ(TILT)
beforeAll(() => { cast = buildCastings(); anc = buildAncillaries(); d = dipstick() }, 120000)
const tris = (g: G) => { const n = g.index ? g.toNonIndexed() : g, p = n.attributes.position, o: { t: THREE.Vector3[]; b: THREE.Box3 }[] = []; for (let i = 0; i < p.count; i += 3) { const t = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, i + k)); o.push({ t, b: new THREE.Box3().setFromPoints(t) }) } return o }
/** First place where an edge of one shape goes through a face of the other, either way round */
function meet(a: G, b: G) {
  const A = tris(a), B = tris(b), box = (s: typeof A) => s.reduce((o, f) => o.union(f.b), new THREE.Box3()), both = box(A).intersect(box(B)); if (both.isEmpty()) return null
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), near = (s: typeof A) => s.filter(f => f.b.intersectsBox(both)), NA = near(A), NB = near(B)
  for (const [P, Q] of [[NA, NB], [NB, NA]]) for (const f of P) for (const g of Q) if (f.b.intersectsBox(g.b)) for (let e = 0; e < 3; e++) {
    const p = f.t[e], q = f.t[(e + 1) % 3], l = p.distanceTo(q); if (l < 1e-7) continue; ray.origin.copy(p); ray.direction.copy(q).sub(p).divideScalar(l)
    if (ray.intersectTriangle(g.t[0], g.t[1], g.t[2], false, hit) && hit.distanceTo(p) < l) return hit.toArray().map(v => Math.round(v * 1000)).join()
  }
  return null
}
const flat = (o: unknown, name = ''): [string, G][] => o instanceof THREE.BufferGeometry ? [[name, o]] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => flat(v, name ? `${name}.${k}` : k)) : []

describe('dipstick', () => {
  it('stands as in the photos and in the manual', () => {
    const top = DIP_TOP.map((v, i) => v + DIP_UP[i] * (NECK + LOOP)), way = Math.atan2(DIP_UP[0], DIP_UP[1]) / DEG
    expect(Math.hypot(top[0] - 218, top[1] - 336), 'top of the loop').toBeLessThan(15); expect(way).toBeGreaterThan(9); expect(way).toBeLessThan(14)
    expect(Math.max(...PATH.map(p => p[2])) - Math.min(...PATH.map(p => p[2])), 'slant across the car').toBeLessThan(8)
  })
  it('has its tube, stick and handle clear of the engine and of the parts on it', () => {
    const bad: string[] = [], others = [...flat(anc).filter(([k]) => !k.startsWith('dip') && k !== 'pipeClamps'), ...(['block', 'head', 'cover', 'bridge', 'chainCase'] as const).map((k): [string, G] => [k, upright(cast[k])])]
    for (const [n, g] of flat(d)) for (const [k, o] of others) { if (n === 'stay' && k === 'pipe') continue; const h = meet(g, o); if (h) bad.push(`${n} in ${k} at ${h}`) }
    expect(bad).toEqual([])
  })
  it('lets the stick be pulled out', () => {
    const bad: string[] = [], others = flat(anc).filter(([k]) => !k.startsWith('dip'))
    for (let s = 0; s <= 460; s += 20) { const g = d.handle.clone().translate(DIP_UP[0] * s / 1000, DIP_UP[1] * s / 1000, 0); for (const [k, o] of others) { const h = meet(g, o); if (h) bad.push(`${s} mm up: ${k} at ${h}`) } }
    expect(bad).toEqual([])
  }, 60000)
  it('keeps the blade off the connecting rods and above the floor of the pan', () => {
    const blade = d.blade.clone().rotateZ(-TILT), r = movingShapes.rodGeo()
    for (let i = 0; i < 4; i++) for (let a = 0; a < 360; a += 15) { const phi = a * DEG + TDC + THROW[i], M = new THREE.Matrix4().makeRotationZ(rodAngle(i, a)).setPosition(0.04 * Math.sin(phi), 0.04 * Math.cos(phi), CZ[i] / 1000); for (const g of [r.rod, r.bolts]) expect(meet(blade, g.clone().applyMatrix4(M)), `rod ${i + 1} at ${a}`).toBeNull() }
    const pan = new THREE.Mesh(upright(cast.sump), new THREE.MeshBasicMaterial({ side: 2 })), ray = new THREE.Raycaster(), end = DIP_FOOT.map((v, i) => (v - DIP_OUT[i] * BLADE) / 1000)
    ray.set(new THREE.Vector3(end[0], end[1], end[2]), new THREE.Vector3(0, -1, 0)); const floor = ray.intersectObject(pan)[0]; expect(floor.distance * 1000).toBeGreaterThan(10)
  }, 60000)
  it('has its marks where the pan holds about what Honda fills in', () => {
    const pan = new THREE.Mesh(upright(cast.sump), new THREE.MeshBasicMaterial({ side: 2 })), ray = new THREE.Raycaster(), step = 8, floor: number[] = []
    for (let z = -100; z < 208; z += step) for (let x = -90; x < 100; x += step) { ray.set(new THREE.Vector3(x / 1000, -0.24, z / 1000), new THREE.Vector3(0, 1, 0)); const h = ray.intersectObject(pan).map(q => q.point.y * 1000); if (h.length < 2 || h[0] > -60) continue; let i = 1; while (i + 1 < h.length && h[i + 1] - h[i] < 0.6) i++; if (h[i] - h[0] < 14) floor.push(h[i]) }
    const litres = (y: number) => floor.reduce((s, f) => s + Math.max(0, y - f), 0) * step * step / 1e6, [hi, lo] = MARKS.map(s => litres(DIP_FOOT[1] - DIP_OUT[1] * s))
    expect(Math.abs(hi - 3.5), `litres at the upper mark: ${hi.toFixed(2)}`).toBeLessThan(0.3); expect(Math.abs(hi - lo - 1), `litres between the marks: ${(hi - lo).toFixed(2)}`).toBeLessThan(0.3)
  })
})

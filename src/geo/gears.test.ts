import * as Q from '../scene/gearbox/small'
import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { COUNTER, DIFF, ENGINE_AT, FINAL_CD } from '../data/layout'
import { DIRECTIONS } from '../data/rebuild'
import { GEARBOX } from '../data/spec'
import { sleeve } from '../scene/gearbox/synchro'
import { COVER_HOLES, FACE_HOLES, toPhoto } from '../scene/gearbox/face'
import { pack } from '../perf/pack'
import { buildGearbox, layOut } from '../scene/gearbox/build'
import { GEARBOX_ITEMS } from '../scene/gearbox/items'
import { buildShaft } from '../scene/gearbox/Driveshafts'
import { buildHousing, room } from '../scene/gearbox/housing'
import * as L from '../scene/gearbox/layout'
import { WALL_IN } from '../scene/gearbox/trace'
import { polySD } from './body'
import { gearOutline, meshAngle, type V2 } from './gears'

const place = (p: V2[], a: number, x: number, y: number): V2[] => p.map(([u, v]) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)])
/** Deepest overlap between two meshed gears over one tooth of rotation. */
function overlap(nA: number, rA: number, nB: number, rB: number, beta: number) {
  const A = gearOutline(nA, rA), B = gearOutline(nB, rB), cx = (rA + rB) * Math.cos(beta), cy = (rA + rB) * Math.sin(beta)
  let deep = 0, touch = Infinity
  for (let k = 0; k < 8; k++) {
    const a = 1.234 + (k / 8) * ((2 * Math.PI) / nA), pa = place(A, a, 0, 0), pb = place(B, meshAngle(a, nA, nB, beta), cx, cy)
    for (const [x, y] of pb) if (Math.hypot(x, y) < rA * 1.2) { const d = polySD(pa, x, y); deep = Math.max(deep, -d); touch = Math.min(touch, Math.abs(d)) }
  }
  return { deep, touch }
}
describe('gears', () => {
  it('put the shafts at the right centre distances', () => {
    expect(Math.hypot(...COUNTER)).toBeCloseTo(L.CD, 9)
    expect(Math.hypot(DIFF[0] - COUNTER[0], DIFF[1] - COUNTER[1])).toBeCloseTo(FINAL_CD, 9)
    expect(Math.hypot(...L.IDLER)).toBeCloseTo(L.REV_R[0] + L.REV_R[1], 9)
    expect(Math.hypot(COUNTER[0] - L.IDLER[0], COUNTER[1] - L.IDLER[1])).toBeCloseTo(L.REV_R[1] + L.REV_R[2], 9)
  })
  const f = GEARBOX.final, r = GEARBOX.reverse
  const pairs: [string, number, number, number, number, number][] = [
    ...GEARBOX.teeth.map(([a, b], i) => [`gear ${i + 1}`, a, L.pitch(i)[0], b, L.pitch(i)[1], L.BETA] as [string, number, number, number, number, number]),
    ['final', f[0], L.FINAL_R[0], f[1], L.FINAL_R[1], L.BETA_D],
    ['reverse in', r[0], L.REV_R[0], L.IDLER_N, L.REV_R[1], L.BETA_MI], ['reverse out', L.IDLER_N, L.REV_R[1], r[1], L.REV_R[2], L.BETA_IC],
  ]
  it.each(pairs)('%s interleaves without the teeth cutting into each other', (_n, a, ra, b, rb, beta) => {
    const o = overlap(a, ra, b, rb, beta)
    expect(o.deep).toBeLessThan(0.00012); expect(o.touch).toBeLessThan(0.0003)
  })
  it('reverse gears on the two shafts do not touch each other directly', () => expect(L.REV_R[0] + L.REV_R[2] + 2 * L.REV_M).toBeLessThan(L.CD))
  it('the idler clears the reverse teeth when parked, even with 2nd selected, and never reaches 1st or 2nd', () => {
    const ring = L.REV_Z - L.TRAVEL - L.REV_W / 2
    expect(L.IDLER_OUT + L.IDLER_W / 2).toBeLessThan(ring + 1e-4)
    expect(L.IDLER_OUT - L.IDLER_W / 2).toBeGreaterThan(L.PLANE[1] + L.FACE / 2)
    expect(L.REV_Z + L.IDLER_W / 2).toBeLessThan(L.PLANE[0] - L.FACE / 2)
    expect(L.REV_Z + L.TRAVEL + L.REV_W / 2).toBeLessThan(L.PLANE[0] - L.FACE / 2)
  })
  it('uses the reverse ratio from the manual, 3.230', () => expect(r[1] / r[0]).toBeCloseTo(3.23, 2))

  it.each(['a', 'b', 'c'] as const)('sleeve %s is open in the middle so the hub fits inside', k => {
    const y = L.SYNC[k], p = sleeve(k, 0, L.FORK_W[0]).attributes.position
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, v = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3
      expect(Math.hypot(x, v)).toBeGreaterThan(y.r * 0.9)
    }
  })
  it('the parked idler clears the 1st/2nd sleeve body', () => expect(L.SYNC.a.body + L.REV_R[1] + 0.95 * L.REV_M).toBeLessThan(L.REV_R[1] + L.REV_R[2]))
  it('the casing leaves room for the ring gear and the reverse idler', () => {
    for (const [[x, y], r] of [[DIFF, L.FINAL_R[1]], [L.IDLER, L.REV_R[1]]] as [V2, number][]) expect(-polySD(WALL_IN, x, y)).toBeGreaterThan(r + 0.004)
  })
  it('keeps every gear and sleeve inside the walls', () => {
    const tip = (r: number, n: number) => r * (1 + 1.9 / n), T = GEARBOX.teeth, w = L.FACE / 2
    const discs: [string, V2, number, number, number][] = [
      ['ring gear', DIFF, tip(L.FINAL_R[1], f[1]), L.FINAL_Z - L.FINAL_W / 2, L.FINAL_Z + L.FINAL_W / 2],
      ...T.flatMap(([a, b], i) => [[`main ${i + 1}`, [0, 0], tip(L.pitch(i)[0], a), L.PLANE[i] - w, L.PLANE[i] + w], [`counter ${i + 1}`, COUNTER, tip(L.pitch(i)[1], b), L.PLANE[i] - w, L.PLANE[i] + w]] as [string, V2, number, number, number][]),
      ['sleeve a', COUNTER, L.SYNC.a.body + 0.006, L.SYNC.a.z - 0.02, L.SYNC.a.z + 0.02], ['sleeve b', [0, 0], L.SYNC.b.body + 0.006, L.SYNC.b.z - 0.018, L.SYNC.b.z + 0.018], ['sleeve c', [0, 0], L.SYNC.c.body + 0.006, L.SYNC.c.z - 0.017, L.SYNC.c.z + 0.017],
      ['idler', L.IDLER, L.REV_R[1] + L.REV_M, L.IDLER_OUT - 0.007, L.REV_Z + 0.007], ['clutch cover', [0, 0], 0.121, -0.2125, -0.205],
    ]
    const tight = discs.map(([n, [x, y], r, z0, z1]) => { let m = 1; for (const z of [z0, (z0 + z1) / 2, z1]) for (let a = 0; a < 72; a++) m = Math.min(m, room(x + r * Math.cos(a / 72 * 2 * Math.PI), y + r * Math.sin(a / 72 * 2 * Math.PI), z)); return [n, Math.round(m * 1e4) / 10] as [string, number] }).filter(q => q[1] < 1)
    expect(tight).toEqual([])
  })
  it('puts the engine bolts where the photos show them, whatever the lean', () => {
    const seen = [[-174.2, -61.1], [-161.7, -24], [-82.4, -173.9], [84.2, -186.7], [120.9, -108.3], [163.4, -22.2], [109.8, 131.2], [-97.2, 141.5]]
    FACE_HOLES.forEach((h, i) => { const [x, y] = toPhoto(h.at); expect(Math.hypot(x - seen[i][0], y - seen[i][1])).toBeLessThan(0.01) })
  })
  it('has no broken numbers in any geometry', () => {
    const bad: string[] = [], walk = (o: unknown, path: string) => {
      if (!o || typeof o !== 'object') return
      const p = (o as { attributes?: { position?: { array: ArrayLike<number> } } }).attributes?.position
      if (p) { if (Array.prototype.some.call(p.array, (v: number) => !Number.isFinite(v))) bad.push(path) } else if (!('isMaterial' in o)) for (const [k, v] of Object.entries(o)) walk(v, path + '.' + k)
    }
    walk(buildHousing(), 'housing'); walk(buildGearbox(), 'gearbox'); walk(buildShaft('L', 0.4, 0), 'left'); walk(buildShaft('R', 0.7, 1.9), 'right'); expect(bad).toEqual([])
  })
  it('selector rods clear the gears and each other', () => {
    const R = L.ROD_XY, d = (a: V2, b: V2) => Math.hypot(a[0] - b[0], a[1] - b[1])
    expect(d(R.A, COUNTER)).toBeGreaterThan(L.pitch(0)[1] + L.ROD_R + 0.001); for (const k of ['A', 'B', 'C'] as const) expect(d(R[k], [0, 0])).toBeGreaterThan(L.SYNC.b.body + L.ROD_R)
    expect(Math.min(d(R.A, R.B), d(R.B, R.C))).toBeGreaterThan(2 * L.ROD_R + 0.004)
  })
  it('makes the right driveshaft the length Honda gives, 787 to 792 mm', () => {
    const mm = (L.OUT_SHOULDER - (L.DIFF_END.R + ENGINE_AT[2])) * 1000
    expect(mm).toBeGreaterThan(787); expect(mm).toBeLessThan(792)
  })
})

describe('gearbox parts catalogue', () => {
  const src = Object.values(import.meta.glob('../data/parts.ts', { eager: true, query: '?raw', import: 'default' }))[0] as string
  const scene = Object.values(import.meta.glob(['../scene/Gearbox.tsx', '../scene/gearbox/Casing.tsx', '../scene/gearbox/Driveshafts.tsx'], { eager: true, query: '?raw', import: 'default' })).join('\n')
  const ids = Object.keys(GEARBOX_ITEMS)
  it('has its own prefix, so spreading it cannot replace another part', () => {
    expect(ids.filter(id => !id.startsWith('gb'))).toEqual([]); expect(src.match(/^ {2}gb\w*:/gm)).toBeNull()
  })
  it('names the page that shows each part', () => { expect(Object.entries(GEARBOX_ITEMS).filter(([, p]) => !/SAA2E\w{10,}|SAHE[A-Z]\d{4}/.test(p.evidence!.note)).map(([id]) => id)).toEqual([]) })
  it('draws every part it lists', () => { expect(ids.filter(id => !new RegExp(`['"]${id}['"]`).test(scene))).toEqual([]) })
  it('warns on every card with a torque, limit or clearance, and shows no part numbers', () => {
    const all = Object.entries(GEARBOX_ITEMS); expect(all.filter(([, p]) => /N·m|kgf|clearance|limit/i.test(p.text) && !/2002 to 2005 manual/.test(p.text)).map(([id]) => id)).toEqual([])
    expect(all.filter(([, p]) => /\b\d{5}-[A-Z0-9]{3}-/.test(p.text + p.evidence!.note)).map(([id]) => id)).toEqual([])
    expect(all.filter(([, p]) => /estimated/i.test(p.evidence!.note) && p.evidence!.level !== 'estimated').map(([id]) => id)).toEqual([])
  })
})

/** Honda's drawings: SAA2E01E34150200000LDAD01, 34150400000LDAD01, 34150719612KBAT10, 34150719632KBAD03. The gears lie towards +z of the outer bearings. */
describe('parts that can go in backwards', () => {
  const g = buildGearbox(), s = g.s, box = (x: THREE.BufferGeometry) => { x.computeBoundingBox(); return x.boundingBox! }, mid = (x: THREE.BufferGeometry) => (box(x).min.z + box(x).max.z) / 2
  /** Mean z of the points further than r from the axis, less that of the points nearer than r */
  const lean = (x: THREE.BufferGeometry, r: number) => { const p = x.attributes.position, a = [0, 0], n = [0, 0]; for (let i = 0; i < p.count; i++) { const k = Math.hypot(p.getX(i), p.getY(i)) > r ? 1 : 0; a[k] += p.getZ(i); n[k]++ } return a[1] / n[1] - a[0] / n[0] }
  it('outer countershaft bearing: groove, snap ring and shield on the locknut side', () => {
    const c = mid(s.brg.out.steel); expect(mid(s.nut)).toBeLessThan(c); expect(L.SNAP_Z).toBeLessThan(c - 0.002); expect(L.SNAP_Z).toBeGreaterThan(box(s.brg.out.steel).min.z); expect(mid(s.snap)).toBeCloseTo(L.SNAP_Z, 5); expect(mid(s.brg.out.seal)).toBeLessThan(L.SNAP_Z)
  })
  it('shields of the mainshaft and carrier bearings face outwards', () => {
    expect(mid(s.brg.rear.seal)).toBeLessThan(mid(s.brg.rear.steel)); expect(mid(s.brg.dR.seal)).toBeGreaterThan(mid(s.brg.dR.steel)); expect(mid(s.brg.dL.seal)).toBeLessThan(mid(s.brg.dL.steel))
  })
  it('dished washers: 36 mm outer edge towards the gears, 22 mm outer edge towards the bearing', () => { expect(lean(s.washer36, 0.0155)).toBeLessThan(0); expect(lean(s.washer22, 0.0145)).toBeGreaterThan(0) })
  it('oil seals: open side into the gearbox', () => { // the lip is on the closed side of the case
    expect(lean(g.sealR, 0.025) * lean(g.sealL, 0.025)).toBeLessThan(0)
  })
  it('final driven gear bolts from the clutch side; 5th sleeve chamfer towards the ball bearing', () => {
    expect(mid(g.ringBolts)).toBeGreaterThan(L.FINAL_Z - 0.006); const p = g.sleeveC.attributes.position; let near = 0, far = 0; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); if (p.getZ(i) < -L.SYNC.c.half + 0.0002) near = Math.max(near, r); if (p.getZ(i) > L.SYNC.c.half - 0.0002) far = Math.max(far, r) } expect(far - near).toBeGreaterThan(0.004)
  })
})

/** Copied from Honda's drawings, clutch end first: LDAD01 of the mainshaft (34150400000) and countershaft (34150200000) pages for the shafts, SAA2E01E34150100000LCAD01
 *  for the clutch end and LCAD02 for the shims, guide plate M and snap ring. The shaft itself stands between the clutch-end parts and the rest. */
const HONDA = {
  main: 'SealInput BearingMainFront Washer36 Washer26 | Needle3 Gear3 Ring3 Spring3 Hub34 Sleeve34 Spring4 Ring4 Gear4 Needle4 Collar45 Needle5 Gear5 Ring5 Spring5 Hub5 Sleeve5 SpringR RingR Collar5 ConeRing BearingMainRear ShimMain OilGuideM',
  counter: 'OilGuideC NeedleCounter | Needle1 Gear1 Damper1 Ring1 Spring1 Hub12 Sleeve12 Spring2 Ring2 Damper2 Gear2 Collar2 Needle2 Gear3c Gear4c Gear5c BearingCounterIn BearingCounterOut SnapRing Washer22 Locknut',
}
describe('gearbox against its sources', () => {
  const g = buildGearbox(), at = layOut(g), ids = (l: string) => l.split(' ').filter(x => x !== '|').map(x => 'gb' + x), JOINT_Z = -0.172 - 0.127
  it('pulled apart, every part of both shafts lies in the order of the drawings', () => { expect(at.main).toEqual(ids(HONDA.main)); expect(at.counter).toEqual(ids(HONDA.counter)) })
  it('final gear and left differential bearing stand where the photos put them', () => {
    expect(JOINT_Z - (L.FINAL_Z - L.FINAL_W / 2)).toBeCloseTo(0.0055, 3); expect(Math.abs(JOINT_Z - (L.DIFF_BRG.L - L.DIFF_BRG.w / 2) - 0.0258)).toBeLessThan(0.003)
  })
  it('countershaft needle bearing has its full 20 mm beside the pinion', () => { const b = L.BEARING.counterFront; expect(b.w).toBe(0.02); expect(b.z - b.w / 2).toBeLessThan(b.z); expect(b.z - b.w / 2).toBeGreaterThan(L.FINAL_Z + L.FINAL_W / 2) })
  it('1st gear clears the final gear; sleeves stop short of the gear teeth; the idler clears its neighbours', () => {
    expect(L.PLANE[0] + L.FACE / 2).toBeLessThan(L.FINAL_Z - L.FINAL_W / 2)
    for (const [s, x, y, geo] of [[L.SYNC.a, 0, 1, g.sleeveA], [L.SYNC.b, 2, 3, g.sleeveB], [L.SYNC.c, 4, 4, g.sleeveC]] as const) { geo.computeBoundingBox(); const b = geo.boundingBox!; expect(s.z + L.TRAVEL + b.max.z).toBeLessThan(L.PLANE[x] - L.FACE / 2); if (x !== y) expect(s.z - L.TRAVEL + b.min.z).toBeGreaterThan(L.PLANE[y] + L.FACE / 2) }
    expect(L.IDLER_OUT + L.IDLER_W / 2).toBeLessThan(L.REV_Z - L.TRAVEL - L.REV_W / 2); expect(L.IDLER_OUT - L.IDLER_W / 2).toBeGreaterThan(L.PLANE[1] + L.FACE / 2)
  })
})

describe('gearbox shapes are made on another thread', () => {
  it('returns only geometries and plain data', () => {
    const move = new Set<ArrayBuffer>()
    expect(() => { pack(buildGearbox(), move); pack(buildHousing(), move) }).not.toThrow(); expect(move.size).toBeGreaterThan(100)
  })
})

describe('clutch cover', () => {
  it('puts its two housing bolts in the holes measured on the photo', () => {
    const p = buildGearbox().lower.bolts.attributes.position
    for (const [x, y] of COVER_HOLES) { let n = 0; for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i) - x, p.getY(i) - y) < 0.0035) n++; expect(n).toBeGreaterThan(8) }
  })
})

describe('front mount bosses', () => {
  it('leaves room for a bracket beyond each of the three bosses', () => {
    const p = buildHousing().rear.attributes.position
    for (const [bx, by, z] of [[42, -55, 343], [71, -2, 331], [69, 44, 304]]) {
      let near = 99
      for (let i = 0; i < p.count; i++) { const [x, y] = toPhoto([p.getX(i), p.getY(i)]); if (-p.getZ(i) * 1000 - 172 > z + 1.5) near = Math.min(near, Math.hypot(x - bx, y - by)) }
      expect(near, `boss ${bx}/${by}`).toBeGreaterThan(11)
    }
  })
})

/** Honda's parts catalogue for the 2008 UK 1.4 SE manual: SAHEM0100, 0200, 0600, SAHEE1800, SAHEB2100 */
describe('parts and sizes from the 2008 catalogue', () => {
  const g = buildGearbox(), size = (x: THREE.BufferGeometry) => { x.computeBoundingBox(); return x.boundingBox!.getSize(new THREE.Vector3()) }
  it('has every part the first audit missed', () => { for (const id of ['gbBreatherPlug', 'gbBreatherClip', 'gbBreatherBracket', 'gbHarnessStay', 'gbFlywheelPin', 'gbFluidDamper', 'gbBanjoBolt', 'gbBanjoWasher', 'gbHeatCover', 'gbShaftSetRing', 'gbShaftStopRing', 'gbTripodClip', 'gbBootBand']) expect(Object.keys(GEARBOX_ITEMS)).toContain(id) })
  it('pilot bearing 15 x 28 x 7, set 1.8 to 2.2 mm below the face', () => { const s = size(g.pilot.steel); expect(s.x).toBeCloseTo(0.028, 3); expect(s.z).toBeCloseTo(0.007, 4); g.pilot.steel.computeBoundingBox(); const deep = -0.186 - (Q.PILOT.z - Q.PILOT.w / 2); expect(-deep).toBeGreaterThan(0.0018); expect(-deep).toBeLessThan(0.0022) })
  it('one 1.6 mm and one 0.5 mm washer on each cable end', () => { const ys = new Set(Array.from({ length: g.cable.shiftWashers.attributes.position.count }, (_, i) => +(g.cable.shiftWashers.attributes.position.getY(i) * 1000).toFixed(2))), v = [...ys].sort((a, b) => a - b); expect(v.length).toBe(4); expect([v[1] - v[0], v[3] - v[2]].map(n => +n.toFixed(2)).sort()).toEqual([0.5, 1.6]) })
  it('clutch cover is not inside out', () => { const p = g.cover.attributes.position, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let v = 0; for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2); v += a.dot(b.cross(c)) } expect(v).toBeGreaterThan(0) })
})

/** The cards and the rebuild data (data/rebuild.ts) must never tell someone two different things. */
describe('direction of parts', () => {
  const says = (id: string) => (GEARBOX_ITEMS as Record<string, { text: string }>)[id].text
  it('cards say "Direction estimated" for exactly the parts the rebuild data does not know', () => {
    const open = DIRECTIONS.filter((d) => d.points === 'unknown').map((d) => d.part as string).sort()
    expect(Object.keys(GEARBOX_ITEMS).filter((id) => says(id).includes('Direction estimated')).sort()).toEqual(open)
  })
  it('a direction read from a drawing without words tells you to check the old part', () => {
    for (const d of DIRECTIONS.filter((d) => 'fromDrawing' in d && d.fromDrawing)) expect(says(d.part), d.part).toMatch(/Honda draws.*(Compare|Mark one face)/)
  })
  const g = buildGearbox(), zs = (x: THREE.BufferGeometry, r0: number, r1: number) => { const p = x.attributes.position, z: number[] = []; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getY(i)); if (r >= r0 && r < r1) z.push(p.getZ(i)) } return [Math.min(...z), Math.max(...z)] }
  it('both differential seals are closed towards the outside', () => {
    // the closed face reaches in to a small radius only on the outside of the seal
    const face = (x: THREE.BufferGeometry) => { const [a, b] = zs(x, 0.02, 0.0255), [c, d] = zs(x, 0, 1); return { minus: a - c, plus: d - b } }
    const R = face(g.sealR), F = face(g.sealL)
    expect(R.plus).toBeLessThan(0.0002); expect(R.minus).toBeGreaterThan(0.002); expect(F.minus).toBeLessThan(0.0002); expect(F.plus).toBeGreaterThan(0.002)
  })
  it('needle bearings 4 and 5 are 24 mm long', () => { for (const n of [g.s.needle4, g.s.needle5]) { const [a, b] = zs(n, 0, 1); expect(b - a).toBeCloseTo(0.024, 4) } })
  it('clutch disc lining is 190 x 134 mm, which gives Honda\'s 143 cm2', () => expect((Math.PI / 4) * (L.CLUTCH.od ** 2 - L.CLUTCH_ID ** 2) * 1e4).toBeCloseTo(142.5, 0))
})

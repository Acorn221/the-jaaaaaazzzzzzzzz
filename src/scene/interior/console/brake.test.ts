import { buildSensors } from '../../chassis/corner/sensors'
import { expect, it } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { BOOT_L, buildRear } from '../../chassis/corner/geo'
import { RearPose, solveRear, SPRING } from '../../chassis/corner/kin'
import { floorTop } from '../../chassis/geo'
import { SHEATH_END } from '../../chassis/cable'
import { PIVOT, RW } from '../../chassis/corner/kin'
import { build as buildPipes } from '../../chassis/Pipes'
import { build as buildUnder } from '../../chassis/Underbody'
import { CAR } from '../../../data/spec'
import { buildLower } from '../../frame/lower'
import { buildBrake, skirt, TEETH } from './brake'
import { angleAt, CLICK, FULL_PULL, GUIDE, HAND, hookAt, hookCar, LIFT, PAWL, pullAt, ROD } from './brakeMotion'
import { BRAKE_GAP, tunnelCarpet } from '../tunnelCarpet'
import { C, consoleGeo, handGeo, PLACE } from './geo'

const V = THREE.Vector3, Z = new V(0, 0, 1), PI = Math.PI, B = { ...buildBrake(), skirt: skirt() }, mm = (v: number) => Math.round(v * 1e4) / 10
type G = THREE.BufferGeometry
const move = (g: G, m: THREE.Matrix4) => g.clone().applyMatrix4(m), shift = (x: number, y: number, z: number) => new THREE.Matrix4().makeTranslation(x, y, z)
const TO = shift(...HAND.at), IN = shift(...PLACE)
const lever = (g: G, a: number) => move(g, TO.clone().multiply(new THREE.Matrix4().makeRotationZ(a)))
const pawl = (a: number, lift: number) => lever(B.pawl, 0).applyMatrix4(TO.clone().invert()).applyMatrix4(new THREE.Matrix4().makeRotationZ(lift)).applyMatrix4(shift(PAWL[0], PAWL[1], 0)).applyMatrix4(new THREE.Matrix4().makeRotationZ(a)).applyMatrix4(TO)
const line = (g: G, a: number) => { const h = hookCar(a), y = GUIDE.clone().sub(h).normalize(), z = Z.clone().addScaledVector(y, -y.z).normalize(); return move(g, new THREE.Matrix4().makeBasis(new V().crossVectors(y, z), y, z).setPosition(h)) }
/** Whether two shapes cut each other, and the least distance from the corners of one to the other */
function meet(a: G, b: G) { const t = new MeshBVH(b), p = a.attributes.position; if (!a.index) a.setIndex([...Array(p.count).keys()]); const q = new V(); let d = 1; for (let i = 0; i < p.count; i++) d = Math.min(d, t.closestPointToPoint(q.fromBufferAttribute(p, i))!.distance); return { cut: t.intersectsGeometry(a, new THREE.Matrix4()), gap: mm(d) } }
/** Only whether two shapes cut each other. Keeps the search tree of the second one, for shapes that stand still: this test runs on busy machines */
const trees = new WeakMap<G, MeshBVH>(), cuts = (a: G, b: G) => { let t = trees.get(b); if (!t) trees.set(b, t = new MeshBVH(b)); if (!a.index) a.setIndex([...Array(a.attributes.position.count).keys()]); return t.intersectsGeometry(a, new THREE.Matrix4()) }
const POSES = Array.from({ length: HAND.clicks * 2 + 1 }, (_, i) => i / (HAND.clicks * 2))

it('keeps rod, equaliser and cables joined in one line at every click, and draws the cables steadily forward', () => {
  let last = -1
  for (const n of POSES) { const a = angleAt(n), s = pullAt(a); expect(s).toBeGreaterThan(last); last = s; expect(hookAt(a).length()).toBeCloseTo(0.045, 6); expect(hookCar(a).distanceTo(GUIDE) - ROD).toBeGreaterThan(0.03) }
  expect(FULL_PULL).toBeGreaterThan(0.012); expect(FULL_PULL).toBeLessThan(0.018)
})
it("turns the caliper's lever by what the cable's pull allows, the way that clamps", () => {
  const R = buildRear(), end = new V(...SHEATH_END), piv = new V(...R.LEVER).applyAxisAngle(Z, R.TURN), pin = (a: number) => new V(...R.CABLE).applyAxisAngle(Z, R.TURN - a).add(piv), L = pin(0).distanceTo(end)
  let a = 0; while (a < 0.6 && L - pin(a).distanceTo(end) < FULL_PULL) a += 0.001
  expect(a).toBeGreaterThan(0.25); expect(a).toBeLessThan(0.45)
})
it('has the pawl in a gap between the teeth at every click and clear of them with the button in', () => {
  const sector = move(B.bracket, TO)
  for (let i = 0; i <= HAND.clicks; i++) {
    const a = angleAt(i / HAND.clicks), held = meet(pawl(a, 0), sector), free = meet(pawl(a, LIFT.button), sector)
    expect(held.cut, `click ${i}`).toBe(false); expect(held.gap, `click ${i}`).toBeLessThan(1); expect(free.cut, `click ${i} button in`).toBe(false)
    expect(free.gap, `click ${i} button in`).toBeGreaterThan(1)
  }
  expect(meet(pawl(angleAt(0.5) + CLICK / 2, 0), sector).cut).toBe(true) // between clicks the nose would stand in a tooth: that is what lifts it
  expect(TEETH.deep).toBeGreaterThan(0.001)
})
it('lets nothing touch as the lever moves', () => {
  const con = consoleGeo(), hand = handGeo(), still = { bracket: move(B.bracket, TO), bolts: move(B.bolts, TO), switch: move(B.switchBody, TO), guide: B.guide.base }, box = { wells: move(con.wells, IN), shell: move(con.shell, IN), lid: move(con.lid, IN) }
  const bad: string[] = [], check = (name: string, a: G, b: G) => { if (cuts(a, b)) bad.push(name) }
  for (const n of POSES) {
    const a = angleAt(n), up = { cheeks: lever(B.cheeks, a), skirt: lever(B.skirt, a) }, run = Object.fromEntries((['rod', 'spring', 'eq', 'pin', 'ends'] as const).map(k => [k, line(B.draw[k], a)]))
    for (const [k, g] of Object.entries({ ...up, ...run })) { for (const [q, s] of Object.entries(still)) if (!(k === 'cheeks' && q === 'bracket') && !(k === 'ends' && q === 'guide')) check(`${k} ${q} ${n}`, g, s); for (const [q, s] of Object.entries(box)) check(`${k} ${q} ${n}`, g, s) }
    for (const k of ['spring', 'eq', 'pin', 'ends']) check(`${k} cheeks ${n}`, run[k], up.cheeks)
    check(`hood wells ${n}`, lever(hand.hood, a), box.wells)
    for (const q of ['wells', 'shell', 'lid'] as const) { check(`grip ${q} ${n}`, lever(hand.grip, a), box[q]); if (q !== 'wells') check(`hood ${q} ${n}`, lever(hand.hood, a), box[q]) }
  }
  for (const [k, g] of Object.entries(still)) for (const [q, s] of Object.entries(box)) check(`${k} ${q}`, g, s)
  for (const [q, s] of Object.entries(box)) { check(`ferrules ${q}`, B.guide.ferrules, s); check(`sheath ${q}`, B.guide.sheath, s) }
  const seen: Record<string, string[]> = {}; for (const b of bad) { const w = b.split(' '); (seen[w[0] + ' ' + w[1]] ??= []).push(w[2] ?? 'fixed') }; expect(seen).toEqual({})
}, 240_000)
it("closes the floor of each of the console's recesses, lit the right way up", () => {
  const g = consoleGeo().wells, m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), rc = new THREE.Raycaster(), n = g.attributes.normal, bad: string[] = []
  // tray, front cups, pocket, rear cup: from the console's own front to rear and left to right, in m
  for (const [k, x0, x1, z0, z1] of [['tray', 0.582 - PLACE[0], 0.655 - PLACE[0], -0.075, 0.075], ['pocket', -0.028 - PLACE[0], 0.099 - PLACE[0], 0.009, 0.033], ['rear cup', C.rearCup - 0.02, C.rearCup + 0.02, -0.02, 0.02], ['left cup', C.cupX - 0.02, C.cupX + 0.02, -C.cupZ - 0.02, -C.cupZ + 0.02], ['right cup', C.cupX - 0.02, C.cupX + 0.02, C.cupZ - 0.02, C.cupZ + 0.02]] as [string, number, number, number, number][])
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) {
      rc.set(new V(x0 + ((x1 - x0) * i) / 12 + 1e-5, 1, z0 + ((z1 - z0) * j) / 8 + 1e-5), new V(0, -1, 0)); const h = rc.intersectObject(m)[0]
      if (!h) bad.push(`${k} open`); else if (Math.abs(h.face!.normal.y) > 0.5 && [h.face!.a, h.face!.b, h.face!.c].some(q => n.getY(q) * h.face!.normal.y < 0)) bad.push(`${k} dark`)
    }
  expect([...new Set(bad)]).toEqual([])
})
it('stands on the tunnel', () => {
  for (const [k, g] of Object.entries({ bracket: move(B.bracket, TO), guide: B.guide.base })) { g.computeBoundingBox(); const p = g.attributes.position; let low = 1; for (let i = 0; i < p.count; i++) low = Math.min(low, p.getY(i) - floorTop(p.getX(i), p.getZ(i))); expect(Math.abs(low), `${k} ${low}`).toBeLessThan(0.002) }
  expect(C.off).toBe(HAND.off)
})
it("keeps the cable's rear end clear of the caliper, hub plate, spring and damper", () => {
  const sensor = buildSensors().rear.body
  const R = buildRear() as unknown as Record<string, G> & { CABLE: number[]; LEVER: number[]; TURN: number; EYE: number }, end = new V(...SHEATH_END), piv = new V(...R.LEVER).applyAxisAngle(Z, R.TURN), up = new V(0, 1, 0)
  const pin = (a: number) => new V(...R.CABLE).applyAxisAngle(Z, R.TURN - a).add(piv), lay = (g: G, from: THREE.Vector3, to: THREE.Vector3, slide = 0, scale = 1) => { const d = to.clone().sub(from), q = new THREE.Quaternion().setFromUnitVectors(up, d.normalize()); return move(g, new THREE.Matrix4().compose(from.clone().addScaledVector(d, slide), q, new V(1, scale, 1))) }
  const o = new RearPose(), bad: string[] = [], gaps: Record<string, number> = {}
  const near = (n: string, g: G, k: string, other: G) => { const m = meet(g, other); gaps[`${n} ${k}`] = Math.min(gaps[`${n} ${k}`] ?? 99, m.gap); if (m.cut) bad.push(`${n} ${k}`) }
  for (const a of [0, 0.18, 0.36]) {
    const p = pin(a), l = p.distanceTo(end), L = pin(0).distanceTo(end), run = { sheath: lay(R.cableEnd, end, pin(0)), ferrule: lay(R.cableFerrule, end, pin(0)), boot: lay(R.cableBoot, p, end, R.EYE, l - (L - BOOT_L) - R.EYE), eye: lay(R.cableEye, p, end) }
    for (const [n, g] of Object.entries(run)) { for (const k of ['carrier', 'body', 'shield', 'spindle']) near(n, g, k, R[k]); near(n, g, 'sensor', sensor) }
  }
  // and of the spring and damper, over 70 mm of travel each way
  const camber = new THREE.Quaternion().setFromAxisAngle(new V(1, 0, 0), -PI / 180), line = new THREE.Line3(), q = new V(), w = new V(), along = [R.cableEnd, R.cableFerrule].map(g => lay(g, end, pin(0))), boot = lay(R.cableBoot, pin(0), end, R.EYE, BOOT_L - R.EYE)
  let coil = 1, damper = 1
  for (const heave of [-0.07, -0.035, 0, 0.035, 0.07]) {
    solveRear(o, 1, { heave, pitch: 0, roll: 0 }); solveRear(o, 1, { heave, pitch: 0, roll: 0 })
    for (const g of [...along, boot]) for (let i = 0; i < g.attributes.position.count; i++) {
      w.fromBufferAttribute(g.attributes.position, i).applyQuaternion(camber).applyQuaternion(o.quat).add(o.wheel)
      line.set(o.springLow, o.springTop).closestPointToPoint(w, true, q); coil = Math.min(coil, q.distanceTo(w) - SPRING.outer / 2); line.set(o.damperLow, o.damperTop).closestPointToPoint(w, true, q); damper = Math.min(damper, q.distanceTo(w) - 0.0272)
    }
  }
  expect(coil).toBeGreaterThan(0.004); expect(damper).toBeGreaterThan(0.004)
  expect(Math.min(...Object.values(gaps))).toBeGreaterThan(2)
  expect(bad).toEqual([])
})
it('leaves the feet, their bolts and the cable guide clear of the carpet', () => {
  const carpet = new MeshBVH(tunnelCarpet()), up = new V(0, 1, 0), p = new V(), over: string[] = []
  for (const [k, g] of Object.entries({ bracket: move(B.bracket, TO), bolts: move(B.bolts, TO), guide: B.guide.base, guideBolt: B.guide.bolt })) for (let i = 0; i < g.attributes.position.count; i++) { p.fromBufferAttribute(g.attributes.position, i); if (p.y > floorTop(p.x, p.z) + 0.03) continue; p.y -= 0.03; if (carpet.raycastFirst(new THREE.Ray(p, up), THREE.DoubleSide)) { over.push(k); break } }
  expect(over).toEqual([])
  // the console hides the opening: it stands on carpet all round
  const shell = move(consoleGeo().shell, IN), foot = shell.attributes.position; for (const [x, z] of BRAKE_GAP) { let half = 0; for (let i = 0; i < foot.count; i++) if (Math.abs(foot.getX(i) - x) < 0.012 && foot.getY(i) < floorTop(x, z) + 0.05) half = Math.max(half, Math.abs(foot.getZ(i))); if (x > -0.12) expect(half - Math.abs(z), `${x} ${z}`).toBeGreaterThan(0.001) }
  // and there is carpet round it
  for (const [x, z] of [[0.13, -0.03], [-0.16, 0], [0, 0.09], [0, -0.12]]) expect(carpet.raycastFirst(new THREE.Ray(new V(x, 0.2, z), up), THREE.DoubleSide), `${x} ${z}`).toBeTruthy()
})
it('has no shape inside out', () => {
  // each separate body's volume by signed tetrahedra: negative when its faces look inwards
  const wrong = (g: G) => {
    const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, at = (i: number) => (ix ? ix.getX(i) : i), ids = new Map<string, number>(), up: number[] = [], root = (k: number): number => { while (up[k] !== k) k = up[k] = up[up[k]]; return k }
    const id = Array.from({ length: n }, (_, i) => { const k = at(i), key = [p.getX(k), p.getY(k), p.getZ(k)].map(v => Math.round(v * 2e5)).join(); let q = ids.get(key); if (q === undefined) { q = up.length; ids.set(key, q); up.push(q) } return q })
    for (let i = 0; i < n; i += 3) { up[root(id[i + 1])] = root(id[i]); up[root(id[i + 2])] = root(id[i]) }
    const vol = new Map<number, number>(), o = new Map<number, THREE.Vector3>(), v = [new V(), new V(), new V()]
    for (let i = 0; i < n; i += 3) { const r = root(id[i]); v.forEach((q, k) => q.fromBufferAttribute(p, at(i + k))); if (!o.has(r)) o.set(r, v[0].clone()); v.forEach(q => q.sub(o.get(r)!)); vol.set(r, (vol.get(r) ?? 0) + v[0].dot(v[1].cross(v[2])) / 6) }
    return [...vol.values()].filter(q => q < -1e-11).length
  }
  const bad: string[] = [], look = (k: string, v: unknown) => { if (v instanceof THREE.BufferGeometry) { const n = wrong(v); if (n) bad.push(`${k} ${n}`) } else if (v && typeof v === 'object') for (const [q, w] of Object.entries(v)) look(`${k}.${q}`, w) }
  look('brake', B); expect(bad).toEqual([])
})
it('shows nothing of the floor through the slot beside the hood, released or up', () => {
  const con = consoleGeo(), up = new V(0, 1, 0), seen: string[] = []
  for (const n of [0, 0.5, 1]) {
    const a = angleAt(n), cover = [lever(B.skirt, a), lever(handGeo().hood, a), lever(handGeo().grip, a), move(con.shell, IN), move(con.wells, IN), move(con.lid, IN)].map(g => new MeshBVH(g))
    // fully up, a slit of about 4 mm stays open at the slot's rear end: a longer tail would meet the cup's well
    for (let x = n === 1 ? -0.03 : -0.034; x < 0.02; x += 0.002) for (const z of [-0.0405, -0.039, -0.0115, -0.01]) if (!cover.some(c => c.raycastFirst(new THREE.Ray(new V(x, 0.4, z), up), THREE.DoubleSide))) seen.push(`${n} ${x.toFixed(3)} ${z}`)
  }
  expect(seen).toEqual([])
})
it('shows no bare metal beside the hood from above', () => { // the bracket's foot, 100 mm down in the dark, does not count
  const con = consoleGeo(), hand = handGeo(), down = new V(0, -1, 0), seen: string[] = []
  for (const n of [0, 0.5, 1]) {
    const a = angleAt(n), over = [lever(B.skirt, a), lever(hand.hood, a), lever(hand.grip, a), move(con.shell, IN), move(con.wells, IN), move(con.lid, IN)].map(g => new MeshBVH(g)), metal = [lever(B.cheeks, a), move(B.bracket, TO), pawl(a, 0)].map(g => new MeshBVH(g))
    const y = (m: MeshBVH, x: number, z: number) => m.raycastFirst(new THREE.Ray(new V(x, 0.8, z), down), THREE.DoubleSide)?.point.y ?? -1
    for (let x = -0.03; x < 0.1; x += 0.001) for (let z = -0.0405; z < -0.009; z += 0.0005) if (Math.max(...metal.map(m => y(m, x, z))) > Math.max(HAND.at[1] - 0.06, ...over.map(m => y(m, x, z)))) seen.push(`${n} ${x.toFixed(3)} ${z.toFixed(3)}`)
  }
  expect(seen).toEqual([])
})
it('has the plates, pawl and pins inside the slim hood, and the console swelling up beside it', () => {
  const hood = new MeshBVH(handGeo().hood), p = new V(), hit = new Set<string>()
  for (const [k, g, o] of [['cheeks', B.cheeks, [0, 0]], ['pawl', B.pawl, PAWL]] as const) for (let i = 0; i < g.attributes.position.count; i++) {
    p.fromBufferAttribute(g.attributes.position, i).add(new V(o[0], o[1], 0)); if (p.y < -0.012 || p.x < -0.004 || p.x > C.handJoint - 0.006) continue
    for (const d of [Z, Z.clone().negate(), new V(0, 1, 0)]) if (!hood.raycastFirst(new THREE.Ray(p, d), THREE.DoubleSide)) hit.add(k)
  }
  expect([...hit]).toEqual([])
  const shell = new MeshBVH(move(consoleGeo().shell, IN)), high = (x: number, z: number) => shell.raycastFirst(new THREE.Ray(new V(x, 0.7, z), new V(0, -1, 0)), THREE.DoubleSide)!.point.y
  for (const z of [-0.0045, -0.046]) { expect(high(0.075, z) - high(0.012, z)).toBeGreaterThan(0.018); expect(high(0.075, z) - high(0.112, z)).toBeGreaterThan(0.009) }
})
it('keeps bolts and cables clear of the tank, its hoses, the floor and the brake pipes, and the brake hose clear of the lever', () => {
  const U = buildUnder(), P = buildPipes(), bolts = move(B.bolts, TO), bad: string[] = [], far = (n: string, a: G, b: G, least: number) => { const m = meet(a, b); if (m.cut || m.gap < least) bad.push(`${n} ${m.gap}${m.cut ? ' cut' : ''}`) }
  far('bolts tank', bolts, U.tank, 2.5); far('bolts breather', bolts, U.neck, 5); far('sheath breather', B.guide.sheath, U.neck, 3); far('cables breather', P.cables, U.neck, 3); far('cables pipes', P.cables, P.pipes, 3)
  for (const k of [1, -1]) far(`clip pipes ${k}`, P.bodyClip.clone().scale(1, 1, k), P.pipes, 2)
  // the floor's sheets: only the grommets and the clips' feet may touch them
  const L = buildLower(), sheets = [...L.floor, L.parts.tankRear]
  const part = (g: G, x0: number, x1: number) => { const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, keep: number[] = []; for (let i = 0; i < p.count; i += 3) if (p.getX(i) > x0 && p.getX(i) < x1 && new THREE.Triangle().setFromAttributeAndIndices(p, i, i + 1, i + 2).getArea() > 1e-9) for (let k = 0; k < 3; k++) keep.push(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)) }
  const cable = part(P.cables, -0.79, -0.225), breather = part(U.neck, -0.22, 0.02)
  for (const [i, s] of sheets.entries()) { const a = part(s, -0.85, -0.2), b = part(s, -0.24, 0.04); if (a.attributes.position.count) far(`cables sheet ${i}`, cable, a, 1.5); if (b.attributes.position.count) far(`breather sheet ${i}`, breather, b, 0.5) }
  const pit = new V(), clip = P.bodyClip.attributes.position, over = L.floor.map((s: G) => new MeshBVH(s)); let sunk = 0; for (let i = 0; i < clip.count; i++) { pit.fromBufferAttribute(clip, i); for (const o of over) { const h = o.raycastFirst(new THREE.Ray(new V(pit.x, 0.1, pit.z), new V(0, 1, 0)), THREE.DoubleSide); if (h) sunk = Math.max(sunk, pit.y - h.point.y) } }
  if (sunk > 0.0025) bad.push(`clip ${mm(sunk)} into the floor`)
  const R = buildRear(), end = new V(...SHEATH_END), piv = new V(...R.LEVER).applyAxisAngle(Z, R.TURN), hose = R.lineHose.clone().translate(-(CAR.rearX - PIVOT[0]), -(RW[1] - PIVOT[1]), -(CAR.trackR / 2 - PIVOT[2])).applyMatrix4(new THREE.Matrix4().makeRotationX(PI / 180))
  for (const a of [0, 0.09, 0.18, 0.27, 0.36]) {
    const p = new V(...R.CABLE).applyAxisAngle(Z, R.TURN - a).add(piv), q = new THREE.Quaternion().setFromUnitVectors(new V(0, 1, 0), end.clone().sub(p).normalize())
    far(`lever hose ${a}`, move(R.lever, new THREE.Matrix4().makeTranslation(piv).multiply(new THREE.Matrix4().makeRotationZ(R.TURN - a))), hose, 3); far(`eye hose ${a}`, move(R.cableEye, new THREE.Matrix4().compose(p, q, new V(1, 1, 1))), hose, 3)
  }
  expect(bad).toEqual([])
})

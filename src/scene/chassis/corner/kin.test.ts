import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { CAR } from '../../../data/spec'
import { A0, ARM, BALL, CUSHION, DAMPER_LOW, DAMPER_TOP, FOOT_Y, FrontPose, HUB_Y, LINK_L, rackShift, RACK, RearPose, ROD, solveFront, solveRear, SPRING, STRUT_L, strutPoint, TIE, TOP } from './kin'
import { MeshBVH } from 'three-mesh-bvh'
import { buildFront, HOSE_END } from './geo'
import { Hose, HOSE_L, HOSE_OUT, HOSE_R, HOSE_RATIO, LEAD, UNION, UNION_OUT } from './hose'
import { RAIL } from '../../frame/rail'
import { treadGeo, tyreGeo } from '../wheel/geo'
import { SPLASH_Z } from '../geo'
/** Distance from a point, in body axes, to the right front side rail; negative inside */
const toRail = (p: THREE.Vector3, heave = 0) => { const y = p.y - heave, a = Math.max(RAIL.low(p.x) - y, y - RAIL.top(p.x)), b = Math.max(p.z - RAIL.outer(p.x), RAIL.inner(p.x) - p.z); return Math.hypot(Math.max(0, a), Math.max(0, b)) || Math.max(a, b) }
const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), deg = 180 / Math.PI
const still = { heave: 0, pitch: 0, roll: 0 }
describe('suspension linkage', () => {
  it('matches the manual at rest and on full lock', () => {
    const r = solveFront(new FrontPose(), 1, still, 0, 20)
    expect(r.wheel.x).toBeCloseTo(CAR.frontX, 5); expect(r.wheel.z).toBeCloseTo(CAR.trackF / 2, 5)
    expect(Math.atan((BALL[0] - TOP[0]) / (TOP[1] - BALL[1])) * deg).toBeCloseTo(2.17, 1)
    const x = rackShift(CAR.maxSteer), a = solveFront(new FrontPose(), 1, still, x, 25), b = solveFront(new FrontPose(), -1, still, x, 25)
    const [out, inn] = [Math.abs(a.angle), Math.abs(b.angle)].sort((p, q) => p - q)
    console.log('lock', (inn * deg).toFixed(2), (out * deg).toFixed(2), 'rack mm', (x * 1000).toFixed(1))
    expect(inn * deg).toBeCloseTo(38, 0); expect(out * deg).toBeCloseTo(34, 0)
  })
  it('keeps every joint connected over full travel and lock', () => {
    const o = new FrontPose(), arm = dist(ARM, BALL), rod = dist(RACK, TIE), foot = new THREE.Vector3(), ax = new THREE.Vector3(...strutPoint(FOOT_Y)).sub(new THREE.Vector3(...BALL)), ball = new THREE.Vector3(...BALL)
    let lo = 1, hi = 0
    for (const s of [-1, 1]) for (const st of [-1, -0.5, 0, 0.5, 1]) for (const heave of [-0.05, -0.02, 0, 0.02, 0.05]) for (const pitch of [-0.01, 0, 0.01]) for (const roll of [-0.03, 0, 0.03]) {
      const b = { heave, pitch, roll }; o.angle = 0; o.phi = 0; o.twist = 0; solveFront(o, s, b, rackShift(st * CAR.maxSteer * 0.5), 10); solveFront(o, s, b, rackShift(st * CAR.maxSteer), 30)
      expect(Math.abs(o.arm.distanceTo(o.ball) - arm)).toBeLessThan(2e-4); expect(Math.abs(o.rack.distanceTo(o.tie) - rod)).toBeLessThan(2e-4)
      expect(Math.abs(o.wheel.y - HUB_Y)).toBeLessThan(2e-4)
      // the strut's own axis still runs through the top mount
      foot.copy(ax).applyQuaternion(o.quat).add(o.ball); expect(Math.abs(foot.distanceTo(o.top) - o.length)).toBeLessThan(2e-4)
      const p = new THREE.Vector3(...strutPoint(0.6)).sub(ball).applyQuaternion(o.quat).add(o.ball), dir = o.top.clone().sub(foot).normalize()
      expect(p.sub(foot).cross(dir).length()).toBeLessThan(3e-4)
      if (Math.abs(o.linkLow.distanceTo(o.linkTop) - LINK_L) > 2e-4) console.log('LINK', s, st, heave, pitch, roll, o.twist, o.linkLow.distanceTo(o.linkTop))
      expect(Math.abs(o.linkLow.distanceTo(o.linkTop) - LINK_L)).toBeLessThan(2e-4)
      lo = Math.min(lo, o.length); hi = Math.max(hi, o.length)
    }
    console.log('strut', lo.toFixed(3), hi.toFixed(3)); expect(hi - lo).toBeLessThan(0.25)
  })
  it('settles in the few iterations used per frame', () => {
    const o = new FrontPose(), f = new FrontPose()
    for (let i = 0; i <= 60; i++) { const b = { heave: 0.03 * Math.sin(i / 8), pitch: 0.01, roll: 0.02 }, x = rackShift((i / 60) * CAR.maxSteer); solveFront(o, 1, b, x); solveFront(f, 1, b, x, 40); expect(o.wheel.distanceTo(f.wheel)).toBeLessThan(1e-4) }
  })
  it('keeps the front brake hose slack and off the tyre', () => {
    const h = new Hose(HOSE_L, HOSE_R, 0.12, HOSE_RATIO), F = buildFront(), solid = [F.ears, F.strutBolts, F.linkBracket, F.knuckle, F.shield, F.disc].map(g => new MeshBVH(g)), a = new THREE.Vector3(), da = new THREE.Vector3(), u = new THREE.Vector3(), dz = new THREE.Vector3(), p = new THREE.Vector3(); const line = new THREE.Line3(), axis = new THREE.Vector3(), near = new THREE.Vector3(); const wire = new Hose(LEAD.length, LEAD.radius, 0.1, LEAD.ratio), clip = new MeshBVH(F.hoseClip); let lead = 1, far = 0, link = 1, tube = 1, bend = 1, rail = 1, rod = 1, knuckle = 1, gap = 1, err = 0, at = ''
    for (const heave of [-0.07, -0.03, 0, 0.03, 0.07]) for (const steer of [-CAR.maxSteer, -0.3, 0, 0.3, CAR.maxSteer]) for (const s of [-1, 1]) {
      const b = { heave, pitch: 0, roll: 0 }, o = solveFront(new FrontPose(), s, b, rackShift(steer), 20)
      a.set(...HOSE_END).applyQuaternion(o.quat).add(o.wheel); da.copy(HOSE_OUT).applyQuaternion(o.quat); u.copy(UNION); u.y += heave; dz.copy(UNION_OUT)
      for (let i = 0; i < 6; i++) h.solve(a, da, u, dz)
      far = Math.max(far, a.distanceTo(u)); err = Math.max(err, Math.abs(h.length - HOSE_L))
      for (let i = 0; i <= 30; i++) { h.at(p, a, u, i / 30); rail = Math.min(rail, toRail(p, heave)); line.set(o.rack, o.tie).closestPointToPoint(p, true, near); rod = Math.min(rod, near.distanceTo(p)); if (i > 1) { p.sub(o.wheel).applyQuaternion(o.quat.clone().invert()); for (const b of solid) knuckle = Math.min(knuckle, b.closestPointToPoint(p)!.distance) } }
      const q0 = LEAD.start.clone().applyQuaternion(o.quat).add(o.wheel), q1 = LEAD.out.clone().applyQuaternion(o.quat), q2 = LEAD.end.clone(), w = new THREE.Vector3(), z0 = new THREE.Vector3(); q2.y += heave; wire.h = 0.1; for (let i = 0; i < 8; i++) wire.solve(q0, q1, q2, LEAD.back); err = Math.max(err, Math.abs(wire.length - LEAD.length))
      for (let i = 0; i <= 24; i++) { wire.at(w, q0, q2, i / 24); for (let k = 0; k < 24; k++) { h.at(z0, a, u, k / 24); h.at(p, a, u, (k + 1) / 24); line.set(z0, p).closestPointToPoint(w, true, near); lead = Math.min(lead, near.distanceTo(w) - HOSE_R - LEAD.radius) }
        line.set(o.rack, o.tie).closestPointToPoint(w, true, near); lead = Math.min(lead, near.distanceTo(w) - 0.0173); w.sub(o.wheel).applyQuaternion(o.quat.clone().invert()); if (i > 2) for (const b of [...solid, clip]) lead = Math.min(lead, b.closestPointToPoint(w)!.distance - LEAD.radius) }
      const inv = o.quat.clone().invert(), at3 = [0, 1, 2].map(() => new THREE.Vector3())
      for (let i = 1; i < 30; i++) { at3.forEach((q, k) => h.at(q, a, u, (i + k - 1) / 30)); const e = at3[1].distanceTo(at3[0]), f = at3[2].distanceTo(at3[1]), turn = at3[2].sub(at3[1]).angleTo(at3[1].clone().sub(at3[0])); if (turn > 1e-4) bend = Math.min(bend, (e + f) / 2 / turn) }
      for (let i = 0; i <= 20; i++) { h.at(p, a, u, i / 20); line.set(o.linkLow, o.linkTop).closestPointToPoint(p, true, near); link = Math.min(link, near.distanceTo(p)); { axis.copy(A0).normalize().applyQuaternion(o.quat); near.copy(o.top).sub(p); tube = Math.min(tube, Math.sqrt(near.lengthSq() - near.dot(axis) ** 2)) } p.sub(o.wheel).applyQuaternion(inv); const rad = Math.hypot(p.x, p.y), dr = Math.max(0, rad - CAR.tyreR), dzz = Math.max(0, Math.abs(p.z) - 0.0875), g = rad > 0.19 ? Math.hypot(dr, dzz) : 1; if (g < gap) { gap = g; at = `${heave} ${steer} ${s} ${p.toArray().map(v => v.toFixed(3))}` } }
    }
    expect(lead).toBeGreaterThan(0.005); console.log('sensor lead', lead.toFixed(3), 'rail', rail.toFixed(3), 'track rod', rod.toFixed(3), 'knuckle', knuckle.toFixed(3), 'bend radius', bend.toFixed(3), 'hose span', far.toFixed(3), 'length error', err.toFixed(4), 'strut axis', tube.toFixed(3), 'link gap', link.toFixed(3), 'tyre gap', gap.toFixed(3), at); expect(err).toBeLessThan(2e-3); expect(gap).toBeGreaterThan(0.02); expect(link).toBeGreaterThan(0.03); expect(tube).toBeGreaterThan(0.045); expect(bend).toBeGreaterThan(0.025); expect(rail).toBeGreaterThan(0.013); expect(rod).toBeGreaterThan(0.025); expect(knuckle).toBeGreaterThan(0.012)
  })
  it('keeps the caliper hose off the caliper, knuckle and rim, and the whole hose at its listed length', () => {
    const F = buildFront(), at = F.hose.getAttribute('position'), p = new THREE.Vector3(), last = new THREE.Vector3(), ring = 10, n = at.count / ring; let gap = 1, l = 0
    expect(n % 1).toBe(0)
    for (let i = 0; i < n; i++) { const c = new THREE.Vector3(); for (let k = 0; k < ring - 1; k++) c.addScaledVector(p.fromBufferAttribute(at, i * ring + k), 1 / (ring - 1)); if (i) l += c.distanceTo(last); last.copy(c); if (i > n * 0.12 && c.z > -0.095) gap = Math.min(gap, 0.183 - Math.hypot(c.x, c.y) - HOSE_R) }
    for (const g of [F.body, F.pins, F.pinBoots, F.ears, F.strutBolts, F.knuckle, F.shield, F.disc]) { const b = new MeshBVH(g); for (let i = Math.floor(at.count * 0.12); i < at.count * 0.95; i++) gap = Math.min(gap, b.closestPointToPoint(p.fromBufferAttribute(at, i))!.distance) }
    // LISTING (ABS SL 5972): 547 mm over the ends, tab 250 to 290 from the block
    console.log('caliper hose gap', gap.toFixed(4), 'length', l.toFixed(3), 'whole hose', (l + HOSE_L).toFixed(3)); expect(gap).toBeGreaterThan(0.008); expect(Math.abs(l + HOSE_L - 0.547)).toBeLessThan(0.015)
  })
  it('keeps the anti-roll bar arm and link clear over full travel and lock', () => {
    const F = buildFront(), K = [F.knuckle, F.body, F.bracket, F.disc, F.pins, F.ears].map(g => new MeshBVH(g)), low: Record<string, number> = {}, p = new THREE.Vector3(), q = new THREE.Vector3(), n = new THREE.Vector3(), l = new THREE.Line3(), Q = new THREE.Quaternion(), note = (k: string, d: number) => { low[k] = Math.min(low[k] ?? 1, d) }
    for (const heave of [-0.07, 0, 0.07]) for (const steer of [-CAR.maxSteer, 0, CAR.maxSteer]) for (const s of [-1, 1]) {
      const o = solveFront(new FrontPose(), s, { heave, pitch: 0, roll: 0 }, rackShift(steer), 25), inv = o.quat.clone().invert(), out = new THREE.Vector3(0, 0, -0.045).applyQuaternion(o.quat).add(o.wheel), diff = new THREE.Vector3(1.225, 0.317 + heave, 0.26); Q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), o.linkTop.clone().sub(o.linkLow).normalize())
      for (const [k, g] of [['bar', F.barArm], ['link', F.link]] as const) { const at = g.getAttribute('position'); for (let i = 0; i < at.count; i += 2) {
        p.fromBufferAttribute(at, i); if (k === 'bar') p.applyQuaternion(o.barQuat).add(o.bar); else p.applyQuaternion(Q).add(o.linkLow)
        q.copy(p).sub(o.wheel).applyQuaternion(inv); for (const b of K) note(k + '-corner', b.closestPointToPoint(q)!.distance)
        l.set(o.rack, o.tie).closestPointToPoint(p, true, n); note(k + '-track rod', n.distanceTo(p) - 0.0145)
        l.set(out, diff).closestPointToPoint(p, true, n); note(k + '-shaft', n.distanceTo(p) - (n.distanceTo(out) < 0.095 ? 0.043 : 0.0135)); note(k + '-rail', toRail(p, heave))
      } }
    }
    console.log('bar and link', Object.entries(low).map(([k, d]) => `${k} ${(d * 1000).toFixed(1)}`).join(', ')); for (const d of Object.values(low)) expect(d).toBeGreaterThan(0.006)
  })
  it('keeps the track rod and the tyre off the side rail and the splash sheet', () => {
    // track rod 15.6 mm across its hexagon, then its lock nut and the thicker end; the tyre with the shape it is drawn with; the outer weld flange lies level with the rail's underside, out to z 0.494
    // measured to the rail as drawn, with its 7 mm corners; the arch liner's cover stands 0.3 mm off it beside the tyre.
    // OPEN: full lock with 70 mm of bump leaves only about 1 mm. A real car should have more. Bump travel has no published figure, and the lock angle's tolerance alone is worth 5 mm.
    const p = new THREE.Vector3(), q = new THREE.Vector3(), ring = new Map<string, [number, number]>(); let rod = 1, tyre = 1, flange = 1, sheet = 1, level = 1
    const round = (x: number, y: number, z: number) => { const c = 0.007, lo = RAIL.low(x), hi = RAIL.top(x), a = Math.max(lo + c - y, y - hi + c), b = z - RAIL.outer(x) + c; return Math.hypot(Math.max(0, a), Math.max(0, b)) + Math.min(0, Math.max(a, b)) - c }
    for (const at of [tyreGeo().attributes.position, treadGeo().attributes.position]) for (let i = 0; i < at.count; i++) { const r = Math.hypot(at.getX(i), at.getY(i)), z = Math.abs(at.getZ(i)); if (r > 0.2) ring.set(r.toFixed(3) + z.toFixed(3), [r, z]) }
    const tread = [...ring.values()]
    for (const heave of [-0.07, -0.035, 0, 0.035, 0.07]) for (const steer of [-CAR.maxSteer, -0.3, 0, 0.3, CAR.maxSteer]) for (const s of [-1, 1]) {
      const o = solveFront(new FrontPose(), s, { heave, pitch: 0, roll: 0 }, rackShift(steer), 20), L = o.rack.distanceTo(o.tie), inv = o.quat.clone().invert()
      for (let i = 0; i <= 50; i++) { const t = i / 50; rod = Math.min(rod, toRail(p.lerpVectors(o.rack, o.tie, t), heave) - (t * L < L - 0.189 ? 0.0078 : t * L < L - 0.179 ? 0.0112 : t * L < L - 0.115 ? 0.0098 : 0.0125)) }
      for (const [r, z] of tread) for (let a = 0; a < 6.283; a += 0.015) {
        q.set(r * Math.cos(a), r * Math.sin(a), -z).applyQuaternion(o.quat).add(o.wheel); q.y -= heave; const { x, y } = q; if (x < 0.8 || x > 1.7) continue
        if (x > 1.335 && x < 1.6 && y > 0.244 && y < RAIL.low(1.4)) sheet = Math.min(sheet, q.z - SPLASH_Z - 0.003)
        const near = round(x, y, q.z); tyre = Math.min(tyre, near); if (!heave) level = Math.min(level, near); flange = Math.min(flange, Math.hypot(Math.max(0, x - 0.925), y - RAIL.low(0.925), Math.max(0, q.z - 0.494)))
      }
    }
    console.log('rail gaps in mm: track rod', (rod * 1000).toFixed(1), 'tyre', (tyre * 1000).toFixed(1), 'at ride height', (level * 1000).toFixed(1), 'tyre to splash sheet', (sheet * 1000).toFixed(1), 'tyre to flange', (flange * 1000).toFixed(1)); expect(rod).toBeGreaterThan(0.003); expect(tyre).toBeGreaterThan(0.001); expect(level).toBeGreaterThan(0.01); expect(sheet).toBeGreaterThan(0.001); expect(flange).toBeGreaterThan(0.006)
  })
  it('carries the rear of the car on the spring at its loaded length', () => {
    const o = solveRear(new RearPose(), 1, still), l = o.springLow.distanceTo(o.springTop) - 2 * CUSHION
    console.log('spring', SPRING, 'pan', o.springLow.y.toFixed(4)); expect(Math.abs(l - SPRING.length)).toBeLessThan(1e-3)
    // never coil bound at full bump
    const b = solveRear(new RearPose(), 1, { heave: -0.07, pitch: 0, roll: 0 }); expect(b.springLow.distanceTo(b.springTop) - 2 * CUSHION).toBeGreaterThan((SPRING.turns + 1) * SPRING.wire)
  })
  it('keeps the damper rods in their tubes, and the rear damper within its listed stroke', () => {
    for (const heave of [-0.07, 0, 0.06]) {
      const b = { heave, pitch: 0, roll: 0 }, r = solveRear(new RearPose(), 1, b), l = r.damperLow.distanceTo(r.damperTop), f = solveFront(new FrontPose(), 1, b, 0, 20).length
      // LISTING (Monroe 23968, names the 1.4): 348 mm closed, 510 mm open, which the arm reaches at 60 mm of rebound. Front (Monroe G7275): 178 mm of stroke
      expect(l).toBeGreaterThan(0.348); expect(l).toBeLessThan(0.5105); expect(Math.abs(f - STRUT_L)).toBeLessThan(0.089)
      expect(ROD.rearTube - (l - ROD.rear)).toBeGreaterThan(0.015); expect(ROD.frontTube - (f - ROD.front)).toBeGreaterThan(0.015)
      expect(l - ROD.rear).toBeGreaterThan(0.03); expect(f - ROD.front).toBeGreaterThan(0.03)
    }
  })
  it('keeps the rear arm and damper connected', () => {
    const o = new RearPose(), l0 = dist(DAMPER_LOW, DAMPER_TOP)
    for (const heave of [-0.07, 0, 0.07]) for (const roll of [-0.05, 0.05]) { solveRear(o, 1, { heave, pitch: 0, roll }); expect(Math.abs(o.wheel.y - HUB_Y)).toBeLessThan(2e-4); expect(Math.abs(o.damperLow.distanceTo(o.damperTop) - l0)).toBeLessThan(0.13) }
  })
})

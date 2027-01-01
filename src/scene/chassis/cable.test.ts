import { buildSensors } from './corner/sensors'
import { expect, it } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { CAR } from '../../data/spec'
import { CableEnds, FLEX_L, ON_ARM, SHEATH, SHEATH_END } from './cable'
import { buildRear } from './corner/geo'
import { Hose } from './corner/hose'
import { DAMPER_TOP, PIVOT, RearPose, RW, solveRear, SPRING } from './corner/kin'

/** Radius of the damper's cover (corner/geo.ts) */
const COVER = 0.0272
it('handbrake cable follows the rear arm, over 70 mm of travel each way and in roll', () => {
  const R = buildRear() as unknown as Record<string, THREE.BufferGeometry>, PV = new THREE.Vector3(...PIVOT), one = new THREE.Vector3(1, 1, 1)
  const wheel = new THREE.Matrix4().compose(new THREE.Vector3(...RW).sub(PV), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 180), one)
  const N = buildSensors(), onArm = [R.arm, R.beam.clone().translate(0, 0, -PIVOT[2]), R.pipe, R.lineHose, R.lineFit, R.hubBolts, R.damperBolt, N.rearArm.lead, N.rearArm.channel, N.rear.body.clone().applyMatrix4(wheel), ...['carrier', 'body', 'shield', 'spindle'].map(k => R[k].clone().applyMatrix4(wheel))].map(g => new MeshBVH(g))
  const onBody = [R.bracket, R.bracketBolts, R.armBushSteel].map(g => new MeshBVH(g)), gap = (l: MeshBVH[], p: THREE.Vector3) => Math.min(...l.map(b => b.closestPointToPoint(p)!.distance)) - SHEATH
  const path = new THREE.CatmullRomCurve3(ON_ARM.map(q => new THREE.Vector3(...q))), p = new THREE.Vector3(), q = new THREE.Vector3(), line = new THREE.Line3(), inv = new THREE.Quaternion(), [t0, t1, d0, d1] = [0, 0, 0, 0].map(() => new THREE.Vector3())
  let rides = 1, free = 1, bend = 1, coil = 1, damper = 1, span = 0, err = 0, low = 1
  for (let i = 0; i <= 60; i++) rides = Math.min(rides, gap(onArm, path.getPoint(i / 60, p)))
  const hose = new Hose(FLEX_L, SHEATH, 0.06), ends = new CableEnds(), o = new RearPose()
  for (const roll of [-0.06, -0.03, 0, 0.03, 0.06]) for (const pitch of [-0.03, 0, 0.03]) for (let k = -7; k <= 7; k++) {
    const b = { heave: k / 100, roll, pitch }; solveRear(o, 1, b); solveRear(o, 1, b); const e = ends.set(o)
    for (let i = 0; i < 6; i++) hose.solve(e.a, e.da, e.z, e.dz)
    span = Math.max(span, e.a.distanceTo(e.z)); err = Math.max(err, Math.abs(hose.length - FLEX_L)); inv.copy(e.rel).invert()
    for (let i = 0; i <= 24; i++) { hose.at(p, e.a, e.z, i / 24); low = Math.min(low, p.y); p.sub(PV); free = Math.min(free, gap(onBody, p), gap(onArm, q.copy(p).applyQuaternion(inv))) }
    for (let i = 0; i <= 30; i++) { hose.at(p, e.a, e.z, i / 30); if (i > 1) bend = Math.min(bend, (t0.distanceTo(t1) + t1.distanceTo(p)) / 2 / Math.max(1e-6, d0.subVectors(t1, t0).angleTo(d1.subVectors(p, t1)))); t0.copy(t1); t1.copy(p) }
    for (let i = 0; i <= 60; i++) {
      path.getPoint(i / 60, p).applyQuaternion(o.quat).add(o.pivot)
      line.set(o.springLow, o.springTop).closestPointToPoint(p, true, q); coil = Math.min(coil, q.distanceTo(p) - SPRING.outer / 2 - SHEATH)
      line.set(o.damperLow, o.damperTop).closestPointToPoint(p, true, q); damper = Math.min(damper, q.distanceTo(p) - COVER - SHEATH)
    }
  }
  const mm = (v: number) => (v * 1000).toFixed(1)
  console.log('handbrake cable, gaps in mm: riding part', mm(rides), 'free part', mm(free), 'spring', mm(coil), 'damper', mm(damper), '| span', mm(span), 'of', mm(FLEX_L), 'length error', mm(err), 'tightest bend', mm(bend), 'lowest y', low.toFixed(3))
  expect(rides).toBeGreaterThan(0.004); expect(free).toBeGreaterThan(0.004); expect(coil).toBeGreaterThan(0.004); expect(damper).toBeGreaterThan(0.004)
  expect(bend).toBeGreaterThan(0.06); expect(span).toBeLessThan(FLEX_L); expect(err).toBeLessThan(1e-3); expect(low).toBeGreaterThan(0.16)
  // the sheath's end, given in wheel axes for the lever cable, is the same point as on the arm
  expect(q.set(...SHEATH_END).applyMatrix4(wheel).distanceTo(p.set(...ON_ARM[ON_ARM.length - 1]))).toBeLessThan(1e-3); expect(CAR.rearX).toBe(RW[0]); expect(DAMPER_TOP[1]).toBeGreaterThan(PIVOT[1])
})

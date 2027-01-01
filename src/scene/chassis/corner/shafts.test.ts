import { expect, it } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { DIFF, ENGINE_AT } from '../../../data/layout'
import { CAR } from '../../../data/spec'
import { bender, buildShaft } from '../../gearbox/Driveshafts'
import { DIFF_END, OUT_SHOULDER } from '../../gearbox/layout'
import { buildFront, buildSubframe } from './geo'
import { buildSensors, ENCODER } from './sensors'
import { FrontPose, rackShift, solveFront } from './kin'

/**
 * Driveshafts against the suspension, over full travel and lock. Repeats Shaft() in gearbox/Driveshafts.tsx: the inner joint's z, the 36 mm from
 * the outer joint's shoulder to its centre, and the 11.5 mm by which the tripod rests outboard in its housing.
 */
const INNER = { R: -0.128, L: DIFF_END.L - 0.058 }, JOINT = CAR.trackF / 2 - OUT_SHOULDER + 0.036, REST = 0.0115
type G = THREE.BufferGeometry
const one = new THREE.Vector3(1, 1, 1), v = [0, 1, 2].map(() => new THREE.Vector3()), c = new THREE.Vector3(), M4 = THREE.Matrix4
const tree = (g: G) => { const o = new THREE.BufferGeometry(); o.setAttribute('position', g.getAttribute('position').clone()); if (g.index) o.setIndex(g.index.clone()); return { g: o, t: new MeshBVH(o) } }
type T = ReturnType<typeof tree>
/** Smallest distance in mm from b, moved by m, to a: 0 if they cut, `far` if further apart than that. */
function gap(a: T, b: T, m: THREE.Matrix4, far: number) {
  (b.g as unknown as { boundsTree: MeshBVH }).boundsTree = b.t
  if (a.t.intersectsGeometry(b.g, m)) return 0
  const p = b.g.getAttribute('position'), ix = b.g.index!, hit = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 }; let best = far / 1000
  for (let i = 0; i < ix.count; i += 3) {
    for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, ix.getX(i + k)).applyMatrix4(m)
    for (const [x, y, z] of [[1, 0, 0], [0.34, 0.33, 0.33], [0.5, 0.5, 0]]) { c.set(0, 0, 0).addScaledVector(v[0], x).addScaledVector(v[1], y).addScaledVector(v[2], z); const r = a.t.closestPointToPoint(c, hit, 0, best); if (r && r.distance < best) best = r.distance }
  }
  return best * 1000
}
/** The boot as the app bends it, and how near its bending part comes to the shaft's axis. */
function bent(g: G, rel: THREE.Quaternion, s: number) {
  const o = g.clone(); bender(o, s)?.(rel); const p = o.getAttribute('position'), z0 = g.getAttribute('position'); let bare = 1
  for (let i = 0; i < p.count; i++) { const z = -s * z0.getZ(i); if (z > 0.0205 && z < 0.0885) bare = Math.min(bare, Math.hypot(p.getX(i), p.getY(i))) }
  return { ...tree(o), bare }
}
it('keeps the driveshafts clear of ball joint, lower arm, knuckle, sensor and subframe', () => {
  const F = buildFront(), S = buildSubframe(), sub = tree(S.body), arm = tree(F.armPlate), nut = tree(F.ballJoint.nut), knuckle = tree(F.knuckle), N = buildSensors().front, sensor = tree(N.body), low: Record<string, [number, string]> = {}; let bare = 1
  for (const side of ['R', 'L'] as const) {
    const s = side === 'R' ? 1 : -1, len = Math.abs(s * (CAR.trackF / 2 - JOINT) - ENGINE_AT[2] - INNER[side]) - REST, B = buildShaft(side, len, 0)
    const part = Object.fromEntries((['outer', 'boots', 'bands', 'damper', 'shaft'] as const).filter(k => B[k]).map(k => [k, tree(B[k]!)])), diff = new THREE.Vector3(ENGINE_AT[0] + DIFF[0], ENGINE_AT[1] + DIFF[1], ENGINE_AT[2] + INNER[side])
    for (const heave of [-0.07, 0, 0.07]) for (const steer of [-CAR.maxSteer, 0, CAR.maxSteer]) {
      const p = solveFront(new FrontPose(), s, { heave, pitch: 0, roll: 0 }, rackShift(steer), 25), into = (a: THREE.Vector3, q: THREE.Quaternion) => new M4().makeScale(1, 1, s).multiply(new M4().makeTranslation(0, -heave, 0)).multiply(new M4().compose(a, q, one)).invert()
      const j = new THREE.Vector3(0, 0, -JOINT).applyQuaternion(p.quat).add(p.wheel); j.z *= s; j.y -= heave
      const aim = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), j.clone().sub(diff).multiplyScalar(s).normalize()), hub = new THREE.Quaternion(p.quat.x * s, p.quat.y * s, p.quat.z, p.quat.w), rel = aim.clone().invert().multiply(hub), inKnuckle = into(p.wheel, p.quat), inArm = into(p.arm, p.armQuat)
      for (const [k, rigid] of Object.entries(part)) {
        const b = k === 'boots' || k === 'bands' ? bent(B[k]!, rel, s) : null, g = b ?? rigid; if (k === 'boots') bare = Math.min(bare, b!.bare)
        const m = new M4().compose(j, k === 'outer' ? hub : aim, one), check = (n: string, a: T, f: THREE.Matrix4 | null) => { const d = gap(a, g, f ? f.clone().multiply(m) : m, 20), key = `${k}-${n}`; if (!low[key] || d < low[key][0]) low[key] = [+d.toFixed(1), `${side} heave ${heave} steer ${steer.toFixed(2)}`] }
        check('subframe', sub, null); check('arm', arm, inArm); check('nut', nut, inKnuckle); check('knuckle', knuckle, inKnuckle); check('sensor', sensor, inKnuckle)
      }
    }
  }
  console.log('boot to shaft axis', (bare * 1000).toFixed(1)); expect(bare).toBeGreaterThan(0.0135) // the bar is 12.5 mm in radius and must not show through the folds
  console.log(Object.entries(low).filter(([, d]) => d[0] < 20).map(([k, d]) => `${k} ${d[0]} at ${d[1]}`).join('\n'))
  for (const k of ['outer', 'boots', 'bands', 'damper', 'shaft']) { expect(low[`${k}-arm`][0], `${k}-arm`).toBeGreaterThan(8); expect(low[`${k}-nut`][0], `${k}-nut`).toBeGreaterThan(8); expect(low[`${k}-subframe`][0], `${k}-subframe`).toBeGreaterThan(10); expect(low[`${k}-knuckle`][0], `${k}-knuckle`).toBeGreaterThan(4) }
  for (const k of ['boots', 'bands', 'shaft']) expect(low[`${k}-sensor`][0], `${k}-sensor`).toBeGreaterThan(2)
  expect(low['outer-sensor'][0]).toBeGreaterThan(2)
  // it reads the magnetic ring in the wheel bearing: air gap 0.5 to 1.5 mm (MANUAL)
  const ring = tree(N.ring), rear = buildSensors().rear
  for (const [a, b] of [[ring, sensor], [tree(rear.ring), tree(rear.body)]] as const) { const d = gap(a, b, new M4(), 20); expect(d).toBeGreaterThan(0.5); expect(d).toBeLessThan(1.5) }
  expect(ENCODER.front.r[1]).toBeLessThan(0.0365) // inside the bearing's outer ring
}, 60000)

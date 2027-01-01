import { expect, it } from 'vitest'
import * as THREE from 'three'
import { toGeometry } from '../../../geo/body'
import { CARPET, housingWall } from '../../chassis/arch'
import { floorGeo } from '../../chassis/geo'
import { buildLower } from '../dash/lower'
import { DASHBOX } from '../../wiring/anchors'
import { arm, GAS, GAS_FACE, gasArm, gasPad, hang, PAD_TILT, rubberPad } from './pedal'
import { jointCover } from './cover'
import { BRAKE_FACE, BRAKE_PAD_Z, BRAKE_TURN, PEDAL_Z, PIVOT } from './rods'

/** The accelerator as drawn, released to fully pressed, against everything round it: from points on it, one in every 2 mm cell, to the other part's triangles. */
const V = THREE.Vector3, Z = new V(0, 0, 1)
function triangles(g: THREE.BufferGeometry, box?: THREE.Box3) {
  const p = g.attributes.position, ix = g.index, n = ix ? ix.count : p.count, out: THREE.Triangle[] = []
  for (let i = 0; i < n; i += 3) { const [a, b, c] = [0, 1, 2].map(k => new V().fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k)), t = new THREE.Triangle(a, b, c); if (t.getArea() > 1e-12 && (!box || box.intersectsTriangle(t))) out.push(t) }
  return out
}
function points(g: THREE.BufferGeometry) {
  const out = new Map<string, THREE.Vector3>()
  for (const { a, b, c } of triangles(g)) {
    const m = Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / 0.003)
    for (let i = 0; i <= m; i++) for (let j = 0; j <= m - i; j++) { const q = a.clone().multiplyScalar((m - i - j) / m).addScaledVector(b, i / m).addScaledVector(c, j / m), k = `${Math.round(q.x * 500)},${Math.round(q.y * 500)},${Math.round(q.z * 500)}`; if (!out.has(k)) out.set(k, q) }
  }
  return [...out.values()]
}
type Face = readonly [number, number]
const place = (pad: THREE.BufferGeometry, arm: THREE.BufferGeometry, f: Face, a: number, z: number) => [pad.clone().rotateZ(-PAD_TILT).translate(f[0], f[1], 0), arm.clone()].map(g => g.rotateZ(a).translate(PIVOT[0], PIVOT[1], z))
const gap = (a: THREE.Vector3[], b: THREE.Triangle[]) => { const q = new V(); let m = 1; for (const t of b) for (const p of a) { const d = t.closestPointToPoint(p, q).distanceToSquared(p); if (d < m) m = d } return Math.round(Math.sqrt(m) * 1e4) / 10 }
const near = new THREE.Box3(new V(0.74, 0.2, 0.38), new V(1.02, 0.85, 0.52))
const brake = (a: number) => place(rubberPad(0.064, 0.05, 5), arm(hang(BRAKE_FACE, 0.031, 0.026), 0.034, 0.02, 0.008), BRAKE_FACE, a, PEDAL_Z[1] + BRAKE_PAD_Z).flatMap(g => triangles(g))
it('keeps the accelerator clear of the footwell, the brake, the joint cover and the fuse box, released and pressed', () => {
  const other = { wall: triangles(toGeometry(housingWall(CARPET, 0.03)), near), carpet: triangles(floorGeo(0.012, false, -0.95), near), cover: triangles(jointCover().cover), well: triangles(buildLower().well, near), brakeUp: brake(0), brakeDown: brake(BRAKE_TURN) }
  const box = new THREE.Box3().setFromCenterAndSize(new V(...DASHBOX.at), new V(0.1, 0.15, 0.2)) // the fuse box itself, taken a little large
  for (const [k, t] of Object.entries(other)) expect(t.length, k).toBeGreaterThan(20)
  for (const k of [0, 0.5, 1]) {
    const p = place(gasPad(), gasArm(), GAS_FACE, k * GAS.turn, PEDAL_Z[2]).flatMap(points)
    const mm: Record<string, number> = { pressed: k, fuseBox: Math.round(Math.min(...p.map(q => box.distanceToPoint(q))) * 1e4) / 10 }; for (const [n, t] of Object.entries(other)) mm[n] = gap(p, t)
    for (const [n, v] of Object.entries(mm)) if (n !== 'pressed') expect(v, `${n} ${JSON.stringify(mm)}`).toBeGreaterThanOrEqual(n.startsWith('brake') ? 30 : 10)
  }
}, 60000)

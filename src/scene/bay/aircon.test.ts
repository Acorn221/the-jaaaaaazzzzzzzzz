import { expect, it } from 'vitest'
import * as THREE from 'three'
import { FIELDS, topY } from '../../geo/body'
import { buildAircon, DISCHARGE, DISCHARGE_HOSE, DISCHARGE_TOP, HOSE, LIQUID, PORT, R, SUCTION, SUCTION_FRONT } from './aircon'

const pts = (p: [number, number, number][]) => new THREE.CatmullRomCurve3(p.map(q => new THREE.Vector3(...q)), false, 'catmullrom', 0.5).getSpacedPoints(300)
const LINES = { suction: [SUCTION, R.suction], front: [SUCTION_FRONT, R.suction], hose: [HOSE, R.hose], discharge: [DISCHARGE, R.discharge], dischargeHose: [DISCHARGE_HOSE, R.dischargeHose], top: [DISCHARGE_TOP, R.discharge], liquid: [LIQUID, R.liquid] } as const

it('is sound and stays under the shut bonnet', () => {
  const g = buildAircon() as Record<string, THREE.BufferGeometry>; let tris = 0
  for (const [k, q] of Object.entries(g)) {
    const p = q.attributes.position; tris += (q.index?.count ?? p.count) / 3; q.computeBoundingBox()
    for (let i = 0; i < p.count; i++) if (!Number.isFinite(p.getX(i) + p.getY(i) + p.getZ(i) + q.attributes.normal.getX(i))) throw new Error(`${k}: broken corner ${i}`)
    if (k.endsWith('Cap')) continue // drawn about their own seat
    let worst = 1
    for (let i = 0; i < p.count; i += Math.max(1, Math.floor(p.count / 300))) { let t = topY(p.getX(i), p.getZ(i)); if (FIELDS.bonnet(p.getX(i), t, p.getZ(i)) < -0.02) t -= 0.024; worst = Math.min(worst, t - p.getY(i)) }
    expect(worst, k).toBeGreaterThan(0.004)
    console.log(k, [...q.boundingBox!.min.toArray(), ...q.boundingBox!.max.toArray()].map(n => +n.toFixed(3)).join(', '))
  }
  console.log('triangles', Math.round(tris)); expect(tris).toBeLessThan(45000)
})
it('leaves the charcoal canister its space', () => {
  const box = new THREE.Box3(new THREE.Vector3(1.2, 0.51, -0.3), new THREE.Vector3(1.31, 0.8, -0.155))
  for (const [k, [p, r]] of Object.entries(LINES)) { const d = Math.min(...pts(p as never).map(q => box.distanceToPoint(q))) - r; console.log('canister', k, (d * 1000).toFixed(1)); expect(d, k).toBeGreaterThan(0.001) }
})
it('keeps its lines apart and joined where they should be', () => {
  const E = Object.entries(LINES).map(([k, [p, r]]) => ({ k, r, q: pts(p as never) })), near: string[] = []
  for (let a = 0; a < E.length; a++) for (let b = a + 1; b < E.length; b++) { let d = 9; for (const u of E[a].q) for (const w of E[b].q) d = Math.min(d, u.distanceTo(w)); d -= E[a].r + E[b].r; if (d < 0.003) near.push(`${E[a].k}-${E[b].k}`) }
  expect(near.sort()).toEqual(['discharge-dischargeHose', 'dischargeHose-top', 'front-hose', 'suction-front'])
  for (const k of ['low', 'high'] as const) { const line = k === 'low' ? SUCTION : DISCHARGE_TOP, d = Math.min(...pts(line).map(q => q.distanceTo(new THREE.Vector3(...PORT[k].at)))); expect(d).toBeLessThan(0.002) }
})

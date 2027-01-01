import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { DAMPER_LOW, DAMPER_TOP, RearPose, solveRear } from '../chassis/corner/kin'
import { tyreGeo } from '../chassis/wheel/geo'
import { damperBox, housing, HOUSING, TOWER } from './rear'

/** Distance from each point of a mesh, corners and triangle middles. */
const points = (m: { p: number[]; i: number[] }) => { const o: number[][] = []; for (let k = 0; k < m.i.length; k += 3) { const v = [0, 1, 2].map(j => [0, 1, 2].map(c => m.p[m.i[k + j] * 3 + c])); o.push(...v, [0, 1, 2].map(c => (v[0][c] + v[1][c] + v[2][c]) / 3)) } return o }
describe('rear wheel housing', () => {
  it('keeps the damper clear of its tower over full travel', () => {
    const P = points(damperBox(1)), o = new RearPose(), a = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3(); let least = 1
    for (const heave of [-0.07, 0, 0.06]) {
      solveRear(o, 1, { heave, pitch: 0, roll: 0 }); a.copy(o.damperTop); d.subVectors(o.damperLow, o.damperTop).normalize(); a.y -= heave
      // below the top mount, which itself bolts to the roof
      for (const p of P) { if (p[1] > TOWER.y - 0.035) continue; q.set(p[0], p[1], p[2]).sub(a); least = Math.min(least, Math.sqrt(Math.max(0, q.lengthSq() - q.dot(d) ** 2))) }
    }
    console.log('damper axis to tower mm', (least * 1000).toFixed(1)); expect(least).toBeGreaterThan(0.026); expect(DAMPER_TOP[1]).toBeCloseTo(TOWER.y, 3); expect(DAMPER_LOW[2]).toBeGreaterThan(TOWER.z + 0.02)
  })
  it('keeps the wheel clear at full bump', () => {
    const at = tyreGeo().attributes.position, o = solveRear(new RearPose(), 1, { heave: -0.07, pitch: 0, roll: 0 }), wy = o.wheel.y + 0.07; let inner = 9, r = 0
    for (let i = 0; i < at.count; i++) { inner = Math.min(inner, o.wheel.z - Math.abs(at.getZ(i))); r = Math.max(r, Math.hypot(at.getX(i), at.getY(i))) }
    for (const m of [housing(1), damperBox(1)]) for (const p of points(m)) { const beside = inner - p[2], round = Math.hypot(p[0] - o.wheel.x, p[1] - wy) - r; expect(Math.max(beside, round), p.map(v => v.toFixed(3)).join()).toBeGreaterThan(0.004) }
  })
  it('keeps the tyre off the wall and the tower when the body rolls', () => {
    const at = tyreGeo().attributes.position, rim = new Map<number, number>(); let R = 0; const key = (r: number) => Math.round(r / 0.004)
    for (let i = 0; i < at.count; i++) { const r = Math.hypot(at.getX(i), at.getY(i)), k = key(r); R = Math.max(R, r); rim.set(k, Math.max(rim.get(k) ?? 0, Math.abs(at.getZ(i)))) }
    const P = [...points(housing(1)), ...points(damperBox(1))], q = new THREE.Vector3(), axis = new THREE.Vector3(); let least = 1
    for (const roll of [-0.05, 0, 0.05]) for (const heave of [0, -0.03]) {
      const b = { heave, pitch: 0, roll }, o = solveRear(new RearPose(), 1, b); axis.set(0, 0, 1).applyQuaternion(o.quat)
      for (const p of P) { q.set(p[0], p[1], p[2]).applyQuaternion(o.body); q.y += heave; q.sub(o.wheel); const a = q.dot(axis), r = Math.sqrt(Math.max(0, q.lengthSq() - a * a)), k = key(r), w = Math.max(rim.get(k) ?? 0, rim.get(k - 1) ?? 0, rim.get(k + 1) ?? 0); if (r <= R && w > 0) least = Math.min(least, -a - w) }
    }
    console.log('tyre to housing in roll mm', (least * 1000).toFixed(1)); expect(least).toBeGreaterThan(0.001)
  })
  it('leaves room for the boot trim', () => { expect(HOUSING.wall).toBeGreaterThanOrEqual(0.608); expect(TOWER.z).toBeGreaterThanOrEqual(0.53); expect(TOWER.x[0]).toBeLessThanOrEqual(-1.141) })
})

import { expect, it } from 'vitest'
import * as THREE from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { CAR } from '../../data/spec'
import { toGeometry } from '../../geo/body'
import { housingWall, LINER } from './arch'
import { buildFront } from './corner/geo'
import { A0, BALL, FOOT_Y, FrontPose, rackShift, solveFront, strutPoint } from './corner/kin'
import { archLiners, STRUT_GAP } from './liner'
import { tyreGeo } from './wheel/geo'

it('leaves the front tyre room over full lock and travel, in front of the liner as well as the steel', () => {
  const t = tyreGeo().attributes.position, p = new THREE.Vector3(), hit = { point: new THREE.Vector3(), distance: 0, faceIndex: 0 }, least = [9, 9], where = ['', '']
  const walls = [0, LINER].map(o => new MeshBVH(toGeometry(housingWall(o))))
  for (const heave of [-0.07, -0.05, -0.03, 0, 0.03, 0.06]) for (let k = -8; k <= 8; k++) {
    const o = solveFront(new FrontPose(), 1, { heave, pitch: 0, roll: 0 }, rackShift((k / 8) * CAR.maxSteer), 30)
    for (let i = 0; i < t.count; i++) {
      p.fromBufferAttribute(t, i).applyQuaternion(o.quat).add(o.wheel); p.y -= heave; if (p.x > 1.03 || p.y > 0.72) continue // further forward the side rail is the limit
      walls.forEach((w, n) => { const d = w.closestPointToPoint(p, hit, 0, least[n])?.distance; if (d !== undefined && d < least[n]) { least[n] = d; where[n] = p.toArray().map(v => v.toFixed(3)).join() + ' ' + heave } })
    }
  }
  console.log('tyre to steel and liner, mm', least.map(v => (v * 1000).toFixed(1)).join(' '), where.join(' | '))
  expect(least[0]).toBeGreaterThan(0.006); expect(least[1]).toBeGreaterThan(0.003)
}, 60000)

it('keeps the front liner whole over the tyre, from behind it to the bumper', () => {
  const g = archLiners()[0], p = g.attributes.position, ix = g.index!, slots = new Array(12).fill(0) as number[] // area by x, 60 mm each from 0.87
  const v = [0, 1, 2].map(() => new THREE.Vector3()), t = new THREE.Triangle()
  let far = 0
  for (let k = 0; k < ix.count; k += 3) {
    v.forEach((q, j) => q.fromBufferAttribute(p, ix.getX(k + j))); far = Math.max(far, ...v.map(q => q.x))
    slots[Math.floor(((v[0].x + v[1].x + v[2].x) / 3 - 0.87) / 0.06)] += t.set(v[0], v[1], v[2]).getArea()
  }
  console.log('front liner reaches', far.toFixed(3), 'cm2 per 60 mm', slots.map(a => (a * 1e4).toFixed(0)).join(' '))
  expect(far).toBeGreaterThan(1.58)
  // the opening round the strut takes part of the liner between these two places, never its outer strip
  for (let k = 4; k < 11; k++) { const x = 0.87 + k * 0.06, open = x + 0.06 > STRUT_GAP.x - STRUT_GAP.r && x < STRUT_GAP.x + STRUT_GAP.r; expect(slots[k] * 1e4, `x ${x.toFixed(2)}`).toBeGreaterThan(open ? 25 : 100) }
})

it('leaves strut, spring seat and spring room in the front liner over full lock and travel', () => {
  const F = buildFront(), foot = new THREE.Matrix4().compose(new THREE.Vector3(...strutPoint(FOOT_Y)).sub(new THREE.Vector3(...BALL)), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), A0), new THREE.Vector3(1, 1, 1))
  const liner = new MeshBVH(archLiners()[0]), p = new THREE.Vector3(), least: Record<string, number> = {}, at: Record<string, string> = {}
  for (const heave of [-0.07, -0.035, 0, 0.035, 0.065]) for (const k of [-1, -0.5, 0, 0.5, 1]) {
    const o = solveFront(new FrontPose(), 1, { heave, pitch: 0, roll: 0 }, rackShift(k * CAR.maxSteer), 30), m = new THREE.Matrix4().compose(o.ball, o.quat, new THREE.Vector3(1, 1, 1)).multiply(foot)
    const coil = new THREE.Matrix4().makeTranslation(0, F.SEAT + 0.001, 0).multiply(new THREE.Matrix4().makeScale(1, (o.length - 0.0335 - F.SEAT - 0.001) / 0.166, 1))
    for (const [n, g, own] of [['strut', F.strutTube, null], ['spring', F.coil, coil]] as const) for (let i = 0, a = g.attributes.position; i < a.count; i += 2) {
      p.fromBufferAttribute(a, i); if (own) p.applyMatrix4(own); p.applyMatrix4(m); p.y -= heave
      const d = liner.closestPointToPoint(p)!.distance * 1000; if (d < (least[n] ?? 99)) { least[n] = d; at[n] = `heave ${heave} lock ${k} at ${p.toArray().map(v => v.toFixed(3))}` }
    }
  }
  for (const n of ['strut', 'spring']) expect(least[n], at[n]).toBeGreaterThan(8)
}, 60000)

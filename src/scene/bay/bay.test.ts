import { expect, it } from 'vitest'
import * as THREE from 'three'
import { FIELDS, topY } from '../../geo/body'
import { build } from './Bay'
import { merge } from '../chassis/geo'
import { BAY } from './layout'
import { bulkhead, innerWing, tower, wholeBulkhead, wingSkin, wingTops } from './panels'

it('keeps everything in the engine bay under the closed bonnet and wings', () => {
  const { abs, ...rest } = build(), g: Record<string, THREE.BufferGeometry> = { ...rest, ...Object.fromEntries(Object.entries(abs).map(([k, v]) => ['abs ' + k, v])) }, bad: string[] = []
  let tris = 0
  for (const [k, q] of Object.entries(g)) {
    if (k === 'fan' || k === 'fan2') continue // built about their own centres
    const p = q.attributes.position; tris += (q.index?.count ?? p.count) / 3
    let worst = 1, at = ''
    for (let i = 0; i < p.count; i += Math.max(1, Math.floor(p.count / 220))) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
      expect(Number.isFinite(x + y + z)).toBe(true)
      let t = 0; try { t = topY(x, z) } catch { /* outside the car */ }
      if (FIELDS.bonnet(x, t, z) < -0.02 && !['support', 'holes', 'plate', 'acLabel', 'stops', 'lampFeet', 'railBolts', 'wingBolts', 'lock', 'hook', 'lever', 'wings', 'wingSkin', 'cowl', 'seal'].includes(k)) t -= 0.024 // the bonnet's inner frame
      if (t - y < worst) { worst = t - y; at = [x, y, z].map(v => v.toFixed(3)).join(' ') }
    }
    if (worst < 0.004) bad.push(`${k} ${(worst * 1000).toFixed(0)} mm at ${at}`)
  }
  console.log('bay triangles', Math.round(tris))
  expect(bad).toEqual([]); expect(tris).toBeLessThan(150000)
})

it('turns every face of inner wings and strut towers to the engine bay, so that each side gets its own material', () => {
  const g = wingSkin(), all = merge([innerWing(1), innerWing(-1), tower()]), old = { attributes: { position: { count: all.attributes.position.count - wingTops().attributes.position.count } } }, p = g.attributes.position, n = g.attributes.normal, t = new THREE.Triangle(), v = new THREE.Vector3(), m = new THREE.Vector3(); let wrong = 0, crossed = 0, area = 0
  expect(p.count).toBeGreaterThan(old.attributes.position.count) // the same sheets, then the bulkhead's part
  for (let i = 0; i < old.attributes.position.count; i += 3) {
    t.setFromAttributeAndIndices(p, i, i + 1, i + 2); if (t.getArea() < 1e-9) continue
    t.getNormal(v); t.getMidpoint(m); const s = Math.sign(m.z), dome = Math.hypot(m.x - BAY.tower[0], Math.abs(m.z) - BAY.tower[2]) < 0.123 && m.y > 0.67
    const inwards = v.y * 0.6 - v.z * s, about = dome ? Math.max(inwards, (v.x * (m.x - BAY.tower[0]) + v.z * (m.z - s * BAY.tower[2])) / 0.12 + v.y) : inwards
    area += t.getArea(); if (about < -0.05) wrong += t.getArea(); if (v.x * n.getX(i) + v.y * n.getY(i) + v.z * n.getZ(i) < -0.05) crossed += t.getArea()
  }
  expect(wrong / area).toBeLessThan(0.03); expect(crossed / area).toBeLessThan(0.005) // the rest: rolled lips
})

it('cuts the bulkhead where the strut towers hide it from the bay, and loses nothing of it', () => {
  const area = (g: THREE.BufferGeometry, want = (_: THREE.Vector3) => true) => { const h = g.index ? g.toNonIndexed() : g, p = h.attributes.position, t = new THREE.Triangle(), m = new THREE.Vector3(); let a = 0; for (let i = 0; i < p.count; i += 3) { t.setFromAttributeAndIndices(p, i, i + 1, i + 2); t.getMidpoint(m); if (want(m)) a += t.getArea() } return a }
  const g = wingSkin(), first = merge([innerWing(1), innerWing(-1), tower()]).attributes.position.count - wingTops().attributes.position.count, part = g.clone().toNonIndexed(), cutOut = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from(part.attributes.position.array).slice(first * 3), 3))
  expect(area(bulkhead()) + area(cutOut)).toBeCloseTo(area(wholeBulkhead()), 5)
  const seen = (m: THREE.Vector3) => m.x > 1.118 && Math.abs(m.z) > 0.47 && Math.abs(m.z) < 0.62 && m.y < 0.78 // from the wheel, through the liner's opening
  expect(area(bulkhead(), seen)).toBeLessThan(1e-6); expect(area(cutOut, seen)).toBeGreaterThan(0.01)
  // and nothing of it outside the dome's own outline, where the bay would show it
  const p = cutOut.attributes.position, h = BAY.tower; for (let i = 0; i < p.count; i++) if (p.getY(i) > 0.7205) expect(Math.hypot(p.getX(i) - h[0], Math.abs(p.getZ(i)) - h[2])).toBeLessThan(0.1165)
  expect((bulkhead().attributes.position.count + cutOut.attributes.position.count) / 3).toBeLessThan(2500)
})

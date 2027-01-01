import { describe, expect, it } from 'vitest'
import * as THREE from 'three'
import { buildDash } from './build'
import { buildGlovebox } from './glovebox'
import { buildSurround } from './surround'

const all = (o: object): THREE.BufferGeometry[] => Object.values(o).flatMap(v => (v instanceof THREE.BufferGeometry ? [v] : v && typeof v === 'object' && !(v instanceof THREE.Vector3) ? all(v) : []))
const tris = (g: THREE.BufferGeometry[]) => g.reduce((s, q) => s + (q.index?.count ?? q.attributes.position.count) / 3, 0)
describe('dash front', () => {
  const S = buildSurround(), D = buildDash()
  it('has only finite points and stays within its triangle budget', () => {
    const g = [...all(S), ...all(D), ...all(buildGlovebox())]
    for (const q of g) for (const v of q.attributes.position.array) if (!Number.isFinite(v)) throw new Error('bad point')
    console.log('dash triangles', tris(g), 'sheet', tris([S.sheet]))
    expect(tris(g)).toBeLessThan(110000)
  })
  it('faces the seats, both halves of the grey sheet and both vent housings', () => {
    for (const g of [S.sheet, S.housings]) {
      const p = g.attributes.position, n = g.attributes.normal, side = { l: [0, 0], r: [0, 0] }
      for (let i = 0; i < p.count; i++) { const k = p.getZ(i) < 0.3 ? side.l : side.r; k[0] += n.getX(i); k[1]++ }
      expect(side.l[0] / side.l[1]).toBeLessThan(-0.2); expect(side.r[0] / side.r[1]).toBeLessThan(-0.2)
    }
  })
})
